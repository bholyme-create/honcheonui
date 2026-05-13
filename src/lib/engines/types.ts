import type { SajuResult } from "./saju";
import type { ZiweiResult } from "./ziwei";
import type { AstroResult } from "./astro";

export interface BirthInput {
  name?: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  gender: "M" | "F";
  calendarType: "solar" | "lunar";
  isLeapMonth?: boolean;
  birthPlace?: string;
  lat?: number;
  lon?: number;
}

export interface ChartResult {
  input: BirthInput;
  saju: SajuResult;
  ziwei: ZiweiResult;
  astro: AstroResult;
  calculatedAt: string;
}
