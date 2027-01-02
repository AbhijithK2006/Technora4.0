begin;
create table festival.orders(
 id uuid primary key, event_id text references public.events not null, slug text not null,
 claim text not null, body jsonb not null, amount int not null check(amount>0),
 state text not null default 'awaiting', expires timestamptz not null,
 reference text unique, paid_at timestamptz, proof text, reason text
);
revoke all on festival.orders from public,anon,authenticated,technora_web;
create index active_orders on festival.orders(event_id,state);
create function festival.held(e text) returns int language sql stable security definer set search_path=pg_catalog as $$
 select coalesce(sum(jsonb_array_length(body->'people')),0)::int from festival.orders
 where event_id=e and (state='pending' or (state='awaiting' and expires>now()))
$$;
alter function festival.catalog() rename to initial_catalog;
create function festival.catalog() returns jsonb language sql stable security definer set search_path=pg_catalog as $$
 select coalesce(jsonb_object_agg(k,v||jsonb_build_object('remaining',seats,'fee',e.data->'fee',
 'mode',case when seats<l.min_size and v->>'mode' in ('paid','free') then 'full' else v->>'mode' end)),'{}')
 from jsonb_each(festival.initial_catalog()) as c(k,v) join festival.listing l on l.slug=k
 join public.events e on e.id=l.event_id
 cross join lateral(select greatest(0,(v->>'remaining')::int-festival.held(l.event_id)) seats) x
$$;
create function festival.checkout(p jsonb,subject_key text) returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare o festival.orders; l festival.listing; n int:=jsonb_array_length(p->'people'); hits_now int;
begin
 if p->>'action'='reserve' then
  delete from festival.throttle where bucket<now()-interval '20 minutes';
  insert into festival.throttle values(date_bin('10 minutes',now(),'2000-01-01'::timestamptz),subject_key,1)
   on conflict(bucket,subject) do update set hits=festival.throttle.hits+1 returning hits into hits_now;
  if hits_now>20 then return '{"error":"limit"}';end if;
  select * into l from festival.listing where slug=p->>'slug' for update;
  if not found then return '{"error":"closed"}'; end if;
 end if;
 select * into o from festival.orders where id=(p->>'id')::uuid for update;
 if found then
  if o.claim is distinct from p->>'claim' or (p->>'action'='reserve' and o.body<>p-'claim') then return '{"error":"invalid"}';end if;
 elsif p->>'action'='reserve' then
  if l.mode<>'paid' or l.version::text is distinct from p->>'version' or l.deadline<=now()
   or n not between l.min_size and l.max_size or not exists(select from public.events where id=l.event_id and (data->>'fee')::int=(p->>'unit')::int for share)
   then return '{"error":"closed"}'; end if;
  if n+festival.held(l.event_id)+(select count(*) from festival.pass where event_id=l.event_id)>l.quota then return '{"error":"full"}';end if;
  if exists(select from jsonb_array_elements(p->'people') a where
    exists(select from festival.pass where event_id=l.event_id and email=a->>'email') or
    exists(select from festival.orders q,jsonb_array_elements(q.body->'people') b where q.event_id=l.event_id and
     (q.state='pending' or (q.state='awaiting' and q.expires>now())) and b->>'email'=a->>'email') or
    exists(select from public.records where kind='registration' and event_id=l.event_id and data->>'status' in ('confirmed','pending','clarification') and lower(data->>'email')=a->>'email'))
   then return '{"error":"duplicate"}';end if;
  insert into festival.orders(id,event_id,slug,claim,body,amount,expires)
   values((p->>'id')::uuid,l.event_id,l.slug,p->>'claim',p-'claim',(p->>'unit')::int*case when p->>'basis'='team' then 1 else n end,now()+interval '20 minutes') returning * into o;
 else return '{"error":"invalid"}'; end if;
 if o.state='awaiting' and o.expires<=now() then o.state:='expired'; end if;
 if p->>'action'='submit' and o.state='awaiting' then
  if (p->>'amount')::int<>o.amount then return '{"error":"amount"}'; end if;
  if exists(select from public.records where kind='registration' and data->>'status'='confirmed' and upper(regexp_replace(data->>'reference','[[:space:]]','','g'))=p->>'reference') then return '{"error":"used"}'; end if;
  update festival.orders set reference=p->>'reference',paid_at=(p->>'paidAt')::timestamptz,proof=p->>'proof',state='pending' where id=o.id returning * into o;
 end if;
 return jsonb_build_object('id',o.id,'slug',o.slug,'state',o.state,'amount',o.amount,'expires',o.expires,'reason',o.reason,
 'names',case when o.state='approved' then (select jsonb_agg(a->>'name' order by i) from jsonb_array_elements(o.body->'people') with ordinality t(a,i)) end);
exception when unique_violation then return '{"error":"used"}';
end $$;

alter function public.website_control(text,jsonb) rename to original_website_control;
revoke execute on function public.original_website_control(text,jsonb) from authenticated,public,anon;
create function public.website_control(p_action text,p jsonb) returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare m public.members:=public.my_member(); o festival.orders; a jsonb; result jsonb;
begin
 if p_action='publish' then
  result:=public.original_website_control(p_action,p);
  if festival.held(p->>'eventId')+(select count(*) from festival.pass where event_id=p->>'eventId')>(p->>'quota')::int then raise exception 'Reserved seats exceed quota';end if;
  return result;
 end if;
 if p_action not in ('payments','approve','reject','evidence') then return public.original_website_control(p_action,p); end if;
 if m.id is null or not m.active or not (m.role in ('admin','finance') or m.finance) then raise exception 'Finance access required';end if;
 if p_action='payments' then
  return (select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',body->'people'->0->>'name','amount',amount,'reference',reference,'paidAt',paid_at,'proof',proof is not null)),'[]') from festival.orders where state='pending' and event_id=p->>'eventId');
 end if;
 select * into o from festival.orders where id=(p->>'id')::uuid and event_id=p->>'eventId' and state='pending' for update;
 if not found then raise exception 'Payment unavailable or already reviewed';end if;
 if p_action='evidence' then return jsonb_build_object('proof',o.proof);end if;
 if p_action='approve' then
  if p->>'bankChecked' is distinct from 'true' or p->>'reference' is distinct from o.reference or (p->>'amount')::int is distinct from o.amount then raise exception 'Check the bank amount and reference';end if;
  insert into public.records(id,event_id,kind,data) values(o.id,o.event_id,'registration',
   (o.body-'people'-'id'-'action')||jsonb_build_object('participants',(select jsonb_agg(v-'hash') from jsonb_array_elements(o.body->'people') v),
   'source','website','status','confirmed','account','SAFI SBI','reference',o.reference,'amount',o.amount,
   'name',o.body->'people'->0->>'name','email',o.body->'people'->0->>'email','verifiedBy',m.email,'verifiedAt',now(),'createdAt',now(),'createdBy','website'));
  for a in select * from jsonb_array_elements(o.body->'people') loop
   insert into festival.pass(token_hash,event_id,registration,participant,email) values(decode(a->>'hash','hex'),o.event_id,o.id,a->>'name',a->>'email');
  end loop;
  insert into public.records(kind,event_id,data) values('ledger',o.event_id,jsonb_build_object('sourceId',o.id,'kind','receipt','amount',o.amount,'reference',o.reference,'description',o.slug,'createdAt',now()));
  update festival.orders set state='approved' where id=o.id;
 else
  if nullif(trim(p->>'reason'),'') is null then raise exception 'Reason required';end if;
  update festival.orders set state='rejected',reason=left(p->>'reason',300),reference=null where id=o.id;
 end if;
 insert into public.records(kind,event_id,data) values('audit',o.event_id,jsonb_build_object('action',p_action,'actor',m.email,'target',o.id,'reference',o.reference,'at',now(),'reason',p->>'reason'));
 return '{"saved":true}';
end $$;
revoke execute on all functions in schema festival from public,anon,authenticated;
revoke execute on function festival.initial_catalog() from technora_web;
grant execute on function festival.catalog(),festival.checkout(jsonb,text) to technora_web;
revoke execute on function public.website_control(text,jsonb) from public,anon;
grant execute on function public.website_control(text,jsonb) to authenticated;
commit;
