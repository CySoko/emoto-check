import laws from '@/data/laws.json';
import type { StateLaw } from '@/lib/types';
import CheckForm from './components/CheckForm';

export default function Home() {
  const states = (laws as StateLaw[])
    .map((l) => ({ code: l.state, name: l.state_name, verified: l.verified }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10 sm:py-14">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-stone-500">E-Moto Check</p>
        <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Is that &ldquo;e-bike&rdquo; really a motorcycle?</h1>
        <p className="mt-3 text-lg leading-relaxed text-stone-600">
          Paste the listing your kid sent you. You&rsquo;ll get a straight, sourced answer: how fast it really goes, what it legally is in your state, where
          they can ride it, and what your family is on the hook for.
        </p>
      </header>
      <CheckForm states={states} />
      <footer className="mt-14 border-t border-stone-300 pt-6 text-sm text-stone-500">
        General information, not legal advice. Laws are changing fast, so every answer shows its sources and the date they were checked.
      </footer>
    </main>
  );
}
