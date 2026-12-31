import type { Metadata } from 'next';
import { RegisterDirectoryView } from '@/components/register/RegisterDirectoryView';

export const metadata: Metadata = {
  title: 'Register | TECHNORA 4.0',
  description: 'Explore all 16 events, workshops, and competitions at Technora 4.0 and register your slot.',
};

export default function RegisterPage() {
  return <RegisterDirectoryView />;
}
