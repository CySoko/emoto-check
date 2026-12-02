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
          <div className="mt-6 flex items-start gap-5" aria-hidden="true">
            {/* Stoplight housing */}
            <div className="shrink-0 rounded-[16px] bg-ink p-3 flex flex-col gap-2.5">
              <span className="block h-10 w-10 rounded-full bg-red" />
              <span className="block h-10 w-10 rounded-full bg-gold" />
              <span className="block h-10 w-10 rounded-full bg-green" />
            </div>
            {/* Labels with arrows */}
            <ul className="flex flex-col justify-between self-stretch py-1">
              <li className="flex items-center gap-2 type-sub text-ink">
                <svg className="h-5 w-5 shrink-0 text-red" viewBox="0 0 20 20" fill="currentColor"><path d="M3 10a.75.75 0 01.75-.75h10.19l-3.72-3.72a.75.75 0 011.06-1.06l5 5a.75.75 0 010 1.06l-5 5a.75.75 0 11-1.06-1.06l3.72-3.72H3.75A.75.75 0 013 10z" /></svg>
                What it legally is in your state
              </li>
              <li className="flex items-center gap-2 type-sub text-ink">
                <svg className="h-5 w-5 shrink-0 text-gold" viewBox="0 0 20 20" fill="currentColor"><path d="M3 10a.75.75 0 01.75-.75h10.19l-3.72-3.72a.75.75 0 011.06-1.06l5 5a.75.75 0 010 1.06l-5 5a.75.75 0 11-1.06-1.06l3.72-3.72H3.75A.75.75 0 013 10z" /></svg>
                Where they can ride it
              </li>
              <li className="flex items-center gap-2 type-sub text-ink">
                <svg className="h-5 w-5 shrink-0 text-green" viewBox="0 0 20 20" fill="currentColor"><path d="M3 10a.75.75 0 01.75-.75h10.19l-3.72-3.72a.75.75 0 011.06-1.06l5 5a.75.75 0 010 1.06l-5 5a.75.75 0 11-1.06-1.06l3.72-3.72H3.75A.75.75 0 013 10z" /></svg>
                What you can do next
              </li>
            </ul>
          </div>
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
