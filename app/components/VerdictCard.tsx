import { HEADLINES } from '@/lib/headlines';
import { PLACES, type Place, type Verdict } from '@/lib/types';
import type { CheckResponse } from '@/lib/checkPipeline';

export type CheckOk = Extract<CheckResponse, { status: 200 }>['body'];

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
const plain = (k: string, state: string) => SPEC_LABEL[k] ?? `a ${state} rule Frameline is still checking`;

const fmtDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

function Pill({ type, children }: { type: 'yes' | 'no' | 'unsure'; children: React.ReactNode }) {
  const cls = {
    yes: 'bg-green-tint text-green',
    no: 'bg-red-tint text-red',
    unsure: 'border border-dashed border-ink text-ink bg-white',
  }[type];
  return <span className={`inline-block rounded-full px-3 py-1 type-secondary font-semibold ${cls}`}>{children}</span>;
}

function Dropdown({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group border-t border-divider">
      <summary className="flex cursor-pointer items-center justify-between py-4 type-sub text-ink list-none [&::-webkit-details-marker]:hidden">
        {title}
        <svg className="h-5 w-5 shrink-0 transition group-open:rotate-180" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
        </svg>
      </summary>
      <div className="pb-4 type-body text-ink">{children}</div>
    </details>
  );
}

function splitBullets(text: string): string[] {
  // Split on sentence boundaries, but protect abbreviations like C.R.S.
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean);
  return sentences.length > 1 ? sentences : [text];
}

export default function VerdictCard({ data }: { data: CheckOk }) {
  const { specs, result, explanation, law, next_step } = data;
  const reported = data.reported ?? [];
  const bestRead = data.best_read ?? null;
  const v = result.verdict;
  const speedGap =
    specs.max_speed_mph != null && specs.advertised_speed_mph != null && specs.max_speed_mph > specs.advertised_speed_mph
      ? { adv: specs.advertised_speed_mph, max: specs.max_speed_mph }
      : null;
  const gaps = [...new Set(result.missing_facts.map((m) => plain(m, law.state_name)))];
  const isLegal = v === 'legal';

  return (
    <article className="overflow-hidden rounded-[24px] md:rounded-[28px]" aria-live="polite">
      {/* 1. Blue verdict block */}
      <div className="bg-frame px-6 py-8 sm:px-8 sm:py-10 text-white">
        <p className="type-secondary opacity-80">
          {specs.model} &middot; {law.state_name}
        </p>
        <h2 className="type-verdict mt-2">{HEADLINES[v]}</h2>
        {explanation.why && <p className="type-body mt-3 opacity-90">{explanation.why}</p>}

        {/* Speed line */}
        {(speedGap || specs.max_speed_mph != null) && (
          <p className="type-sub mt-4">
            {speedGap ? (
              <>Advertised at {speedGap.adv} mph. It can reach <strong>{speedGap.max} mph</strong>.</>
            ) : (
              <>Top speed: <strong>{specs.max_speed_mph} mph</strong>
                {specs.motor_watts != null && <> &middot; {specs.motor_watts.toLocaleString()}W motor</>}
                {specs.has_pedals === false && <> &middot; no pedals</>}
              </>
            )}
          </p>
        )}
        <p className="type-secondary mt-1 opacity-70">The law goes by what the bike can do, not what the sticker says.</p>

        {/* Reported by riders and reviewers (check 16): reporting, beside the maker's numbers */}
        {reported.length > 0 && (
          <div className="mt-4 rounded-[14px] bg-white/10 px-4 py-3">
            <p className="type-secondary font-semibold opacity-90">What reviewers report it really does</p>
            <ul className="mt-1 space-y-1">
              {reported.map((r) => (
                <li key={r.url} className="type-body">
                  {r.summary}{' '}
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="type-secondary underline opacity-80">
                    ({r.source}{r.date ? `, ${r.date.slice(0, 4)}` : ''})
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-1 type-secondary opacity-70">Reporting, not the maker&rsquo;s spec. The legal answer goes by the maker&rsquo;s numbers and the law.</p>
          </div>
        )}

        {/* Verified badge */}
        {law.verified && (
          <span className="mt-4 inline-block rounded-full border border-dashed border-white/60 px-3 py-1 type-secondary font-semibold">
            Verified by Frameline {law.verified_date && fmtDate(law.verified_date)}
          </span>
        )}
      </div>

      <div className="bg-white">
        {/* 2. Mismatch alert */}
        {specs.model_mismatch && (
          <div role="alert" className="mx-6 mt-6 sm:mx-8 rounded-[14px] bg-red-tint border border-red px-5 py-4 text-red">
            <p className="type-sub font-semibold">The photos don&rsquo;t match the listing</p>
            <p className="mt-1 type-body">{specs.model_mismatch}</p>
            <p className="mt-2 type-secondary">
              <strong>How to check:</strong> the frame serial (VIN) is usually stamped on the steering head, the metal tube right behind the handlebars, or on the frame near the motor. Ask the seller for a clear photo of it, or look in person with a phone flashlight.
            </p>
          </div>
        )}

        {/* 3. Green options box (or "Before you buy" for legal) */}
        <div className="mx-6 mt-6 sm:mx-8 rounded-[14px] bg-green-tint px-5 py-5">
          {isLegal ? (
            <>
              <h3 className="type-section text-green">Before you buy</h3>
              <h4 className="type-sub mt-3 text-ink">Ask the seller</h4>
              <ol className="mt-2 list-decimal space-y-1 pl-5 type-body text-ink">
                {explanation.seller_questions.map((q) => <li key={q}>{q}</li>)}
              </ol>
            </>
          ) : (
            <>
              <h3 className="type-section text-green">What are your options?</h3>
              {next_step && (
                <>
                  <p className="mt-3 type-body text-ink">{next_step.make_it_legal}</p>
                  {next_step.legal_bike && (
                    <>
                      <h4 className="type-sub mt-4 text-ink">Or look for a bike made for the street</h4>
                      <p className="mt-1 type-body text-ink">{next_step.legal_bike}</p>
                    </>
                  )}
                  {next_step.search_words.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {next_step.search_words.map((w) => (
                        <li key={w} className="rounded-full bg-white px-3 py-1 type-secondary font-semibold text-ink">{w}</li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </>
          )}
        </div>

        {/* Two-column layout on desktop */}
        <div className="md:flex md:gap-8 px-6 sm:px-8 mt-6">
          {/* Left column */}
          <div className="md:flex-1 space-y-6">
            {/* 4. What is it, legally? */}
            <section>
              <h3 className="type-section text-ink">What is it, legally?</h3>
              {v === 'cannot_determine' && gaps.length > 0 && (
                <p className="mt-2 type-body text-ink">We couldn&rsquo;t make a call. We&rsquo;re missing {gaps.join(', ')}.</p>
              )}
              {explanation.what_it_is && <p className="mt-2 type-body text-ink">{explanation.what_it_is}</p>}
            </section>

            {/* 5. Where can they ride it? */}
            <section>
              <h3 className="type-section text-ink">Where can they ride it?</h3>
              <div className="mt-3 space-y-2">
                {PLACES.map((p) => {
                  const val = result.where_ride[p];
                  const type = val === true ? 'yes' : val === false ? 'no' : 'unsure';
                  const label = val === true ? 'Yes' : val === false ? 'No' : 'Not sure';
                  const cond = result.where_conditions?.[p];
                  return (
                    <div key={p} className="flex items-start justify-between gap-3 py-1.5">
                      <div>
                        <span className="type-body text-ink">{PLACE_LABEL[p]}</span>
                        {cond && <span className="block type-secondary text-slate">{cond}</span>}
                      </div>
                      <Pill type={type}>{label}</Pill>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right column */}
          <div className="md:w-[360px] md:shrink-0 space-y-6 mt-6 md:mt-0">
            {/* 6. What's actually happening? */}
            <section>
              <h3 className="type-section text-ink">What&rsquo;s actually happening?</h3>
              <p className="mt-1 type-secondary text-slate">From news and police reports. Reporting, not law.</p>
              <p className="mt-2 type-body text-ink">{explanation.enforcement}</p>
              {bestRead && (
                <div className="mt-3 rounded-[14px] border border-dashed border-slate px-4 py-3">
                  <p className="type-secondary font-semibold text-ink">Frameline&rsquo;s best read</p>
                  <p className="type-secondary text-slate">Our read of the reporting in {law.state_name}. Not law, and not a promise.</p>
                  <p className="mt-2 type-body text-ink">{bestRead.text}</p>
                  <ul className="mt-2 space-y-1">
                    {bestRead.sources.map((s) => (
                      <li key={s.url} className="type-secondary">
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline text-slate">
                          {s.source}{s.date ? `, ${s.date.slice(0, 7)}` : ''}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* 7. Red risk box */}
            <div className="rounded-[14px] bg-red-tint px-5 py-4">
              <h3 className="type-sub font-semibold text-red">What you&rsquo;re risking</h3>
              {(() => {
                const bullets = splitBullets(explanation.risks);
                return bullets.length > 1 ? (
                  <ul className="mt-2 space-y-1 list-disc pl-5 type-body text-ink">
                    {bullets.map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                ) : (
                  <p className="mt-2 type-body text-ink">{explanation.risks}</p>
                );
              })()}
            </div>

            {/* 8. Dropdowns */}
            <div>
              {specs.mod_signs.length > 0 && (
                <Dropdown title="Signs of modification">
                  <p className="type-secondary text-slate mb-2">Signs, not proof. Many changes can&rsquo;t be seen in photos.</p>
                  <ul className="space-y-3">
                    {specs.mod_signs.map((m) => (
                      <li key={m.evidence} className="rounded-[10px] border border-divider px-4 py-3">
                        <p className="font-semibold text-ink">
                          {m.affects_speed_or_power && <span className="mr-2 rounded-full bg-red-tint px-2 py-0.5 type-secondary font-semibold text-red">Can raise speed</span>}
                          {m.evidence}
                        </p>
                        <p className="mt-1 text-slate"><strong className="text-ink">What it usually does: </strong>{m.effect}</p>
                      </li>
                    ))}
                  </ul>
                </Dropdown>
              )}

              {!isLegal && (
                <Dropdown title="Ask the seller before you buy">
                  <ol className="list-decimal space-y-1 pl-5 type-body text-ink">
                    {explanation.seller_questions.map((q) => <li key={q}>{q}</li>)}
                  </ol>
                </Dropdown>
              )}

              <Dropdown title="What we read about the bike">
                <p className="type-body text-ink">
                  {specs.motor_watts != null ? `${specs.motor_watts}W nominal` : 'Nominal watts: not found'}
                  {specs.peak_watts != null && ` (${specs.peak_watts}W peak)`} &middot; Top speed {specs.max_speed_mph ?? 'not found'}
                  {specs.max_speed_mph != null && ' mph'} &middot; Pedals: {specs.has_pedals == null ? 'not found' : specs.has_pedals ? 'yes' : 'no'} &middot; Throttle:{' '}
                  {specs.has_throttle == null ? 'not found' : specs.has_throttle ? 'yes' : 'no'}
                  {specs.off_road_only === true && ' \u00B7 Sold for off-road use only'} &middot; Read from{' '}
                  {{ page: 'the listing', catalog: 'our spec catalog', both: 'the listing, checked against our spec catalog', screenshot: 'your screenshots' }[specs.source]}
                </p>
                {specs.missing.length > 0 && <p className="mt-1 type-secondary text-slate">Not found: {specs.missing.map((m) => plain(m, law.state_name)).join(', ')}.</p>}
                {specs.mismatches.map((m) => <p key={m} className="mt-1 type-secondary text-red">{m}</p>)}
              </Dropdown>

              <Dropdown title="Sources">
                {law.sources.length > 0 ? (
                  <ul className="space-y-1">
                    {law.sources.map((s) => (
                      <li key={s.url}>
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-frame underline underline-offset-2">
                          {s.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="type-secondary text-slate">No sources available.</p>
                )}
                {law.law_as_of && <p className="mt-2 type-secondary text-slate">Law as of {fmtDate(law.law_as_of)}.</p>}
              </Dropdown>
            </div>
          </div>
        </div>

        {/* 9. Footer */}
        <div className="mx-6 sm:mx-8 mt-8 mb-8 pt-6 border-t border-divider">
          <div className="flex items-center gap-2 flex-wrap">
            {law.verified ? (
              <span className="rounded-full bg-gold/15 px-3 py-1 type-secondary font-semibold text-ink">
                Verified {law.verified_date && fmtDate(law.verified_date)}
              </span>
            ) : law.checked_draft ? (
              <span className="rounded-full border border-dashed border-ink px-3 py-1 type-secondary font-semibold text-ink">
                Not verified yet: drawn from {law.state_name}&rsquo;s laws, final check still to come
              </span>
            ) : (
              <span className="rounded-full border border-dashed border-ink px-3 py-1 type-secondary font-semibold text-ink">
                Not verified yet: drafted with AI help, not yet checked by hand
              </span>
            )}
          </div>
          <p className="mt-3 type-secondary text-slate">Assumes your kid has no motorcycle license or permit.</p>
          <p className="mt-1 type-secondary text-slate">This is general information, not legal advice. City and county rules can be stricter than state law.</p>
          {data.fallback && <p className="mt-1 type-secondary text-slate italic">Explanation shown in plain template form.</p>}
        </div>
      </div>
    </article>
  );
}
