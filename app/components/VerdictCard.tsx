import { HEADLINES } from '@/lib/headlines';
import { PLACES, type Place, type Verdict } from '@/lib/types';
import type { CheckResponse } from '@/lib/checkPipeline';

export type CheckOk = Extract<CheckResponse, { status: 200 }>['body'];

const TONE: Record<Verdict, string> = {
  legal: 'border-emerald-600 bg-emerald-50 text-emerald-950',
  legal_with_registration: 'border-amber-500 bg-amber-50 text-amber-950',
  off_road_only: 'border-orange-600 bg-orange-50 text-orange-950',
  private_land_only: 'border-stone-500 bg-stone-100 text-stone-950',
  not_legal: 'border-red-600 bg-red-50 text-red-950',
  cannot_determine: 'border-stone-400 bg-white text-stone-950',
};

const PLACE_LABEL: Record<Place, string> = {
  streets: 'Streets',
  bike_lanes: 'Bike lanes',
  bike_paths: 'Bike paths',
  trails: 'Trails',
  private_land: 'Private land (with permission)',
};

const SPEC_LABEL: Record<string, string> = {
  motor_watts: 'motor power (nominal watts)',
  max_speed_mph: 'top speed',
  advertised_speed_mph: 'advertised speed',
  unlockable: 'whether it has a faster mode',
  has_pedals: 'whether it has working pedals',
  has_throttle: 'whether it has a throttle',
  weight_lbs: 'weight',
  off_road_only: 'whether the maker sells it for off-road use only',
  modified: 'whether the motor, controller or speed limits were changed',
};
// Spec gaps in plain words; a law path means a state rule Frameline hasn't checked yet.
const plain = (k: string, state: string) => SPEC_LABEL[k] ?? `a ${state} rule Frameline is still checking`;

const fmtDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const VALUE: Record<'yes' | 'no' | 'unsure', { text: string; cls: string }> = {
  yes: { text: '✓ Yes', cls: 'text-emerald-700' },
  no: { text: '✕ No', cls: 'text-red-700' },
  unsure: { text: '? Not sure', cls: 'text-stone-600' },
};

function Section({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <section className="border-t border-stone-200 pt-5">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-500">{title}</h3>
      {note && <p className="mt-1 text-xs font-medium text-stone-500">{note}</p>}
      <div className="mt-2 text-base leading-relaxed text-stone-800">{children}</div>
    </section>
  );
}

export default function VerdictCard({ data }: { data: CheckOk }) {
  const { specs, result, explanation, law, next_step } = data;
  const v = result.verdict;
  const speedGap =
    specs.max_speed_mph != null && specs.advertised_speed_mph != null && specs.max_speed_mph > specs.advertised_speed_mph
      ? { adv: specs.advertised_speed_mph, max: specs.max_speed_mph }
      : null;
  const gaps = [...new Set(result.missing_facts.map((m) => plain(m, law.state_name)))];

  return (
    <article className="mt-8 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm" aria-live="polite">
      {/* 1. Headline */}
      <div className={`border-l-8 px-5 py-6 sm:px-7 ${TONE[v]}`}>
        <p className="text-sm font-medium opacity-80">
          {specs.model} · {law.state_name}
        </p>
        <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">{HEADLINES[v]}</h2>
        {explanation.why && <p className="mt-2 text-lg leading-snug">{explanation.why}</p>}
      </div>

      <div className="space-y-5 px-5 py-6 sm:px-7">
        {/* Safety first: the real top speed (Nov 4) */}
        {(speedGap || specs.max_speed_mph != null) && (
          <div className="rounded-xl bg-stone-900 px-5 py-4 text-white">
            {speedGap ? (
              <p className="text-lg leading-snug">
                Advertised at <strong>{speedGap.adv} mph</strong>. It can reach <strong className="text-amber-300">{speedGap.max} mph</strong>.
              </p>
            ) : (
              <p className="text-lg leading-snug">
                Top speed: <strong>{specs.max_speed_mph} mph</strong>
                {specs.motor_watts != null && <> · {specs.motor_watts.toLocaleString()}W motor</>}
                {specs.has_pedals === false && <> · no pedals</>}
              </p>
            )}
            <p className="mt-1 text-sm text-stone-300">The law goes by what the bike can do, not what the sticker says.</p>
          </div>
        )}

        {specs.model_mismatch && (
          <div role="alert" className="rounded-xl border-2 border-amber-500 bg-amber-50 px-5 py-4 text-amber-950">
            <p className="font-semibold">The photos don&rsquo;t match the listing</p>
            <p className="mt-1">{specs.model_mismatch}</p>
            <p className="mt-2 text-sm">
              <strong>How to check:</strong> the frame serial (VIN) is usually stamped on the steering head, the metal tube right behind the handlebars, or on
              the frame near the motor. Ask the seller for a clear photo of it, or look in person with a phone flashlight. Search the first few characters
              with the brand name to see the model and year.
            </p>
          </div>
        )}

        {/* 2. The legal takeaway (check 6): law and specs only, never reporting */}
        <Section title="The legal takeaway" note={`What ${law.state_name} law says. Sources are at the bottom.`}>
          <h4 className="font-semibold text-stone-900">What this bike legally is in {law.state_name}</h4>
          {v === 'cannot_determine' && gaps.length > 0 && <p className="mt-1">We couldn&rsquo;t make a call. We&rsquo;re missing {gaps.join(', ')}.</p>}
          {explanation.what_it_is && <p className="mt-1">{explanation.what_it_is}</p>}

          <h4 className="mt-4 font-semibold text-stone-900">Where they can ride it</h4>
          <table className="mt-1 w-full text-left">
            <tbody>
              {PLACES.map((p) => {
                const val = result.where_ride[p];
                const shown = VALUE[val === true ? 'yes' : val === false ? 'no' : 'unsure'];
                const cond = result.where_conditions?.[p];
                return (
                  <tr key={p} className="border-b border-stone-100 align-top last:border-0">
                    <td className="py-2 pr-4">{PLACE_LABEL[p]}</td>
                    <td className="py-2">
                      <span className={`font-semibold ${shown.cls}`}>{shown.text}</span>
                      {cond && <span className="block text-sm leading-snug text-stone-600">{cond}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Section>

        {/* 3. The real read (check 6): reporting, kept apart from the law */}
        <section className="rounded-xl border border-sky-200 bg-sky-50 px-5 py-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-sky-900">The real read</h3>
          <p className="mt-1 text-xs font-medium text-sky-900">What&rsquo;s actually happening, from news and police reports. Reporting, not law.</p>
          <p className="mt-2 text-base leading-relaxed text-stone-800">{explanation.enforcement}</p>
          <h4 className="mt-3 font-semibold text-stone-900">What you&rsquo;re risking</h4>
          <p className="mt-1 text-base leading-relaxed text-stone-800">{explanation.risks}</p>
        </section>

        {/* Signs of modification (Nov 4) */}
        {specs.mod_signs.length > 0 && (
          <Section title="Signs of modification" note="Signs, not proof. Many changes (like a controller swap) can't be seen in photos.">
            <ul className="space-y-3">
              {specs.mod_signs.map((m) => (
                <li key={m.evidence} className="rounded-lg border border-stone-200 px-4 py-3">
                  <p className="font-medium">
                    {m.affects_speed_or_power && <span className="mr-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900">Can raise speed</span>}
                    {m.evidence}
                  </p>
                  <p className="mt-1 text-stone-600">
                    <span className="font-semibold text-stone-700">What it usually does: </span>
                    {m.effect}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-stone-500">General information about this kind of change, not a measurement of this bike.</p>
          </Section>
        )}

        {/* 4. Your next step (check 5): written by code from the law, ends the answer */}
        <section className="rounded-xl border-2 border-stone-900 px-5 py-5">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">{next_step ? 'Your next step' : 'Before you buy'}</h3>
          {next_step && (
            <>
              <p className="mt-2 text-lg leading-snug text-stone-900">{next_step.make_it_legal}</p>
              {next_step.legal_bike && (
                <>
                  <h4 className="mt-4 font-semibold text-stone-900">A bike that would be legal for your kid</h4>
                  <p className="mt-1 text-base leading-relaxed text-stone-800">{next_step.legal_bike}</p>
                </>
              )}
              {next_step.search_words.length > 0 && (
                <>
                  <p className="mt-3 text-sm font-medium text-stone-700">Words to search for on Marketplace or OfferUp:</p>
                  <ul className="mt-1 flex flex-wrap gap-2">
                    {next_step.search_words.map((w) => (
                      <li key={w} className="rounded-full bg-stone-100 px-3 py-1 text-sm font-medium text-stone-900">
                        {w}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
          <h4 className="mt-4 font-semibold text-stone-900">Ask the seller before you buy</h4>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-base leading-relaxed text-stone-800">
            {explanation.seller_questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        </section>

        {/* 5. Fine print */}
        <section className="rounded-xl bg-stone-50 px-4 py-4 text-sm text-stone-600">
          <p>
            {law.verified ? (
              <span className="rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-900">Verified {law.verified_date}</span>
            ) : law.checked_draft ? (
              <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">Unverified: drawn from {law.state_name}&rsquo;s laws and checked once, with a final check still to come</span>
            ) : (
              <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">Unverified: drafted with AI help, not yet checked by hand</span>
            )}
            {law.law_as_of && <span className="ml-2">Law as of {fmtDate(law.law_as_of)}.</span>}
          </p>
          {law.sources.length > 0 && (
            <>
              <p className="mt-3 font-semibold text-stone-700">Sources</p>
              <ul className="mt-1 space-y-0.5">
                {law.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-3 font-semibold text-stone-700">What we read about the bike</p>
          <p className="mt-1">
            {specs.motor_watts != null ? `${specs.motor_watts}W nominal` : 'Nominal watts: not found'}
            {specs.peak_watts != null && ` (${specs.peak_watts}W peak)`} · Top speed {specs.max_speed_mph ?? 'not found'}
            {specs.max_speed_mph != null && ' mph'} · Pedals: {specs.has_pedals == null ? 'not found' : specs.has_pedals ? 'yes' : 'no'} · Throttle:{' '}
            {specs.has_throttle == null ? 'not found' : specs.has_throttle ? 'yes' : 'no'}
            {specs.off_road_only === true && ' · Sold for off-road use only'} · Read from{' '}
            {{ page: 'the listing', catalog: 'our spec catalog', both: 'the listing, checked against our spec catalog', screenshot: 'your screenshots' }[specs.source]}
          </p>
          {specs.missing.length > 0 && <p className="mt-1">Not found: {specs.missing.map((m) => plain(m, law.state_name)).join(', ')}.</p>}
          {specs.mismatches.map((m) => (
            <p key={m} className="mt-1">
              ⚠ {m}
            </p>
          ))}
          <p className="mt-3">Assumes your kid has no motorcycle license or permit.</p>
          <p className="mt-1">This is general information, not legal advice. City and county rules can be stricter than state law.</p>
          {data.fallback && <p className="mt-1 italic">Explanation shown in plain template form.</p>}
        </section>
      </div>
    </article>
  );
}
