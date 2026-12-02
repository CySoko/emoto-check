'use client';

import { useState, useEffect, useRef } from 'react';

// --- Bike silhouettes (clean filled shapes, no brand logos) ---

function EMotoBike() {
  return (
    <svg width="120" height="72" viewBox="0 0 120 72" fill="currentColor" aria-hidden="true">
      {/* Rear wheel */}
      <circle cx="28" cy="56" r="14" fill="none" stroke="currentColor" strokeWidth="3" className="animate-spin-wheel" style={{ transformOrigin: '28px 56px' }} />
      <circle cx="28" cy="56" r="2" />
      {/* Front wheel */}
      <circle cx="92" cy="56" r="14" fill="none" stroke="currentColor" strokeWidth="3" className="animate-spin-wheel" style={{ transformOrigin: '92px 56px' }} />
      <circle cx="92" cy="56" r="2" />
      {/* Frame — dirt-bike style */}
      <path d="M28 56 L40 32 L65 28 L80 32 L92 56" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      {/* Battery block in frame */}
      <rect x="44" y="32" width="18" height="12" rx="2" />
      {/* Seat — long flat with up-swept tail */}
      <path d="M34 30 L60 27 L64 28" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      {/* Tail up-sweep */}
      <path d="M34 30 L30 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      {/* Tall angled front fork */}
      <path d="M80 32 L92 56" fill="none" stroke="currentColor" strokeWidth="3" />
      {/* High handlebars */}
      <path d="M79 32 L76 20 L72 18 M76 20 L82 18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      {/* Front number plate */}
      <ellipse cx="88" cy="24" rx="5" ry="6" fill="none" stroke="currentColor" strokeWidth="2" />
      {/* Knobby tire tread (rear) */}
      <circle cx="28" cy="56" r="11" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
      {/* Knobby tire tread (front) */}
      <circle cx="92" cy="56" r="11" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
    </svg>
  );
}

function MotoStyleEBike() {
  return (
    <svg width="120" height="72" viewBox="0 0 120 72" fill="currentColor" aria-hidden="true">
      {/* Rear wheel — fat tire */}
      <circle cx="26" cy="56" r="14" fill="none" stroke="currentColor" strokeWidth="4" className="animate-spin-wheel" style={{ transformOrigin: '26px 56px' }} />
      <circle cx="26" cy="56" r="2" />
      {/* Front wheel — fat tire */}
      <circle cx="94" cy="56" r="14" fill="none" stroke="currentColor" strokeWidth="4" className="animate-spin-wheel" style={{ transformOrigin: '94px 56px' }} />
      <circle cx="94" cy="56" r="2" />
      {/* Frame */}
      <path d="M26 56 L38 34 L72 30 L82 34 L94 56" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      {/* Long flat bench seat */}
      <path d="M34 32 L68 28" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      {/* Pedals and crank */}
      <circle cx="52" cy="52" r="4" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin-wheel" style={{ transformOrigin: '52px 52px' }} />
      <line x1="47" y1="50" x2="57" y2="54" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* High wide handlebars */}
      <path d="M80 34 L78 22 M73 18 L78 22 L85 18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      {/* Round headlight */}
      <circle cx="90" cy="28" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="90" cy="28" r="1.5" />
    </svg>
  );
}

function PedalEBike() {
  return (
    <svg width="120" height="72" viewBox="0 0 120 72" fill="currentColor" aria-hidden="true">
      {/* Rear wheel — thin */}
      <circle cx="28" cy="56" r="14" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin-wheel" style={{ transformOrigin: '28px 56px' }} />
      <circle cx="28" cy="56" r="2" />
      {/* Front wheel — thin */}
      <circle cx="92" cy="56" r="14" fill="none" stroke="currentColor" strokeWidth="2.5" className="animate-spin-wheel" style={{ transformOrigin: '92px 56px' }} />
      <circle cx="92" cy="56" r="2" />
      {/* Thin-tube frame — commuter style */}
      <path d="M28 56 L50 30 L60 30 L92 56 M50 30 L52 52 M60 30 L80 32 L92 56" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Saddle */}
      <path d="M46 28 L54 27" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      {/* Seat post */}
      <line x1="50" y1="30" x2="50" y2="28" stroke="currentColor" strokeWidth="2" />
      {/* Pedals and crank */}
      <circle cx="52" cy="52" r="4" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin-wheel" style={{ transformOrigin: '52px 52px' }} />
      <line x1="47" y1="50" x2="57" y2="54" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* Handlebars */}
      <path d="M80 32 L80 24 M76 22 L80 24 L84 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* Battery on down tube */}
      <rect x="54" y="34" width="12" height="5" rx="1.5" transform="rotate(14 54 34)" />
    </svg>
  );
}

const BIKES: { Component: () => React.JSX.Element; label: string }[] = [
  { Component: EMotoBike, label: 'E-moto' },
  { Component: MotoStyleEBike, label: 'Moto-style e-bike' },
  { Component: PedalEBike, label: 'Pedal e-bike' },
];

const STEPS = [
  'Reading the listing',
  'Identifying the model',
  // Step 3 is dynamic: "Checking {state} law"
  'Writing your answer',
];

function StepIndicator({ label, status }: { label: string; status: 'done' | 'active' | 'waiting' }) {
  return (
    <li className="flex items-center gap-3">
      <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
        {status === 'done' && (
          <svg className="h-5 w-5 text-green" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
          </svg>
        )}
        {status === 'active' && (
          <>
            <span className="absolute h-5 w-5 rounded-full border-2 border-frame/30" />
            <span className="absolute h-5 w-5 rounded-full border-2 border-transparent border-t-frame loading-spin" />
          </>
        )}
        {status === 'waiting' && (
          <span className="h-3 w-3 rounded-full bg-slate/30" />
        )}
      </span>
      <span className={`type-secondary ${status === 'waiting' ? 'text-slate/60' : status === 'done' ? 'text-green' : 'text-ink'}`}>
        {label}
      </span>
    </li>
  );
}

export default function LoadingStage({ stateName }: { stateName: string }) {
  const [bikeIndex, setBikeIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  // Scroll the loader into view on phones
  useEffect(() => {
    if (stageRef.current && window.innerWidth < 640) {
      stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Advance steps at 0s, 3s, 7s, 10s
  useEffect(() => {
    const timers = [
      setTimeout(() => setStepIndex(1), 3000),
      setTimeout(() => setStepIndex(2), 7000),
      setTimeout(() => setStepIndex(3), 10000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  // Cycle bikes every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setLeaving(true);
      setTimeout(() => {
        setBikeIndex((i) => (i + 1) % BIKES.length);
        setLeaving(false);
      }, 400);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const currentBike = BIKES[bikeIndex];
  const BikeComponent = currentBike.Component;

  const stepLabels = [
    STEPS[0],
    STEPS[1],
    `Checking ${stateName} law`,
    STEPS[2],
  ];

  return (
    <div ref={stageRef} className="space-y-6 rounded-[24px] bg-fog p-6 sm:p-8 md:rounded-[28px]">
      {/* Riding stage */}
      <div className="relative mx-auto w-full max-w-[400px] overflow-hidden rounded-[14px] bg-white" style={{ height: 170 }} aria-hidden="true">
        {/* Dashed ground line, scrolling left */}
        <div className="absolute bottom-6 left-0 right-0 h-0 border-b-2 border-dashed border-ink ground-scroll" />

        {/* Bike */}
        <div className={`absolute bottom-4 left-1/2 -translate-x-1/2 text-frame bike-ride ${leaving ? 'bike-leave' : 'bike-enter'}`}>
          <div className="bike-bob">
            <BikeComponent />
          </div>
        </div>
      </div>

      {/* Bike type caption */}
      <p className="text-center type-secondary text-slate" aria-hidden="true">{currentBike.label}</p>

      {/* Status steps */}
      <ul className="space-y-3" aria-live="polite">
        {stepLabels.map((label, i) => (
          <StepIndicator
            key={label}
            label={label}
            status={i < stepIndex ? 'done' : i === stepIndex ? 'active' : 'waiting'}
          />
        ))}
      </ul>

      {/* Timing note */}
      <p className="type-secondary text-slate text-center">
        This should take less than 20 seconds.
      </p>
    </div>
  );
}
