"use client";

import { useState } from "react";
import type { ZiweiResult } from "@/lib/engines/ziwei";

let ziweiStarsData: Record<string, { id: string; name: string; teaser: string; full: string; keywords: string[] }> = {};
let ziweiPalacesData: Record<string, { id: string; name: string; teaser: string; full: string; keywords: string[] }> = {};

try {
  ziweiStarsData = require("../../../content/interpretations/ziwei/stars.json");
} catch { /* data not yet generated */ }
try {
  ziweiPalacesData = require("../../../content/interpretations/ziwei/palaces.json");
} catch { /* data not yet generated */ }

const BRIGHTNESS_LABELS: Record<string, { label: string; color: string }> = {
  miao: { label: "廟", color: "text-yellow-400" },
  wang: { label: "旺", color: "text-orange-400" },
  de: { label: "得", color: "text-green-400" },
  li: { label: "利", color: "text-blue-400" },
  ping: { label: "平", color: "text-neutral-400" },
  bu: { label: "不", color: "text-neutral-600" },
  xian: { label: "陷", color: "text-red-400" },
};

function StarInterpTooltip({ starName }: { starName: string }) {
  const [show, setShow] = useState(false);
  const interp = ziweiStarsData[starName];
  if (!interp) return null;

  return (
    <>
      <button
        onClick={(e) => { e.stopPropagation(); setShow(!show); }}
        className="text-[10px] sm:text-xs text-purple-400/50 hover:text-purple-400 active:text-purple-300 ml-0.5 p-1"
      >
        ?
      </button>
      {show && (
        <div className="mt-2 p-2.5 sm:p-3 bg-purple-950/30 border border-purple-900/20 rounded-lg animate-fade-in">
          <p className="text-[11px] sm:text-xs text-purple-300 italic">&ldquo;{interp.teaser}&rdquo;</p>
          <p className="text-[11px] sm:text-xs text-neutral-400 mt-1 leading-relaxed">{interp.full}</p>
          <div className="flex flex-wrap gap-1 mt-2">
            {interp.keywords.map((kw) => (
              <span key={kw} className="text-[10px] sm:text-xs px-1.5 py-0.5 rounded bg-purple-900/20 text-purple-400/60">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export default function ZiweiView({ data }: { data: ZiweiResult }) {
  const [expandedPalace, setExpandedPalace] = useState<string | null>(null);
  const soulStarInterp = ziweiStarsData[data.soulStar];
  const bodyStarInterp = data.bodyStar ? ziweiStarsData[data.bodyStar] : null;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 기본 정보 */}
      <div className="animate-fade-in-up">
        <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4 text-red-400/80">
          자미두수 명반 <span className="text-neutral-500 font-normal text-xs sm:text-sm">紫微斗數</span>
        </h3>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[
            { label: "명궁", value: data.soulPalace, highlight: true },
            { label: "신궁", value: data.bodyPalace || "-", highlight: false },
            { label: "오행국", value: data.fiveElementClass, highlight: false },
          ].map((item, i) => (
            <div
              key={item.label}
              className="bg-black/40 border border-red-900/20 rounded-xl p-2.5 sm:p-3 text-center animate-scale-in"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="text-[10px] sm:text-xs text-neutral-500">{item.label}</div>
              <div className={`font-bold mt-1 text-sm sm:text-base ${item.highlight ? "text-purple-300" : ""}`}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 명주성 / 신주성 해석 */}
      <div className="space-y-2.5 sm:space-y-3">
        <div className="bg-black/40 border border-purple-900/20 rounded-xl p-3 sm:p-4 animate-fade-in-up delay-200">
          <div className="flex items-center gap-2.5 sm:gap-3 mb-2">
            <span className="text-xl sm:text-2xl animate-float">⭐</span>
            <div>
              <div className="text-[10px] sm:text-xs text-neutral-500">명주성 — 운명의 핵심 별</div>
              <div className="font-bold text-base sm:text-lg text-purple-300">{data.soulStar}</div>
            </div>
          </div>
          {soulStarInterp && (
            <div className="space-y-1">
              <p className="text-xs sm:text-sm text-neutral-400 italic">&ldquo;{soulStarInterp.teaser}&rdquo;</p>
              <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">{soulStarInterp.full}</p>
              <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-1">
                {soulStarInterp.keywords.map((kw) => (
                  <span key={kw} className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full bg-purple-900/20 text-purple-400/60">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {data.bodyStar && (
          <div className="bg-black/40 border border-blue-900/20 rounded-xl p-3 sm:p-4 animate-fade-in-up delay-300">
            <div className="flex items-center gap-2.5 sm:gap-3 mb-2">
              <span className="text-xl sm:text-2xl">🌙</span>
              <div>
                <div className="text-[10px] sm:text-xs text-neutral-500">신주성 — 내면의 본질</div>
                <div className="font-bold text-base sm:text-lg">{data.bodyStar}</div>
              </div>
            </div>
            {bodyStarInterp && (
              <div className="space-y-1">
                <p className="text-xs sm:text-sm text-neutral-400 italic">&ldquo;{bodyStarInterp.teaser}&rdquo;</p>
                <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">{bodyStarInterp.full}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 12궁 배치 */}
      <div className="animate-fade-in-up delay-400">
        <h3 className="text-xs sm:text-sm font-medium text-neutral-400 mb-2 sm:mb-3">
          12궁 배치 <span className="text-neutral-600">— 각 궁의 별 배치</span>
        </h3>
        <div className="space-y-1.5 sm:space-y-2">
          {data.palaces.map((palace, idx) => {
            const palaceInterp = ziweiPalacesData[palace.name];
            const isExpanded = expandedPalace === palace.key;

            return (
              <div
                key={palace.key}
                className={`bg-black/40 border rounded-xl p-3 sm:p-4 transition-all animate-fade-in-up ${
                  palace.key === "soulPalace"
                    ? "border-purple-500/30"
                    : "border-red-900/15"
                }`}
                style={{ animationDelay: `${idx * 40}ms` }}
              >
                <div
                  className="flex items-center justify-between mb-1.5 sm:mb-2 cursor-pointer active:opacity-70"
                  onClick={() => setExpandedPalace(isExpanded ? null : palace.key)}
                >
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <span className="font-bold text-sm sm:text-base">{palace.name}</span>
                    {palace.isBodyPalace && (
                      <span className="text-[10px] sm:text-xs bg-blue-500/20 text-blue-400 px-1.5 sm:px-2 py-0.5 rounded-full">
                        신궁
                      </span>
                    )}
                    {palace.key === "soulPalace" && (
                      <span className="text-[10px] sm:text-xs bg-purple-500/20 text-purple-400 px-1.5 sm:px-2 py-0.5 rounded-full">
                        명궁
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span className="text-[10px] sm:text-xs text-neutral-500">
                      {palace.heavenlyStem}{palace.earthlyBranch}
                    </span>
                    <span className="text-[10px] sm:text-xs text-neutral-600 transition-transform" style={{ transform: isExpanded ? 'rotate(180deg)' : 'none' }}>
                      ▼
                    </span>
                  </div>
                </div>

                {/* 주성 */}
                {palace.majorStars.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-1">
                    {palace.majorStars.map((star, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-0.5 sm:gap-1 bg-purple-500/15 text-purple-300 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg text-xs sm:text-sm"
                      >
                        {star.name}
                        {star.brightness && (
                          <span className={`text-[10px] sm:text-xs ${BRIGHTNESS_LABELS[star.brightness]?.color || "text-neutral-400"}`}>
                            {BRIGHTNESS_LABELS[star.brightness]?.label || star.brightness}
                          </span>
                        )}
                        {star.mutagen && (
                          <span className="text-[10px] sm:text-xs bg-yellow-500/20 text-yellow-400 px-0.5 sm:px-1 rounded">
                            {star.mutagen}
                          </span>
                        )}
                        <StarInterpTooltip starName={star.name} />
                      </span>
                    ))}
                  </div>
                )}

                {/* 부성 */}
                {palace.minorStars.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {palace.minorStars.map((star, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-0.5 text-[10px] sm:text-xs text-neutral-400 bg-neutral-800/50 px-1 sm:px-1.5 py-0.5 rounded"
                      >
                        {star.name}
                        {star.mutagen && (
                          <span className="text-yellow-400">{star.mutagen}</span>
                        )}
                      </span>
                    ))}
                  </div>
                )}

                {palace.majorStars.length === 0 && palace.minorStars.length === 0 && (
                  <span className="text-[10px] sm:text-xs text-neutral-600">주성 없음</span>
                )}

                {/* 궁 해석 (펼침) */}
                {isExpanded && palaceInterp && (
                  <div className="mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-red-900/10 animate-fade-in">
                    <p className="text-[11px] sm:text-xs text-neutral-400 italic">&ldquo;{palaceInterp.teaser}&rdquo;</p>
                    <p className="text-[11px] sm:text-xs text-neutral-500 mt-1 leading-relaxed">{palaceInterp.full}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
