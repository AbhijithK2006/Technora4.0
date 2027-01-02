// Payment instructions now require a reserved order and private claim.
export function GET(){return Response.json({error:"Booking required"},{status:410})}
