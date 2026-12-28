// Scroll er filmens tidslinje. Både teksten og WebGL læser den herfra, så de altid følges ad.

export const clamp = (value: number, low = 0, high = 1) => Math.min(Math.max(value, low), high);
export const ramp = (value: number, from: number, to: number) => {
  const x = clamp((value - from) / (to - from));
  return x * x * (3 - 2 * x);
};

/** Hvor langt en fastholdt scene er nået, fra 0 til 1. */
export const pinned = (box: DOMRect, screen: number) => clamp(-box.top / Math.max(box.height - screen, 1));

/** Hvor meget en sektion fylder lige nu. Bruges til at lade lyset glide fra kapitel til kapitel. */
export const presence = (box: DOMRect, screen: number) => ramp(Math.min(screen - box.top, box.bottom), screen * 0.1, screen * 0.9);

/** Processens fem trin. Heltal er et trin i ro, og sidste del af hvert trin er overgangen til det næste. */
export const BEATS = 5;
export function beat(progress: number) {
  const t = progress * BEATS;
  const step = Math.min(Math.floor(t), BEATS - 1);
  return { t, step, morph: step === BEATS - 1 ? 0 : ramp(t - step, 0.6, 1), active: Math.min(Math.floor(t + 0.22), BEATS - 1) };
}

/** «Forbindelser» toner frem oven på processens sidste billede. Teksten og hjernen læser samme tal. */
export const arrive = (box: DOMRect, screen: number) => ramp(-box.top, screen * 0.06, screen * 0.3);
