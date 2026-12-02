/**
 * Quiet-search guard shared by the unit test (`tests/components/home.test.tsx`) and the build-output test
 * (`tests/seo/build-output.test.ts`). The portfolio must never announce a job search. This list names the
 * phrases that do. It is deliberately narrow: approved copy may say "hiring" (a hiring and onboarding process,
 * owner decision 2026-12-02), so bare "hiring", "open to" or "looking for" are NOT guarded.
 */
export const JOB_SEARCH_PHRASES: readonly string[] = [
  "open to work",
  "open to roles",
  "open to new roles",
  "open to opportunities",
  "looking for a role",
  "looking for work",
  "looking for my next",
  "available for hire",
  "available for work",
  "hire me",
  "#opentowork",
];

/**
 * Returns the job-search phrases found in `text`, case-insensitively, in list order (empty when clean).
 * Pure; matches plain substrings, so callers pass visible text (strip scripts first for HTML).
 */
export function findJobSearchPhrases(text: string): string[] {
  const lower = text.toLowerCase();
  return JOB_SEARCH_PHRASES.filter((phrase) => lower.includes(phrase));
}
