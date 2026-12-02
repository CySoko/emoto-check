'use client';

import { useState } from 'react';
import { HEADLINES } from '@/lib/headlines';
import { PLACES, type Place, type Verdict } from '@/lib/types';
import type { CheckResponse } from '@/lib/checkPipeline';

export type CheckOk = Extract<CheckResponse, { status: 200 }>['body'];

// ─── icons ───────────────────────────────────────────────────────────────────

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M8 1a7 7 0 100 14A7 7 0 008 1zm3.28 5.78a.75.75 0 00-1.06-1.06L7 7.94 5.78 6.72a.75.75 0 00-1.06 1.06l1.75 1.75a.75.75 0 001.06 0l3.75-3.75z" clipRule="evenodd" />
    </svg>
  );
}

function WarningIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
    </svg>
  );
}

function PinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M8 1a5 5 0 100 10A5 5 0 008 1zm0 3a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5A.75.75 0 018 4zm0 6.5a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
    </svg>
  );
}

// 26 px green circle with an up-right diagonal arrow (Part 1 of options)
function UpRightArrowCircle() {
  return (
    <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-green" aria-hidden="true">
      <svg className="h-3.5 w-3.5 text-white" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 11L11 3M11 3H5M11 3v6" />
      </svg>
    </span>
  );
}

// 26 px green circle with an up arrow (Part 2 of options)
function UpArrowCircle() {
  return (
    <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-green" aria-hidden="true">
      <svg className="h-3.5 w-3.5 text-white" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 11V3M3 7l4-4 4 4" />
      </svg>
    </span>
  );
}

// ─── helpers ─────────────────────────────────────────────────────────────────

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

const fmtDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

function Pill({ type, children }: { type: 'yes' | 'no' | 'unsure'; children: React.ReactNode }) {
  const cls = {
    yes: 'bg-green-tint text-green',
    no: 'bg-red-tint text-red',
    unsure: 'border border-dashed border-ink text-ink bg-white',
  }[type];
  return (
    <span className={`inline-block rounded-full px-3 py-1 type-secondary font-semibold ${cls}`}>
      {children}
    </span>
  );
}

// Split on sentence boundaries, but protect abbreviations like "C.R.S."
function splitSentences(text: string): string[] {
  const parts = text.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean);
  return parts.length > 1 ? parts : [text];
}

// Strip the reporting disclaimer if the AI included it, since the UI shows it as
// a fixed label below the enforcement section.
function stripReportingLabel(text: string): string {
  return text
    .replace(/\s*This is (local )?reporting,?\s*not (the )?law\.?\s*/gi, ' ')
    .replace(/\s*Reporting,?\s*not (the )?law\.?\s*/gi, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function Dropdown({
  id,
  title,
  defaultOpen,
  children,
}: {
  id?: string;
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details id={id} open={defaultOpen} className="group border-t border-divider">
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

// ─── component ───────────────────────────────────────────────────────────────

export default function VerdictCard({ data, ageRangeLabel }: { data: CheckOk; ageRangeLabel: string }) {
  const { specs, result, explanation, law, next_step, fit_note } = data;
  const v = result.verdict as Verdict;
  const isLegal = v === 'legal';

  const speedGap =
    specs.max_speed_mph != null &&
    specs.advertised_speed_mph != null &&
    specs.max_speed_mph > specs.advertised_speed_mph
      ? { adv: specs.advertised_speed_mph, max: specs.max_speed_mph }
      : null;
  const gaps = [...new Set(result.missing_facts.map((m) => plain(m, law.state_name)))];

  const cleanedEnforcement = stripReportingLabel(explanation.enforcement);
  const enforcementSentences = splitSentences(cleanedEnforcement);
  const firstEnforcement = enforcementSentences[0] ?? '';
  const moreEnforcement = enforcementSentences.slice(1).join(' ');

  const [showMoreEnforcement, setShowMoreEnforcement] = useState(false);

  function openSources() {
    const el = document.getElementById('sources-dropdown') as HTMLDetailsElement | null;
    if (el) {
      el.open = true;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  const optionsTitle = isLegal
    ? 'Before you buy'
    : v === 'cannot_determine'
    ? 'What would settle it'
    : 'What are your options?';

  const part1Title = v === 'cannot_determine' ? 'What would settle it' : 'Ride this one legally';

  return (
    <article aria-live="polite">

      {/* ── 1. Blue verdict band — edge to edge ─────────────────────── */}
      <div className="bg-frame text-white">
        <div className="mx-auto max-w-[1200px] px-6 py-10 md:px-12">
          <div className="lg:flex lg:items-end lg:justify-between lg:gap-12">

            {/* Left: context + headline + why */}
            <div className="lg:max-w-[680px]">
              <p className="type-secondary opacity-80">
                {specs.model} for a rider {ageRangeLabel}, in {law.state_name}
              </p>
              {/* Fit-for-a-kid line (check 8): written by code, shown first when the specs are past every e-bike class */}
              {fit_note && (
                <div className="mt-4 rounded-lg bg-gold px-4 py-3 text-ink">
                  <p className="flex items-center gap-2 type-sub font-bold">
                    <WarningIcon className="h-5 w-5 shrink-0" />
                    {fit_note.title}
                  </p>
                  <p className="type-body mt-1">{fit_note.text}</p>
                </div>
              )}
              <h2 className="type-verdict mt-4">{HEADLINES[v]}</h2>
              {explanation.why && (
                <p className="type-body mt-3 opacity-90">{explanation.why}</p>
              )}
            </div>

            {/* Right: speed + badge */}
            <div className="mt-8 lg:mt-0 lg:shrink-0">
              {specs.max_speed_mph != null && (
                <p className="type-speed">It can reach {specs.max_speed_mph} mph.</p>
              )}
              {speedGap && (
                <p className="type-secondary mt-1">Advertised at {speedGap.adv} mph.</p>
              )}
              {(speedGap || specs.max_speed_mph != null) && (
                <p className="type-secondary mt-1 opacity-70">
                  The law goes by what the bike can do, not what the sticker says.
                </p>
              )}

              {/* Verification badge */}
              <div className="mt-4">
                {law.verified ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 type-secondary font-semibold text-ink">
                    <CheckCircleIcon className="h-4 w-4" />
                    Verified by Frameline
                    {law.verified_date && <> · {fmtDate(law.verified_date)}</>}
                  </span>
                ) : (
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <span className="rounded-full border-[1.5px] border-dashed border-white px-3 py-1 type-secondary font-semibold">
                      Not verified yet
                    </span>
                    <button
                      type="button"
                      onClick={openSources}
                      className="type-secondary underline underline-offset-2 opacity-80 hover:opacity-100 transition"
                    >
                      What this means
                    </button>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content below the band ──────────────────────────────────── */}
      <div className="mx-auto max-w-[1200px] px-6 py-8 md:px-12">

        {/* 2. Mismatch alert */}
        {specs.model_mismatch && (
          <div
            role="alert"
            className="mb-8 rounded-[24px] md:rounded-[28px] border border-red bg-red-tint px-5 py-4 text-red"
          >
            <p className="type-sub font-semibold">The photos don&rsquo;t match the listing</p>
            <p className="mt-1 type-body">{specs.model_mismatch}</p>
            <p className="mt-2 type-secondary">
              <strong>How to check:</strong> the frame serial (VIN) is usually stamped on the
              steering head, the metal tube right behind the handlebars, or on the frame near the
              motor. Ask the seller for a clear photo of it, or look in person with a phone
              flashlight.
            </p>
          </div>
        )}

        {/* 3. Options box */}
        <div className="rounded-[24px] md:rounded-[28px] bg-green-tint px-5 py-6">
          <h3 className="type-section text-ink">{optionsTitle}</h3>

          {isLegal ? (
            /* Legal: seller questions */
            <div className="mt-4 flex items-start gap-3">
              <UpRightArrowCircle />
              <div>
                <p className="type-sub font-semibold text-ink">Ask the seller before you buy</p>
                <ol className="mt-2 list-decimal space-y-1 pl-5 type-body text-ink">
                  {explanation.seller_questions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ol>
              </div>
            </div>
          ) : (
            /* Not legal: two parts */
            <div className="lg:flex lg:gap-8 mt-4">
              {/* Part 1 */}
              {next_step && (
                <div className="lg:flex-1">
                  <div className="flex items-start gap-3">
                    <UpRightArrowCircle />
                    <div>
                      <p className="type-sub font-semibold text-ink">{part1Title}</p>
                      <p className="mt-1 type-body text-ink">{next_step.make_it_legal}</p>
                    </div>
                  </div>
                </div>
              )}
              {/* Part 2 */}
              {next_step?.legal_bike && (
                <div className="lg:flex-1 mt-6 lg:mt-0">
                  <div className="flex items-start gap-3">
                    <UpArrowCircle />
                    <div>
                      <p className="type-sub font-semibold text-ink">Or look for a bike made for the street</p>
                      <p className="mt-1 type-body text-ink">{next_step.legal_bike}</p>
                      {next_step.search_words.length > 0 && (
                        <>
                          <p className="mt-3 type-secondary font-semibold text-ink">
                            Words to search for on Marketplace or OfferUp
                          </p>
                          <ul className="mt-2 flex flex-wrap gap-2">
                            {next_step.search_words.map((w) => (
                              <li
                                key={w}
                                className="rounded-full bg-white px-3 py-1 type-secondary font-semibold text-ink"
                              >
                                {w}
                              </li>
                            ))}
                          </ul>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Two-column layout (CSS grid on desktop) ─────────────────── */}
        {/* DOM order: left col → right col → dropdowns.                   */}
        {/* On desktop: right col spans both grid rows (sticky); dropdowns  */}
        {/* land at row 2, col 1 — visually below "Where can they ride".   */}
        {/* On mobile: single column in that DOM order.                     */}
        <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">

          {/* Left column: row 1, col 1 */}
          <div className="min-w-0 space-y-8">

            {/* 4. What is it, legally? */}
            <section>
              <h3 className="type-section text-ink">What is it, legally?</h3>
              {v === 'cannot_determine' && gaps.length > 0 && (
                <p className="mt-2 type-body text-ink">
                  We couldn&rsquo;t make a call. We&rsquo;re missing {gaps.join(', ')}.
                </p>
              )}
              {explanation.what_it_is && (
                <p className="mt-2 type-body text-ink">{explanation.what_it_is}</p>
              )}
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

          {/* Right column: row 1-2, col 2 — sticky on desktop, not phone */}
          <div className="mt-8 lg:mt-0 lg:row-span-2 lg:sticky lg:top-6 lg:self-start space-y-6">

            {/* 6. What's actually happening? */}
            <section>
              <h3 className="type-section text-ink">What&rsquo;s actually happening?</h3>
              <p className="mt-1 flex items-center gap-1 type-secondary text-slate">
                <PinIcon className="h-3.5 w-3.5 shrink-0" />
                In {law.state_name}
              </p>
              {firstEnforcement && (
                <p className="mt-2 type-body text-ink">{firstEnforcement}</p>
              )}
              {moreEnforcement && (
                <div className="mt-2">
                  {showMoreEnforcement ? (
                    <p className="type-body text-ink">{moreEnforcement}</p>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setShowMoreEnforcement((s) => !s)}
                    className="mt-1 type-secondary text-frame font-semibold underline underline-offset-2"
                  >
                    {showMoreEnforcement ? 'Show less' : 'More about this'}
                  </button>
                </div>
              )}
              <p className="mt-2 type-secondary text-slate">From police and news reports, not the law.</p>
            </section>

            {/* 7. Risk box */}
            <div className="rounded-[24px] md:rounded-[28px] bg-red-tint px-5 py-5">
              <h3 className="flex items-center gap-2 type-section text-red">
                <WarningIcon className="h-5 w-5 shrink-0" />
                What you&rsquo;re risking
              </h3>
              {(() => {
                const bullets = splitSentences(explanation.risks);
                return bullets.length > 1 ? (
                  <ul className="mt-3 space-y-1 list-disc pl-5 type-body text-ink">
                    {bullets.map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                ) : (
                  <p className="mt-3 type-body text-ink">{explanation.risks}</p>
                );
              })()}
              <p className="mt-3 type-secondary text-slate">From police and news reports, not the law.</p>
            </div>

          </div>

          {/* Dropdowns: row 2, col 1 on desktop; flows after right col on mobile */}
          <div className="mt-8 lg:mt-0">
            {specs.mod_signs.length > 0 && (
              <Dropdown title="Signs of modification">
                <p className="type-secondary text-slate mb-2">
                  Signs, not proof. Many changes can&rsquo;t be seen in photos.
                </p>
                <ul className="space-y-3">
                  {specs.mod_signs.map((m) => (
                    <li key={m.evidence} className="rounded-[10px] border border-divider px-4 py-3">
                      <p className="font-semibold text-ink">
                        {m.affects_speed_or_power && (
                          <span className="mr-2 rounded-full bg-red-tint px-2 py-0.5 type-secondary font-semibold text-red">
                            Can raise speed
                          </span>
                        )}
                        {m.evidence}
                      </p>
                      <p className="mt-1 text-slate">
                        <strong className="text-ink">What it usually does: </strong>
                        {m.effect}
                      </p>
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

            <Dropdown title="What Frameline read about this bike">
              <p className="type-body text-ink">
                {specs.motor_watts != null
                  ? `${specs.motor_watts.toLocaleString()}W nominal`
                  : 'Nominal watts: not found'}
                {specs.peak_watts != null && ` (${specs.peak_watts.toLocaleString()}W peak)`}
                {' · '}Top speed{' '}
                {specs.max_speed_mph != null ? `${specs.max_speed_mph} mph` : 'not found'}
                {' · '}Pedals:{' '}
                {specs.has_pedals == null ? 'not found' : specs.has_pedals ? 'yes' : 'no'}
                {' · '}Throttle:{' '}
                {specs.has_throttle == null ? 'not found' : specs.has_throttle ? 'yes' : 'no'}
                {specs.off_road_only === true && ' · Sold for off-road use only'}
                {' · '}Read from{' '}
                {
                  {
                    page: 'the listing',
                    catalog: 'our spec catalog',
                    both: 'the listing, checked against our spec catalog',
                    screenshot: 'your screenshots',
                  }[specs.source]
                }
              </p>
              {specs.missing.length > 0 && (
                <p className="mt-1 type-secondary text-slate">
                  Not found: {specs.missing.map((m) => plain(m, law.state_name)).join(', ')}.
                </p>
              )}
              {specs.mismatches.map((m) => (
                <p key={m} className="mt-1 type-secondary text-red">{m}</p>
              ))}
            </Dropdown>

            <Dropdown id="sources-dropdown" title="Where this comes from">
              {law.sources.length > 0 ? (
                <ul className="space-y-1">
                  {law.sources.map((s) => (
                    <li key={s.url}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-frame underline underline-offset-2"
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="type-secondary text-slate">No sources available.</p>
              )}
              {law.law_as_of && (
                <p className="mt-2 type-secondary text-slate">
                  Law as of {fmtDate(law.law_as_of)}.
                </p>
              )}
              {!law.verified && (
                <div className="mt-3 rounded-[10px] border border-dashed border-ink px-4 py-3 type-secondary text-ink">
                  {law.checked_draft ? (
                    <p>
                      <strong>Not verified yet</strong> means this state&rsquo;s law was drawn
                      directly from {law.state_name}&rsquo;s statutes and legislature pages, but
                      an independent check hasn&rsquo;t confirmed every fact yet. The answer is
                      Frameline&rsquo;s best read of the law, not a finished legal review.
                    </p>
                  ) : (
                    <p>
                      <strong>Not verified yet</strong> means this state&rsquo;s law was drafted
                      with AI help and hasn&rsquo;t been checked by hand against the official
                      statutes. Use it as a starting point and check with your state&rsquo;s DMV
                      before you rely on it.
                    </p>
                  )}
                </div>
              )}
            </Dropdown>
          </div>

        </div>

        {/* Footer: full-width below both columns */}
        <div className="mt-8 border-t border-divider pt-4 space-y-1">
          {law.verified ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 type-secondary font-semibold text-ink">
              <CheckCircleIcon className="h-4 w-4" />
              Verified by Frameline
              {law.verified_date && <> · {fmtDate(law.verified_date)}</>}
            </span>
          ) : law.checked_draft ? (
            <span className="inline-block rounded-full border border-dashed border-ink px-3 py-1 type-secondary font-semibold text-ink">
              Not verified yet: drawn from {law.state_name}&rsquo;s laws, final check still to come
            </span>
          ) : (
            <span className="inline-block rounded-full border border-dashed border-ink px-3 py-1 type-secondary font-semibold text-ink">
              Not verified yet: drafted with AI help, not yet checked by hand
            </span>
          )}
          <p className="type-secondary text-ink">
            Frameline tells you what the law says and what this vehicle can actually do. What
            you do with that is your call. We&rsquo;re here to make sure it&rsquo;s an informed one.
          </p>
          <p className="type-secondary text-slate">
            Assumes your kid has no motorcycle license or permit.
          </p>
          <p className="type-secondary text-slate">
            General information, not legal advice. City and county rules can be stricter than
            state law.
          </p>
          {data.fallback && (
            <p className="type-secondary text-slate italic">
              Explanation shown in plain template form.
            </p>
          )}
        </div>

      </div>
    </article>
  );
}
