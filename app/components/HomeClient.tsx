'use client';

import { useState } from 'react';
import CheckForm from './CheckForm';
import VerdictCard, { type CheckOk } from './VerdictCard';

type StateOption = { code: string; name: string; verified: boolean };

export default function HomeClient({ states }: { states: StateOption[] }) {
  const [result, setResult] = useState<{ data: CheckOk; ageRangeLabel: string } | null>(null);

  function reset() {
    setResult(null);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (result) {
    return (
      <main>
        {/* Answer page header */}
        <div className="mx-auto w-full max-w-[1200px] px-6 py-6 md:px-12">
          <div className="flex items-center justify-between">
            <p className="type-wordmark text-ink">Frameline</p>
            <button
              type="button"
              onClick={reset}
              className="rounded-[14px] border-2 border-ink px-5 py-2.5 type-secondary font-semibold text-ink transition hover:bg-fog"
            >
              Check another bike
            </button>
          </div>
        </div>

        {/* Answer card — verdict block is edge-to-edge inside */}
        <VerdictCard data={result.data} ageRangeLabel={result.ageRangeLabel} />

        {/* Footer "Check another bike" button */}
        <div className="mx-auto w-full max-w-[1200px] px-6 pb-12 md:px-12">
          <div className="flex justify-center border-t border-divider pt-8">
            <button
              type="button"
              onClick={reset}
              className="rounded-[14px] border-2 border-ink px-8 py-3 type-body font-semibold text-ink transition hover:bg-fog"
            >
              Check another bike
            </button>
          </div>
        </div>
      </main>
    );
  }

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
            Add a listing of your choosing, or one that was sent to you.
          </p>
          <ul className="mt-4 space-y-2">
            <li className="flex items-center gap-2.5 type-body text-ink">
              <span className="inline-block h-3 w-3 shrink-0 rounded-full bg-red" aria-hidden="true" />
              What it legally is in your state
            </li>
            <li className="flex items-center gap-2.5 type-body text-ink">
              <span className="inline-block h-3 w-3 shrink-0 rounded-full bg-gold" aria-hidden="true" />
              Where they can ride it
            </li>
            <li className="flex items-center gap-2.5 type-body text-ink">
              <span className="inline-block h-3 w-3 shrink-0 rounded-full bg-green" aria-hidden="true" />
              What you can do next
            </li>
          </ul>
        </header>

        {/* Right column: form */}
        <div className="md:w-1/2 md:max-w-[600px]">
          <CheckForm
            states={states}
            onResult={(data, ageRangeLabel) => setResult({ data, ageRangeLabel })}
          />
        </div>
      </div>

      <footer className="mt-14 border-t border-divider pt-6 type-secondary text-slate">
        General information, not legal advice. Laws are changing fast, so every answer shows its sources and the date they were checked.
      </footer>
    </main>
  );
}
