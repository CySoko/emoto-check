'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import CheckForm from './CheckForm';
import VerdictCard, { type CheckOk } from './VerdictCard';

type StateOption = { code: string; name: string; verified: boolean };

const LAMP_OFF  = { red: '#4A2220', yellow: '#4A3D1D', green: '#1F3A27' } as const;
const LAMP_ON   = { red: '#E5483B', yellow: '#F2B134', green: '#3FA45B' } as const;
const LAMP_GLOW = { red: 'rgba(229,72,59,0.28)', yellow: 'rgba(242,177,52,0.28)', green: 'rgba(63,164,91,0.28)' } as const;
const ROW_BG    = { red: '#FBE9E6', yellow: '#FBF1DC', green: '#E6F3EA' } as const;
const ROW_BD    = { red: '#EFC2BC', yellow: '#EED9A8', green: '#BFE0C8' } as const;
type LampColor = 'red' | 'yellow' | 'green';

const STOPLIGHT_ROWS: { color: LampColor; title: string; sub: string }[] = [
  { color: 'red', title: 'What it legally is in your state', sub: 'Bicycle, moped, or motor vehicle' },
  { color: 'yellow', title: 'Where they can ride it', sub: 'Trails, streets, sidewalks, private land' },
  { color: 'green', title: 'What you can do next', sub: 'Register, return, or pick something legal' },
];

function Stoplight() {
  const [active, setActive] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const reduceMotion = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const step = useCallback(() => {
    setActive((prev) => (prev + 1) % 3);
  }, []);

  useEffect(() => {
    reduceMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion.current) {
      setActive(-1); // -1 means all active
      return;
    }
    setActive(0);
    timerRef.current = setInterval(step, 1700);
    const onVisibility = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (!document.hidden) timerRef.current = setInterval(step, 1700);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [step]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 599px)');
    setNarrow(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setNarrow(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const lit = (i: number) => active === -1 || active === i;
  const lampSize = narrow ? 38 : 50;
  const hoodW = narrow ? 52 : 64;
  const hoodH = narrow ? 26 : 32;
  const hoodTop = narrow ? -5 : -7;
  const hoodBorder = narrow ? 4 : 5;

  return (
    <div className="mt-6 flex items-stretch gap-4 sm:gap-5" aria-hidden="true">
      {/* Housing */}
      <div
        className="shrink-0 flex flex-col items-center"
        style={{
          background: '#1F1F1E',
          border: '3px solid #3A3A38',
          borderRadius: narrow ? 16 : 22,
          padding: narrow ? '14px 10px' : '14px 15px',
          justifyContent: 'space-evenly',
        }}
      >
        {STOPLIGHT_ROWS.map((r, i) => {
          const on = lit(i);
          return (
            <div
              key={r.color}
              className="relative"
              style={{
                width: lampSize,
                height: lampSize,
                borderRadius: '50%',
                background: on ? LAMP_ON[r.color] : LAMP_OFF[r.color],
                boxShadow: on ? `0 0 0 7px ${LAMP_GLOW[r.color]}` : 'none',
                transition: 'background 0.4s ease, box-shadow 0.4s ease',
              }}
            >
              {/* Hood */}
              <span
                className="absolute pointer-events-none"
                style={{
                  width: hoodW,
                  height: hoodH,
                  top: hoodTop,
                  left: -7,
                  border: `${hoodBorder}px solid #2C2C2A`,
                  borderBottom: 'none',
                  borderRadius: `${hoodH}px ${hoodH}px 0 0`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Rows */}
      <div className="flex flex-col justify-between flex-1 min-w-0 py-0.5">
        {STOPLIGHT_ROWS.map((r, i) => {
          const on = lit(i);
          return (
            <div
              key={r.color}
              style={{
                padding: '14px 16px',
                borderRadius: 12,
                border: `1px solid ${on ? ROW_BD[r.color] : 'transparent'}`,
                background: on ? ROW_BG[r.color] : 'transparent',
                transform: on ? 'translateX(4px)' : 'translateX(0)',
                transition: 'background 0.4s ease, border-color 0.4s ease, transform 0.4s ease',
              }}
            >
              <span style={{ fontSize: 12, color: '#888780' }}>0{i + 1}</span>
              <p className="type-sub" style={{ color: '#1A1A19' }}>{r.title}</p>
              <p style={{ fontSize: 13, color: '#5F5E5A', lineHeight: 1.4, marginTop: 2 }}>{r.sub}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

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
        <header className="mb-8 md:mb-0 md:sticky md:top-14 md:w-1/2 md:max-w-[520px] md:shrink-0 rounded-[20px] p-6 sm:p-8" style={{ background: '#F7F4EE' }}>
          <p className="type-wordmark text-ink">Frameline</p>
          <h1 className="type-home-question mt-4" style={{ color: '#1A1A19' }}>
            Is that &ldquo;e-bike&rdquo; really a{' '}
            <span className="inline-block rounded-[8px] text-white px-[0.2em]" style={{ background: '#C0392B' }}>motorcycle?</span>
          </h1>
          <p className="type-body mt-4" style={{ color: '#5F5E5A' }}>
            Add a listing of your choosing, or one that was sent to you.
          </p>
          <Stoplight />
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
