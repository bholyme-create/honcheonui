import * as Astronomy from "astronomy-engine";

export interface PlanetPosition {
  id: string;
  nameKo: string;
  sign: string;
  signKo: string;
  degree: number;
  longitude: number;
  house: number;
}

export interface Aspect {
  from: string;
  to: string;
  type: string;
  angle: number;
  orb: number;
}

export interface AstroResult {
  planets: PlanetPosition[];
  ascendant: { sign: string; signKo: string; degree: number };
  midheaven: { sign: string; signKo: string; degree: number };
  houses: number[];
  aspects: Aspect[];
}

const SIGNS = [
  { id: "aries", ko: "양자리" },
  { id: "taurus", ko: "황소자리" },
  { id: "gemini", ko: "쌍둥이자리" },
  { id: "cancer", ko: "게자리" },
  { id: "leo", ko: "사자자리" },
  { id: "virgo", ko: "처녀자리" },
  { id: "libra", ko: "천칭자리" },
  { id: "scorpio", ko: "전갈자리" },
  { id: "sagittarius", ko: "사수자리" },
  { id: "capricorn", ko: "염소자리" },
  { id: "aquarius", ko: "물병자리" },
  { id: "pisces", ko: "물고기자리" },
];

const PLANET_NAMES: Record<string, string> = {
  Sun: "태양",
  Moon: "달",
  Mercury: "수성",
  Venus: "금성",
  Mars: "화성",
  Jupiter: "목성",
  Saturn: "토성",
  Uranus: "천왕성",
  Neptune: "해왕성",
  Pluto: "명왕성",
};

const ASPECT_TYPES: { name: string; angle: number; orb: number }[] = [
  { name: "conjunction", angle: 0, orb: 8 },
  { name: "sextile", angle: 60, orb: 6 },
  { name: "square", angle: 90, orb: 7 },
  { name: "trine", angle: 120, orb: 8 },
  { name: "opposition", angle: 180, orb: 8 },
];

function getSign(longitude: number) {
  const index = Math.floor(longitude / 30) % 12;
  return SIGNS[index];
}

function getDegreeInSign(longitude: number) {
  return longitude % 30;
}

function getPlanetLongitude(body: string, date: Date, observer: any): number {
  if (body === "Moon") {
    const ecl = Astronomy.EclipticGeoMoon(date);
    return ecl.lon < 0 ? ecl.lon + 360 : ecl.lon;
  }
  const equ = Astronomy.Equator(body as Astronomy.Body, date, observer, true, true);
  const ecl = Astronomy.Ecliptic(equ.vec);
  return ecl.elon;
}

function calculateASC(date: Date, lat: number, lon: number): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  const GMST = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T;
  const LST = ((GMST + lon) % 360 + 360) % 360;
  const lstRad = (LST * Math.PI) / 180;
  const latRad = (lat * Math.PI) / 180;
  const obliquity = 23.4393 - 0.013 * T;
  const oblRad = (obliquity * Math.PI) / 180;
  const ascRad = Math.atan2(
    Math.cos(lstRad),
    -(Math.sin(oblRad) * Math.tan(latRad) + Math.cos(oblRad) * Math.sin(lstRad))
  );
  let ascDeg = (ascRad * 180) / Math.PI;
  ascDeg = ((ascDeg % 360) + 360) % 360;
  return ascDeg;
}

function calculateMC(date: Date, lon: number): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  const GMST = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T;
  const LST = ((GMST + lon) % 360 + 360) % 360;
  const obliquity = 23.4393 - 0.013 * T;
  const oblRad = (obliquity * Math.PI) / 180;
  const lstRad = (LST * Math.PI) / 180;
  const mcRad = Math.atan2(Math.sin(lstRad), Math.cos(lstRad) * Math.cos(oblRad));
  let mcDeg = (mcRad * 180) / Math.PI;
  mcDeg = ((mcDeg % 360) + 360) % 360;
  return mcDeg;
}

function calculateEqualHouses(ascDeg: number): number[] {
  const houses: number[] = [];
  for (let i = 0; i < 12; i++) {
    houses.push((ascDeg + i * 30) % 360);
  }
  return houses;
}

function findHouse(longitude: number, houseCusps: number[]): number {
  for (let i = 0; i < 12; i++) {
    const start = houseCusps[i];
    const end = houseCusps[(i + 1) % 12];
    if (start < end) {
      if (longitude >= start && longitude < end) return i + 1;
    } else {
      if (longitude >= start || longitude < end) return i + 1;
    }
  }
  return 1;
}

function findAspects(planets: PlanetPosition[]): Aspect[] {
  const aspects: Aspect[] = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      let diff = Math.abs(planets[i].longitude - planets[j].longitude);
      if (diff > 180) diff = 360 - diff;
      for (const aspectType of ASPECT_TYPES) {
        const orb = Math.abs(diff - aspectType.angle);
        if (orb <= aspectType.orb) {
          aspects.push({
            from: planets[i].id,
            to: planets[j].id,
            type: aspectType.name,
            angle: aspectType.angle,
            orb: Math.round(orb * 100) / 100,
          });
          break;
        }
      }
    }
  }
  return aspects;
}

export function calculateAstro(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  lat: number = 37.5665,
  lon: number = 126.978
): AstroResult {
  const utcDate = new Date(Date.UTC(year, month - 1, day, hour - 9, minute));
  const observer = new Astronomy.Observer(lat, lon, 0);

  const bodies = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];

  const ascDeg = calculateASC(utcDate, lat, lon);
  const mcDeg = calculateMC(utcDate, lon);
  const houseCusps = calculateEqualHouses(ascDeg);

  const planets: PlanetPosition[] = bodies.map((body) => {
    const longitude = getPlanetLongitude(body, utcDate, observer);
    const sign = getSign(longitude);
    return {
      id: body.toLowerCase(),
      nameKo: PLANET_NAMES[body],
      sign: sign.id,
      signKo: sign.ko,
      degree: Math.round(getDegreeInSign(longitude) * 100) / 100,
      longitude: Math.round(longitude * 100) / 100,
      house: findHouse(longitude, houseCusps),
    };
  });

  const ascSign = getSign(ascDeg);
  const mcSign = getSign(mcDeg);

  return {
    planets,
    ascendant: {
      sign: ascSign.id,
      signKo: ascSign.ko,
      degree: Math.round(getDegreeInSign(ascDeg) * 100) / 100,
    },
    midheaven: {
      sign: mcSign.id,
      signKo: mcSign.ko,
      degree: Math.round(getDegreeInSign(mcDeg) * 100) / 100,
    },
    houses: houseCusps.map((h) => Math.round(h * 100) / 100),
    aspects: findAspects(planets),
  };
}
