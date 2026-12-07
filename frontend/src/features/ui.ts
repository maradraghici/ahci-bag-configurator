import type { Stage } from '../data/types';

/** Small blue label above a heading ("Step 2 of 4 · 3D studio"). */
export const eyebrow = 'text-[13px] font-semibold text-[#8FB8F5]';
/** Leather-coloured section label inside glass panels. */
export const sectionLabel = 'text-[13px] font-semibold text-[#E8B48C]';

export type NavigateFn = (target: Stage) => void;

export interface SpecChecks {
  laptopFit: boolean;
  weatherProof: boolean;
  returnTerms: boolean;
}

export const NO_CHECKS: SpecChecks = { laptopFit: false, weatherProof: false, returnTerms: false };
