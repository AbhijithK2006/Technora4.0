import type { Metadata } from 'next';
import { RegisterPageView } from '@/components/homepage/RegisterPageView';

export const metadata: Metadata = {
  title: 'Register | TECHNORA 4.0',
  description:
    'Select your events and register for Technora 4.0 at SAFI Institute of Advanced Study (Autonomous), Vazhayur — January 11 & 12, 2027.',
};

export default function RegisterPage() {
  return <RegisterPageView />;
}
