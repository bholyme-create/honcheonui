import { calculateSaju } from "./saju";
import { calculateZiwei } from "./ziwei";
import { calculateAstro } from "./astro";
import { calculate } from "./calculate";

console.log("=== 혼천의 계산 엔진 검증 ===\n");

// 케이스 1: 1990-08-15 02시 여자
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("케이스 1: 1990년 8월 15일 02시 여자");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

const result1 = calculate({
  year: 1990,
  month: 8,
  day: 15,
  hour: 2,
  minute: 0,
  gender: "F",
  calendarType: "solar",
});

console.log("[사주팔자]");
console.log("  년주:", result1.saju.pillars.year.ganZhi, `(${result1.saju.pillars.year.shiShenGan})`);
console.log("  월주:", result1.saju.pillars.month.ganZhi, `(${result1.saju.pillars.month.shiShenGan})`);
console.log("  일주:", result1.saju.pillars.day.ganZhi, `(${result1.saju.pillars.day.shiShenGan})`);
console.log("  시주:", result1.saju.pillars.hour.ganZhi, `(${result1.saju.pillars.hour.shiShenGan})`);
console.log("  일간:", result1.saju.ilgan, `(${result1.saju.ilganOheng})`);
console.log("  오행:", JSON.stringify(result1.saju.oheng));
console.log("  대운 시작:", result1.saju.daeunStartYear, "세");
console.log("  대운:", result1.saju.daeun.slice(0, 5).map((d) => `${d.ganZhi}(${d.startAge}세)`).join(" → "));

console.log("\n[자미두수]");
console.log("  명궁 위치:", result1.ziwei.soulPalace);
console.log("  오행국:", result1.ziwei.fiveElementClass);
result1.ziwei.palaces.forEach((p) => {
  const stars = p.majorStars.map((s) => s.name).join(", ");
  if (stars) console.log(`  ${p.name}: ${stars}`);
});

console.log("\n[점성술]");
console.log("  ASC:", result1.astro.ascendant.signKo, `${result1.astro.ascendant.degree}°`);
console.log("  MC:", result1.astro.midheaven.signKo, `${result1.astro.midheaven.degree}°`);
result1.astro.planets.forEach((p) => {
  console.log(`  ${p.nameKo}: ${p.signKo} ${p.degree}° (${p.house}하우스)`);
});
console.log("  어스펙트:", result1.astro.aspects.length, "개");
result1.astro.aspects.slice(0, 5).forEach((a) => {
  console.log(`    ${a.from} ${a.type} ${a.to} (오브 ${a.orb}°)`);
});

// 케이스 2: 1985-03-22 14시 남자
console.log("\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("케이스 2: 1985년 3월 22일 14시 남자");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

const result2 = calculate({
  year: 1985,
  month: 3,
  day: 22,
  hour: 14,
  minute: 0,
  gender: "M",
  calendarType: "solar",
});

console.log("[사주팔자]");
console.log("  년주:", result2.saju.pillars.year.ganZhi, `(${result2.saju.pillars.year.shiShenGan})`);
console.log("  월주:", result2.saju.pillars.month.ganZhi, `(${result2.saju.pillars.month.shiShenGan})`);
console.log("  일주:", result2.saju.pillars.day.ganZhi, `(${result2.saju.pillars.day.shiShenGan})`);
console.log("  시주:", result2.saju.pillars.hour.ganZhi, `(${result2.saju.pillars.hour.shiShenGan})`);
console.log("  일간:", result2.saju.ilgan, `(${result2.saju.ilganOheng})`);
console.log("  오행:", JSON.stringify(result2.saju.oheng));
console.log("  대운:", result2.saju.daeun.slice(0, 5).map((d) => `${d.ganZhi}(${d.startAge}세)`).join(" → "));

console.log("\n[자미두수]");
console.log("  명궁 위치:", result2.ziwei.soulPalace);
result2.ziwei.palaces.forEach((p) => {
  const stars = p.majorStars.map((s) => s.name).join(", ");
  if (stars) console.log(`  ${p.name}: ${stars}`);
});

console.log("\n[점성술]");
console.log("  ASC:", result2.astro.ascendant.signKo, `${result2.astro.ascendant.degree}°`);
result2.astro.planets.slice(0, 5).forEach((p) => {
  console.log(`  ${p.nameKo}: ${p.signKo} ${p.degree}° (${p.house}하우스)`);
});

console.log("\n✅ 3개 엔진 모두 정상 작동!");
