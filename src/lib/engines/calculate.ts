import { calculateSaju } from "./saju";
import { calculateZiwei } from "./ziwei";
import { calculateAstro } from "./astro";
import type { BirthInput, ChartResult } from "./types";

export function calculate(input: BirthInput): ChartResult {
  const { year, month, day, hour, minute, gender, calendarType } = input;
  const lat = input.lat ?? 37.5665;
  const lon = input.lon ?? 126.978;

  const saju = calculateSaju(year, month, day, hour, minute, gender);
  const ziwei = calculateZiwei(year, month, day, hour, gender, calendarType === "lunar");
  const astro = calculateAstro(year, month, day, hour, minute, lat, lon);

  return {
    input,
    saju,
    ziwei,
    astro,
    calculatedAt: new Date().toISOString(),
  };
}
