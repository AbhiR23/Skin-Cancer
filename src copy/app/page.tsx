import DermoAIClient from '@/components/dermo-ai/dermo-ai-client';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <DermoAIClient />
      </main>
      <Footer />
    </div>
  );
}
