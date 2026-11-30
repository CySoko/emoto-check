import laws from '@/data/laws.json';
import type { StateLaw } from '@/lib/types';
import CheckForm from './components/CheckForm';

export default function Home() {
  const states = (laws as StateLaw[])
    .map((l) => ({ code: l.state, name: l.state_name, verified: l.verified }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="mx-auto w-full max-w-[1200px] px-6 py-10 sm:py-14 md:px-12">
      <div className="md:flex md:items-start md:gap-12">
        {/* Left column: branding + intro */}
        <header className="mb-8 md:mb-0 md:sticky md:top-14 md:w-1/2 md:max-w-[520px] md:shrink-0">
          <p className="type-wordmark text-ink">Frameline</p>
          <h1 className="type-home-question mt-4 text-ink">
            Is that &ldquo;e-bike&rdquo; really a motorcycle?
          </h1>
          <p className="type-body mt-4 text-slate">
            Paste the listing your kid sent you. You&rsquo;ll get a straight, sourced answer: how fast it really goes, what it legally is in your state, where they can ride it, and what your family is on the hook for.
          </p>
        </header>

        {/* Right column: form */}
        <div className="md:w-1/2 md:max-w-[600px]">
          <CheckForm states={states} />
        </div>
      </div>

      <footer className="mt-14 border-t border-divider pt-6 type-secondary text-slate">
        General information, not legal advice. Laws are changing fast, so every answer shows its sources and the date they were checked.
      </footer>
    </main>
  );
}
