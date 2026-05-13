"use client";

import { useState } from "react";
import type { AstroResult } from "@/lib/engines/astro";

let planetsSignsData: Record<string, Record<string, { teaser: string; full: string }>> = {};
let ascendantData: Record<string, { name: string; teaser: string; full: string }> = {};

try {
  planetsSignsData = require("../../../content/interpretations/astro/planets-signs.json");
} catch { /* data not yet generated */ }
try {
  ascendantData = require("../../../content/interpretations/astro/ascendant.json");
} catch { /* data not yet generated */ }

const ASPECT_SYMBOLS: Record<string, string> = {
  conjunction: "☌",
  sextile: "⚹",
  square: "□",
  trine: "△",
  opposition: "☍",
};

const ASPECT_COLORS: Record<string, string> = {
  conjunction: "text-yellow-400",
  sextile: "text-blue-400",
  square: "text-red-400",
  trine: "text-green-400",
  opposition: "text-red-500",
};

const ASPECT_LABELS: Record<string, string> = {
  conjunction: "합",
  sextile: "육합",
  square: "스퀘어",
  trine: "트라인",
  opposition: "충",
};

const PLANET_SYMBOLS: Record<string, string> = {
  sun: "☉", moon: "☽", mercury: "☿", venus: "♀", mars: "♂",
  jupiter: "♃", saturn: "♄", uranus: "♅", neptune: "♆", pluto: "♇",
};

function InterpToggle({ teaser, full }: { teaser: string; full: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="mt-2">
      <p className="text-[11px] sm:text-xs text-neutral-400 italic">&ldquo;{teaser}&rdquo;</p>
      {expanded && (
        <p className="text-[11px] sm:text-xs text-neutral-500 leading-relaxed mt-1 animate-fade-in">{full}</p>
      )}
      <button
        onClick={() => setExpanded(!expanded)}
        className="text-[11px] sm:text-xs text-red-400/60 hover:text-red-400 active:text-red-300 mt-0.5 py-1"
      >
        {expanded ? "접기" : "더보기"}
      </button>
    </div>
  );
}

export default function AstroView({ data }: { data: AstroResult }) {
  const sunPlanet = data.planets.find((p) => p.id === "sun");
  const moonPlanet = data.planets.find((p) => p.id === "moon");
  const ascInterp = ascendantData[data.ascendant.sign];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Big Three */}
      <div className="animate-fade-in-up">
        <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4 text-red-400/80">
          빅 쓰리 <span className="text-neutral-500 font-normal text-xs sm:text-sm">Big Three</span>
        </h3>
        <div className="space-y-2.5 sm:space-y-3">
          {/* Sun */}
          <div className="bg-black/40 border border-yellow-900/20 rounded-xl p-3 sm:p-4 animate-scale-in">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="text-2xl sm:text-3xl animate-breathe">☉</span>
              <div className="flex-1">
                <div className="text-[10px] sm:text-xs text-neutral-500">태양 — 핵심 자아</div>
                <div className="font-bold text-base sm:text-lg">{sunPlanet?.signKo}</div>
              </div>
              <span className="text-xs sm:text-sm text-neutral-500">{sunPlanet?.degree}°</span>
            </div>
            {sunPlanet && planetsSignsData.sun?.[sunPlanet.sign] && (
              <InterpToggle
                teaser={planetsSignsData.sun[sunPlanet.sign].teaser}
                full={planetsSignsData.sun[sunPlanet.sign].full}
              />
            )}
          </div>

          {/* Moon */}
          <div className="bg-black/40 border border-blue-900/20 rounded-xl p-3 sm:p-4 animate-scale-in delay-100">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="text-2xl sm:text-3xl animate-breathe" style={{ animationDelay: '1s' }}>☽</span>
              <div className="flex-1">
                <div className="text-[10px] sm:text-xs text-neutral-500">달 — 내면의 감정</div>
                <div className="font-bold text-base sm:text-lg">{moonPlanet?.signKo}</div>
              </div>
              <span className="text-xs sm:text-sm text-neutral-500">{moonPlanet?.degree}°</span>
            </div>
            {moonPlanet && planetsSignsData.moon?.[moonPlanet.sign] && (
              <InterpToggle
                teaser={planetsSignsData.moon[moonPlanet.sign].teaser}
                full={planetsSignsData.moon[moonPlanet.sign].full}
              />
            )}
          </div>

          {/* ASC */}
          <div className="bg-black/40 border border-purple-900/20 rounded-xl p-3 sm:p-4 animate-scale-in delay-200">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="text-2xl sm:text-3xl text-purple-400 animate-float">↑</span>
              <div className="flex-1">
                <div className="text-[10px] sm:text-xs text-neutral-500">어센던트 — 외면의 가면</div>
                <div className="font-bold text-base sm:text-lg">{data.ascendant.signKo}</div>
              </div>
              <span className="text-xs sm:text-sm text-neutral-500">{data.ascendant.degree}°</span>
            </div>
            {ascInterp && (
              <InterpToggle teaser={ascInterp.teaser} full={ascInterp.full} />
            )}
          </div>
        </div>
      </div>

      {/* MC */}
      <div className="bg-black/40 border border-red-900/20 rounded-xl p-3 sm:p-4 animate-fade-in-up delay-300">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="text-xl sm:text-2xl text-red-400/60 font-bold">MC</span>
          <div className="flex-1">
            <div className="text-[10px] sm:text-xs text-neutral-500">미드헤븐 — 사회적 자아와 커리어</div>
            <div className="font-bold text-sm sm:text-base">{data.midheaven.signKo} {data.midheaven.degree}°</div>
          </div>
        </div>
      </div>

      {/* 행성 배치 */}
      <div className="animate-fade-in-up delay-400">
        <h3 className="text-xs sm:text-sm font-medium text-neutral-400 mb-2 sm:mb-3">행성 배치</h3>
        <div className="space-y-1.5 sm:space-y-2">
          {data.planets.filter(p => p.id !== "sun" && p.id !== "moon").map((planet, idx) => {
            const interp = planetsSignsData[planet.id]?.[planet.sign];
            return (
              <div
                key={planet.id}
                className="bg-black/40 border border-red-900/15 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 animate-slide-in-left"
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <span className="text-lg sm:text-xl w-6 sm:w-7 text-center">
                    {PLANET_SYMBOLS[planet.id]}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                      <span className="font-medium text-sm sm:text-base">{planet.nameKo}</span>
                      <span className="text-xs sm:text-sm text-neutral-400">
                        {planet.signKo} {planet.degree}°
                      </span>
                    </div>
                  </div>
                  <div className="text-xs sm:text-sm text-neutral-500 shrink-0">
                    {planet.house}H
                  </div>
                </div>
                {interp && (
                  <InterpToggle teaser={interp.teaser} full={interp.full} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 어스펙트 */}
      <div className="animate-fade-in-up delay-500">
        <h3 className="text-xs sm:text-sm font-medium text-neutral-400 mb-2 sm:mb-3">
          주요 어스펙트 <span className="text-neutral-600">({data.aspects.length}개)</span>
        </h3>
        <div className="space-y-1">
          {data.aspects.map((aspect, i) => {
            const fromPlanet = data.planets.find((p) => p.id === aspect.from);
            const toPlanet = data.planets.find((p) => p.id === aspect.to);
            return (
              <div
                key={i}
                className="flex items-center gap-1.5 sm:gap-2 bg-black/40 border border-red-900/10 rounded-lg px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm"
              >
                <span>{PLANET_SYMBOLS[aspect.from]}</span>
                <span className="text-neutral-400 hidden sm:inline">{fromPlanet?.nameKo}</span>
                <span className={`text-base sm:text-lg ${ASPECT_COLORS[aspect.type]}`}>
                  {ASPECT_SYMBOLS[aspect.type]}
                </span>
                <span className="text-neutral-400 hidden sm:inline">{toPlanet?.nameKo}</span>
                <span>{PLANET_SYMBOLS[aspect.to]}</span>
                <span className="ml-auto text-[10px] sm:text-xs text-neutral-600">
                  {ASPECT_LABELS[aspect.type]} {aspect.orb}°
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 하우스 */}
      <div className="animate-fade-in-up delay-600">
        <h3 className="text-xs sm:text-sm font-medium text-neutral-400 mb-2 sm:mb-3">하우스 경계</h3>
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {data.houses.map((cusp, i) => (
            <div
              key={i}
              className="bg-black/40 border border-red-900/10 rounded-lg p-1.5 sm:p-2 text-center animate-scale-in"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <div className="text-neutral-500 text-[10px] sm:text-xs">{i + 1}H</div>
              <div className="font-medium text-xs sm:text-sm">{cusp}°</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
