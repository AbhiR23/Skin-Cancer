import { Microscope } from 'lucide-react';
import Link from 'next/link';

export function Header() {
  return (
    <header className="bg-card border-b">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold font-headline">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Microscope className="h-5 w-5" />
          </div>
          <span>DermoAI</span>
        </Link>
        <nav>
          {/* Navigation links can be added here */}
        </nav>
      </div>
    </header>
  );
}
