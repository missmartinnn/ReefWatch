import { redirect } from 'next/navigation';

export default function HomePage() {
  // Automatically reroute the root URL to the dashboard
  redirect('/dashboard');
}