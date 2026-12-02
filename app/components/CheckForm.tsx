'use client';

import { useRef, useState } from 'react';
import type { CheckResponse } from '@/lib/checkPipeline';
import type { CheckOk } from './VerdictCard';

type StateOption = { code: string; name: string; verified: boolean };
type Shot = { media_type: 'image/jpeg'; data: string; preview: string; name: string };
type AgeRange = '7-14' | '15-17' | '18+';

const MAX_SHOTS = 10;
const MAX_EDGE = 1400;

const AGE_RANGES: { value: AgeRange; label: string; youngest: number }[] = [
  { value: '7-14', label: '7 to 14', youngest: 7 },
  { value: '15-17', label: '15 to 17', youngest: 15 },
  { value: '18+', label: '18 or older', youngest: 18 },
];

async function toJpeg(file: File): Promise<Shot> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    return { media_type: 'image/jpeg', data: dataUrl.split(',')[1], preview: dataUrl, name: file.name };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M8 1a7 7 0 100 14A7 7 0 008 1zm3.28 5.78a.75.75 0 00-1.06-1.06L7 7.94 5.78 6.72a.75.75 0 00-1.06 1.06l1.75 1.75a.75.75 0 001.06 0l3.75-3.75z" clipRule="evenodd" />
    </svg>
  );
}

export default function CheckForm({
  states,
  onResult,
}: {
  states: StateOption[];
  onResult: (data: CheckOk, ageRangeLabel: string) => void;
}) {
  const [bike, setBike] = useState('');
  const [ageRange, setAgeRange] = useState<AgeRange | ''>('');
  const [state, setState] = useState(states.find((s) => s.code === 'CO')?.code ?? states[0]?.code ?? '');
  const [shots, setShots] = useState<Shot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const selectedState = states.find((s) => s.code === state);

  async function addFiles(files: FileList | File[]) {
    const imgs = [...files].filter((f) => f.type.startsWith('image/'));
    const room = MAX_SHOTS - shots.length;
    if (imgs.length > room) setError(`You can add up to ${MAX_SHOTS} screenshots.`);
    try {
      const converted = await Promise.all(imgs.slice(0, room).map(toJpeg));
      setShots((s) => [...s, ...converted]);
    } catch {
      setError("We couldn't open one of those images. Try a PNG or JPG screenshot.");
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!ageRange) {
      setError('Pick an age range.');
      return;
    }
    setError(null);
    setLoading(true);
    const range = AGE_RANGES.find((r) => r.value === ageRange)!;
    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ bike, age: range.youngest, state, images: shots.map(({ media_type, data }) => ({ media_type, data })) }),
      });
      const json = (await res.json()) as CheckResponse['body'];
      if ('error' in json) setError(json.error.message);
      else onResult(json, range.label);
    } catch {
      setError('Something went wrong on our end. Try again in a minute.');
    } finally {
      setLoading(false);
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const items = e.clipboardData?.items;
    if (!items) return;
    const images: File[] = [];
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) images.push(file);
      }
    }
    if (images.length > 0) {
      e.preventDefault();
      addFiles(images);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      onPaste={handlePaste}
      className="space-y-6 rounded-[24px] bg-fog p-6 sm:p-8 md:rounded-[28px]"
    >
      {/* Screenshots */}
      <div>
        <span className="type-body font-semibold text-ink block">Add screenshots</span>
        <p className="mt-1 type-secondary text-slate">
          Best for Facebook Marketplace and OfferUp, which we can&rsquo;t open from a link. Include the photos and the description. Up to {MAX_SHOTS}.
        </p>
        <div
          tabIndex={0}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
          onPaste={(e) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            const images: File[] = [];
            for (const item of items) {
              if (item.type.startsWith('image/')) {
                const file = item.getAsFile();
                if (file) images.push(file);
              }
            }
            if (images.length > 0) { e.preventDefault(); addFiles(images); }
          }}
          className={`mt-2 rounded-[14px] border-2 border-dashed p-4 transition min-h-[80px] md:min-h-[148px] flex flex-col justify-center outline-none focus:border-frame focus:ring-2 focus:ring-frame/20 ${
            dragging ? 'border-frame bg-white' : 'border-divider bg-white'
          }`}
        >
          {shots.length > 0 && (
            <ul className="mb-3 flex flex-wrap gap-3">
              {shots.map((s, i) => (
                <li key={i} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.preview} alt={`Screenshot ${i + 1}`} className="h-24 w-24 rounded-[10px] border border-divider object-cover" />
                  <button
                    type="button"
                    onClick={() => setShots((all) => all.filter((_, j) => j !== i))}
                    className="absolute -right-2 -top-2 rounded-full bg-ink px-2 text-sm leading-6 text-white"
                    aria-label={`Remove screenshot ${i + 1}`}
                  >
                    &times;
                  </button>
                </li>
              ))}
            </ul>
          )}
          {shots.length < MAX_SHOTS && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="rounded-[14px] border-2 border-ink bg-white px-4 py-2.5 type-secondary font-semibold text-ink transition hover:bg-fog"
              >
                {shots.length ? 'Add more' : 'Choose screenshots'}
              </button>
              <span className="type-secondary text-slate">or drag or paste (Cmd+V)</span>
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ''; }}
          />
        </div>
        <button
          type="button"
          onClick={() => setShowHelp(!showHelp)}
          className="mt-2 type-secondary text-frame font-semibold underline underline-offset-4"
        >
          How do I take a screenshot?
        </button>
        {showHelp && (
          <div className="mt-2 rounded-[14px] bg-white border border-divider p-4 type-secondary text-slate space-y-2">
            <p><strong className="text-ink">iPhone / iPad:</strong> Press the side button and volume up at the same time. The screenshot saves to your Photos.</p>
            <p><strong className="text-ink">Android:</strong> Press power and volume down at the same time, or swipe down and tap the screenshot icon.</p>
            <p><strong className="text-ink">Mac:</strong> Press Cmd + Shift + 4, then drag to select the area. It saves to your desktop.</p>
            <p><strong className="text-ink">Windows:</strong> Press Win + Shift + S, then drag to select the area. It copies to your clipboard — paste it here.</p>
            <p><strong className="text-ink">Chromebook:</strong> Press Ctrl + Shift + Show Windows (the rectangle with two lines), then drag to select.</p>
          </div>
        )}
      </div>

      {/* Listing text / link */}
      <div>
        <label htmlFor="bike" className="type-body font-semibold text-ink block">
          Or paste a link, or type the bike&rsquo;s name
        </label>
        <textarea
          id="bike"
          rows={3}
          value={bike}
          onChange={(e) => setBike(e.target.value)}
          placeholder='e.g. a product link, a Marketplace description, or "Sur-Ron Light Bee X"'
          className="mt-2 w-full rounded-[14px] border border-divider bg-white px-4 py-3 type-body text-ink outline-none focus:border-frame focus:ring-2 focus:ring-frame/20 placeholder:text-slate/50"
        />
      </div>

      {/* Age segmented control */}
      <div>
        <span className="type-body font-semibold text-ink block">Your kid&rsquo;s age</span>
        <div className="mt-2 flex gap-0 rounded-[14px] border border-divider bg-white p-1" role="radiogroup" aria-label="Age range">
          {AGE_RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              role="radio"
              aria-checked={ageRange === r.value}
              onClick={() => setAgeRange(r.value)}
              className={`flex-1 rounded-[10px] py-2.5 text-center type-secondary font-semibold transition ${
                ageRange === r.value
                  ? 'bg-frame text-white'
                  : 'text-ink hover:bg-fog'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* State select */}
      <div>
        <label htmlFor="state" className="type-body font-semibold text-ink block">
          Your state
        </label>
        <select
          id="state"
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="mt-2 w-full rounded-[14px] border border-divider bg-white px-4 py-3 type-body text-ink outline-none focus:border-frame focus:ring-2 focus:ring-frame/20"
          required
        >
          {states.map((s) => (
            <option key={s.code} value={s.code}>
              {s.name}
              {s.verified ? '' : ' (not verified yet)'}
            </option>
          ))}
        </select>
        {/* Constitution rule 2: unverified states always labeled */}
        {selectedState && (
          <div className="mt-1.5">
            {selectedState.verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-0.5 type-secondary font-semibold text-ink">
                <CheckCircleIcon className="h-3.5 w-3.5" />
                Verified by Frameline
              </span>
            ) : (
              <span className="inline-block rounded-full border border-dashed border-ink px-2.5 py-0.5 type-secondary text-ink">
                Not verified yet
              </span>
            )}
          </div>
        )}
        <p className="mt-1 type-secondary text-slate">More states are being added.</p>
      </div>

      {/* Error */}
      {error && (
        <p role="alert" className="rounded-[14px] border border-red bg-red-tint px-4 py-3 type-secondary font-semibold text-red">
          {error}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-[14px] bg-frame px-5 py-4 h-[60px] type-body font-semibold text-white transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
      >
        {loading ? 'Checking\u2026 this takes about 15 seconds' : 'Check this bike'}
      </button>
    </form>
  );
}
