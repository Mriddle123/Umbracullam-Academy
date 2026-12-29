import type { Slide, Step } from '../types';
/** All playback state comes from one number: seconds since the start of the deck. */
export const starts = (slides: Slide[]) => { let t = 0; return slides.map((s) => { const v = t; t += s.duration; return v; }); };
export const total = (slides: Slide[]) => slides.reduce((n, s) => n + s.duration, 0);
/** Each slide shows its title first, then one step per equal share of its duration. */
export const stepAt = (s: Slide, t: number) => (s.animate ? Math.min(s.steps.length, Math.floor((t / s.duration) * (s.steps.length + 1) + 1e-6)) : s.steps.length);
export const timeOf = (s: Slide, step: number) => (step * s.duration) / (s.steps.length + 1);
export function locate(slides: Slide[], t: number): { index: number; local: number } {
  const st = starts(slides); let i = slides.length - 1;
  while (i > 0 && st[i] > t + 1e-6) i--;
  return { index: i, local: Math.min(slides[i].duration - 0.001, Math.max(0, t - st[i])) };
}
/** The last value set for a step property, at or before the current step. */
export function latest<K extends keyof Step>(steps: Step[], n: number, key: K): Step[K] | undefined {
  for (let i = n - 1; i >= 0; i--) if (steps[i]?.[key] !== undefined) return steps[i][key];
  return undefined;
}
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
