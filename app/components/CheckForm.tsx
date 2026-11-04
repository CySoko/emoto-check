'use client';

import { useRef, useState } from 'react';
import type { CheckResponse } from '@/lib/checkPipeline';
import VerdictCard, { type CheckOk } from './VerdictCard';

type StateOption = { code: string; name: string; verified: boolean };
type Shot = { media_type: 'image/jpeg'; data: string; preview: string; name: string };

const MAX_SHOTS = 4;
const MAX_EDGE = 1400;

// Downsize in the browser so uploads stay small (Vercel caps request bodies).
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

export default function CheckForm({ states }: { states: StateOption[] }) {
  const [bike, setBike] = useState('');
  const [age, setAge] = useState('');
  const [state, setState] = useState(states.find((s) => s.code === 'CO')?.code ?? states[0]?.code ?? '');
  const [shots, setShots] = useState<Shot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<CheckOk | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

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
    setError(null);
    setData(null);
    setLoading(true);
    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ bike, age, state, images: shots.map(({ media_type, data }) => ({ media_type, data })) }),
      });
      const json = (await res.json()) as CheckResponse['body'];
      if ('error' in json) setError(json.error.message);
      else {
        setData(json);
        setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
      }
    } catch {
      setError('Something went wrong on our end. Try again in a minute.');
    } finally {
      setLoading(false);
    }
  }

  const label = 'block text-sm font-semibold text-stone-800';
  const input = 'mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-base outline-none focus:border-stone-800 focus:ring-2 focus:ring-stone-800/10';

  return (
    <>
      <form onSubmit={onSubmit} className="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        <div>
          <label htmlFor="bike" className={label}>
            The listing
          </label>
          <p className="mt-0.5 text-sm text-stone-500">Paste a link, paste the listing text, or type the brand and model.</p>
          <textarea
            id="bike"
            rows={3}
            value={bike}
            onChange={(e) => setBike(e.target.value)}
            placeholder="e.g. a product link, a Marketplace description, or “Sur-Ron Light Bee X”"
            className={input}
          />
        </div>

        <div>
          <span className={label}>Screenshots of the listing</span>
          <p className="mt-0.5 text-sm text-stone-500">Best for Facebook Marketplace and OfferUp, which we can&rsquo;t open from a link. Include the photos and the description. Up to {MAX_SHOTS}.</p>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            className={`mt-1.5 rounded-lg border-2 border-dashed p-4 transition ${dragging ? 'border-stone-800 bg-stone-50' : 'border-stone-300'}`}
          >
            {shots.length > 0 && (
              <ul className="mb-3 flex flex-wrap gap-3">
                {shots.map((s, i) => (
                  <li key={i} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.preview} alt={`Screenshot ${i + 1}`} className="h-24 w-24 rounded-md border border-stone-200 object-cover" />
                    <button
                      type="button"
                      onClick={() => setShots((all) => all.filter((_, j) => j !== i))}
                      className="absolute -right-2 -top-2 rounded-full bg-stone-900 px-2 text-sm leading-6 text-white"
                      aria-label={`Remove screenshot ${i + 1}`}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {shots.length < MAX_SHOTS && (
              <button type="button" onClick={() => fileRef.current?.click()} className="text-sm font-semibold text-stone-800 underline underline-offset-4">
                {shots.length ? 'Add another screenshot' : 'Choose screenshots'}
              </button>
            )}
            <span className="text-sm text-stone-500"> {shots.length < MAX_SHOTS && 'or drag them here'}</span>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="age" className={label}>
              Your kid&rsquo;s age
            </label>
            <input id="age" type="number" inputMode="numeric" min={0} max={25} required value={age} onChange={(e) => setAge(e.target.value)} className={input} />
          </div>
          <div>
            <label htmlFor="state" className={label}>
              Your state
            </label>
            <select id="state" value={state} onChange={(e) => setState(e.target.value)} className={input} required>
              {states.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name}
                  {s.verified ? '' : ' (not yet hand-checked)'}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-stone-500">More states are being added.</p>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-stone-900 px-5 py-3 text-base font-semibold text-white transition hover:bg-stone-700 disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? 'Checking… (this takes about 15 seconds)' : 'Check this bike'}
        </button>
      </form>

      <div ref={resultRef} className="scroll-mt-6">
        {data && <VerdictCard data={data} />}
      </div>
    </>
  );
}
