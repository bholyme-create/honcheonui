import { describe, it, expect } from "vitest";
import { calculateSaju } from "../saju";
import { calculateZiwei } from "../ziwei";
import { calculateAstro } from "../astro";
import { calculate } from "../calculate";

describe("사주팔자 엔진", () => {
  it("1990-08-15 02시 여자 - 8자 검증", () => {
    const result = calculateSaju(1990, 8, 15, 2, 0, "F");
    expect(result.pillars.year.ganZhi).toBe("庚午");
    expect(result.pillars.month.ganZhi).toBe("甲申");
    expect(result.pillars.day.ganZhi).toBe("壬子");
    expect(result.pillars.hour.ganZhi).toBe("辛丑");
    expect(result.ilgan).toBe("壬");
    expect(result.ilganOheng).toBe("水");
  });

  it("십신이 올바르게 계산됨", () => {
    const result = calculateSaju(1990, 8, 15, 2, 0, "F");
    expect(result.pillars.year.shiShenGan).toBe("偏印");
    expect(result.pillars.month.shiShenGan).toBe("食神");
    expect(result.pillars.day.shiShenGan).toBe("日主");
    expect(result.pillars.hour.shiShenGan).toBe("正印");
  });

  it("오행 분포가 올바름", () => {
    const result = calculateSaju(1990, 8, 15, 2, 0, "F");
    expect(result.oheng.金).toBe(3);
    expect(result.oheng.水).toBe(2);
    expect(result.oheng.木).toBe(1);
  });

  it("대운이 생성됨", () => {
    const result = calculateSaju(1990, 8, 15, 2, 0, "F");
    expect(result.daeun.length).toBeGreaterThan(0);
    expect(result.daeun[0].ganZhi).toBe("癸未");
    expect(result.daeun[0].startAge).toBe(3);
  });

  it("1985-03-22 14시 남자 - 8자 검증", () => {
    const result = calculateSaju(1985, 3, 22, 14, 0, "M");
    expect(result.pillars.year.ganZhi).toBe("乙丑");
    expect(result.pillars.day.ganZhi).toBe("庚申");
    expect(result.ilgan).toBe("庚");
    expect(result.ilganOheng).toBe("金");
  });
});

describe("자미두수 엔진", () => {
  it("1990-08-15 02시 여자 - 명반 생성", () => {
    const result = calculateZiwei(1990, 8, 15, 2, "F");
    expect(result.palaces).toHaveLength(12);
    expect(result.fiveElementClass).toBe("목삼국");
    expect(result.soulPalace).toBe("명궁");
  });

  it("14주성이 모두 배치됨", () => {
    const result = calculateZiwei(1990, 8, 15, 2, "F");
    const allMajorStars = result.palaces.flatMap((p) => p.majorStars);
    expect(allMajorStars.length).toBe(14);
  });

  it("궁 이름이 한국어로 출력됨", () => {
    const result = calculateZiwei(1990, 8, 15, 2, "F");
    const names = result.palaces.map((p) => p.name);
    expect(names).toContain("명궁");
    expect(names).toContain("재백궁");
    expect(names).toContain("관록궁");
  });

  it("1985-03-22 14시 남자 - 명반 생성", () => {
    const result = calculateZiwei(1985, 3, 22, 14, "M");
    expect(result.palaces).toHaveLength(12);
    const soulPalace = result.palaces.find((p) => p.key === "soulPalace");
    expect(soulPalace).toBeDefined();
    expect(soulPalace!.majorStars.length).toBeGreaterThan(0);
  });
});

describe("점성술 엔진", () => {
  it("1990-08-15 02시 서울 - 행성 위치", () => {
    const result = calculateAstro(1990, 8, 15, 2, 0);
    expect(result.planets).toHaveLength(10);
    const sun = result.planets.find((p) => p.id === "sun")!;
    expect(sun.sign).toBe("leo");
    expect(sun.degree).toBeGreaterThan(20);
    expect(sun.degree).toBeLessThan(23);
  });

  it("ASC와 MC가 계산됨", () => {
    const result = calculateAstro(1990, 8, 15, 2, 0);
    expect(result.ascendant.sign).toBeDefined();
    expect(result.midheaven.sign).toBeDefined();
    expect(result.houses).toHaveLength(12);
  });

  it("어스펙트가 감지됨", () => {
    const result = calculateAstro(1990, 8, 15, 2, 0);
    expect(result.aspects.length).toBeGreaterThan(0);
    const sunMarsSquare = result.aspects.find(
      (a) => a.from === "sun" && a.to === "mars" && a.type === "square"
    );
    expect(sunMarsSquare).toBeDefined();
  });

  it("1985-03-22 14시 서울 - 양자리 태양", () => {
    const result = calculateAstro(1985, 3, 22, 14, 0);
    const sun = result.planets.find((p) => p.id === "sun")!;
    expect(sun.sign).toBe("aries");
  });
});

describe("통합 calculate 함수", () => {
  it("3시스템 결과를 모두 반환", () => {
    const result = calculate({
      year: 1990, month: 8, day: 15, hour: 2, minute: 0,
      gender: "F", calendarType: "solar",
    });
    expect(result.saju).toBeDefined();
    expect(result.ziwei).toBeDefined();
    expect(result.astro).toBeDefined();
    expect(result.calculatedAt).toBeDefined();
    expect(result.saju.pillars.year.ganZhi).toBe("庚午");
    expect(result.ziwei.palaces).toHaveLength(12);
    expect(result.astro.planets).toHaveLength(10);
  });
});
