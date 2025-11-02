import { redirect } from 'next/navigation';
import { use } from 'react';

// This tells Next.js that this page should be dynamically rendered
export const dynamic = 'force-dynamic';

export default function ShortUrlRedirect({ params }: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = use(params);
  
  // Redirect to our client-side redirect handler
  redirect(`/redirect/${shortCode}`);
}