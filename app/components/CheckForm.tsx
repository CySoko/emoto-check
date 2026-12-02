'use client';

import { useRef, useState } from 'react';
import type { CheckResponse } from '@/lib/checkPipeline';
import type { CheckOk } from './VerdictCard';
import LoadingStage from './LoadingStage';

type StateOption = { code: string; name: string; verified: boolean };
type Part = { media_type: 'image/jpeg'; data: string };
// One screenshot the parent added. A tall full-listing screenshot is split into several
// readable parts; each part is one image sent to the server.
type Shot = { parts: Part[]; preview: string; name: string };
type AgeRange = '7-14' | '15-17' | '18+';

const MAX_PARTS = 10; // the server accepts up to 10 images per check
const MAX_EDGE = 1400;
const MAX_TALL = 1.6; // a slice is at most 1.6x as tall as it is wide
const OVERLAP = 80; // px of overlap between slices so no line of text is cut in half

const AGE_RANGES: { value: AgeRange; label: string; youngest: number }[] = [
  { value: '7-14', label: '7 to 14', youngest: 7 },
  { value: '15-17', label: '15 to 17', youngest: 15 },
  { value: '18+', label: '18 or older', youngest: 18 },
];

// Converts one image to JPEG parts. A whole-listing screenshot from a computer is often
// very tall; shrinking it to fit 1400px made the text unreadable, so it reads as
// "can't confirm." Instead, slice it top to bottom into readable pieces.
async function toShot(file: File, maxParts: number): Promise<Shot> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const w = img.width;
    const sliceH = Math.round(w * MAX_TALL);
    const step = sliceH - OVERLAP;
    let count = img.height > sliceH ? Math.ceil((img.height - OVERLAP) / step) : 1;
    count = Math.max(1, Math.min(count, maxParts));
    // If we had to cap the number of slices, stretch each slice to still cover the whole image.
    const h = count === 1 ? img.height : Math.max(sliceH, Math.ceil((img.height - OVERLAP) / count) + OVERLAP);
    const parts: Part[] = [];
    for (let n = 0; n < count; n++) {
      const sy = count === 1 ? 0 : Math.min(n * (h - OVERLAP), img.height - h);
      const sh = count === 1 ? img.height : h;
      const scale = Math.min(1, MAX_EDGE / Math.max(w, sh));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(sh * scale);
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#fff'; // transparent PNG areas become white, not black
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, sy, w, sh, 0, 0, canvas.width, canvas.height);
      parts.push({ media_type: 'image/jpeg', data: canvas.toDataURL('image/jpeg', 0.8).split(',')[1] });
    }
    return { parts, preview: `data:image/jpeg;base64,${parts[0].data}`, name: file.name };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Pulls images out of a paste: a copied screenshot, or an image file copied in Finder/Explorer.
function imagesFromClipboard(e: React.ClipboardEvent): File[] {
  const dt = e.clipboardData;
  if (!dt) return [];
  const out: File[] = [];
  for (const f of dt.files ?? []) if (f.type.startsWith('image/')) out.push(f);
  if (out.length) return out;
  for (const item of dt.items ?? []) {
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const f = item.getAsFile();
      if (f) out.push(f);
    }
  }
  return out;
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

  const partsUsed = shots.reduce((n, s) => n + s.parts.length, 0);

  async function addFiles(files: FileList | File[]) {
    const imgs = [...files].filter((f) => f.type.startsWith('image/'));
    if (!imgs.length) {
      setError('That file isn’t an image. Add a PNG or JPG screenshot.');
      return;
    }
    setError(null);
    let room = MAX_PARTS - partsUsed;
    const added: Shot[] = [];
    try {
      for (const f of imgs) {
        if (room <= 0) {
          setError('That’s as many screenshots as one check can use. Remove one to add another.');
          break;
        }
        // Leave room for the other images in this batch, at least one slot each.
        const shot = await toShot(f, Math.max(1, room - (imgs.length - 1 - added.length)));
        added.push(shot);
        room -= shot.parts.length;
      }
    } catch {
      setError("We couldn't open one of those images. Try a PNG or JPG screenshot.");
    }
    if (added.length) setShots((s) => [...s, ...added]);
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
        body: JSON.stringify({ bike, age: range.youngest, state, images: shots.flatMap((s) => s.parts) }),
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

  // One paste handler for the whole form. An image pasted anywhere (including the link
  // box) always goes to the screenshots, never into the link box as text.
  function handlePaste(e: React.ClipboardEvent) {
    const images = imagesFromClipboard(e);
    if (images.length > 0) {
      e.preventDefault();
      addFiles(images);
    }
  }

  return (
    <>
      {/* The form is hidden (not unmounted) during loading so all input state survives errors. */}
      <form
        onSubmit={onSubmit}
        onPaste={handlePaste}
        className={`space-y-6 rounded-[24px] bg-fog p-6 sm:p-8 md:rounded-[28px] ${loading ? 'hidden' : ''}`}
      >
        {/* Listing text / link */}
        <div>
          <label htmlFor="bike" className="type-body font-semibold text-ink block">
            Paste a link to the listing
          </label>
          <p className="mt-1 type-secondary text-slate">
            Copy the address from your browser&rsquo;s address bar. No link? Type the bike&rsquo;s brand and model, or paste the listing&rsquo;s description.
          </p>
          <textarea
            id="bike"
            rows={3}
            value={bike}
            onChange={(e) => setBike(e.target.value)}
            onDragOver={(e) => { if ([...e.dataTransfer.items].some((i) => i.kind === 'file')) e.preventDefault(); }}
            onDrop={(e) => {
              // A screenshot dropped here goes to the screenshot box, not into the text.
              if (e.dataTransfer.files.length) { e.preventDefault(); addFiles(e.dataTransfer.files); }
            }}
            placeholder="https://www.facebook.com/marketplace/item/…"
            className="mt-2 w-full rounded-[14px] border border-divider bg-white px-4 py-3 type-body text-ink outline-none focus:border-frame focus:ring-2 focus:ring-frame/20 placeholder:text-slate/50"
          />
        </div>

        {/* Screenshots */}
        <div>
          <span className="type-body font-semibold text-ink block">And add a screenshot of the whole listing</span>
          <p className="mt-1 type-secondary text-slate">
            Get the photos, title, price and the full description in the shot. The more of the listing we can see, the better we can tell what the bike really is. A long screenshot is fine.
          </p>
          <div
            tabIndex={0}
            aria-label="Screenshot box. Click here, then paste a screenshot."
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files); }}
            className={`group mt-2 cursor-text rounded-[14px] border-2 border-dashed p-4 transition min-h-[80px] md:min-h-[148px] flex flex-col justify-center outline-none focus:border-frame focus:ring-2 focus:ring-frame/20 ${
              dragging ? 'border-frame bg-white' : 'border-divider bg-white'
            }`}
          >
            {partsUsed < MAX_PARTS && (
              <p className="mb-3 flex items-center type-secondary text-slate" aria-hidden="true">
                <span className="paste-caret mr-1.5 inline-block h-5 w-[2px] bg-ink" />
                Click here, then paste your screenshot (Cmd+V or Ctrl+V)
              </p>
            )}
            {shots.length > 0 && (
              <ul className="mb-3 flex flex-wrap gap-3">
                {shots.map((s, i) => (
                  <li key={i} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.preview} alt={`Screenshot ${i + 1}`} className="h-24 w-24 rounded-[10px] border border-divider object-cover object-top" />
                    {s.parts.length > 1 && (
                      <span className="absolute bottom-1 left-1 rounded-full bg-ink/80 px-1.5 text-xs leading-5 text-white">
                        long shot
                      </span>
                    )}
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
            {partsUsed < MAX_PARTS && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="rounded-[14px] border-2 border-ink bg-white px-4 py-2.5 type-secondary font-semibold text-ink transition hover:bg-fog"
                >
                  {shots.length ? 'Add another file' : 'Choose file'}
                </button>
                <span className="type-secondary text-slate">or drag it here</span>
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
          Check this bike
        </button>
      </form>

      {loading && <LoadingStage stateName={selectedState?.name ?? 'your state'} />}
    </>
  );
}
