"use client";

import { useState } from "react";
import type { SajuResult } from "@/lib/engines/saju";
import ilganData from "../../../content/interpretations/saju/ilgan.json";
import sipsinData from "../../../content/interpretations/saju/sipsin.json";

const OHENG_COLORS: Record<string, string> = {
  木: "text-green-400",
  火: "text-red-400",
  土: "text-yellow-400",
  金: "text-gray-300",
  水: "text-blue-400",
};

const OHENG_BG: Record<string, string> = {
  木: "bg-green-500/10 border-green-500/20",
  火: "bg-red-500/10 border-red-500/20",
  土: "bg-yellow-500/10 border-yellow-500/20",
  金: "bg-gray-400/10 border-gray-400/20",
  水: "bg-blue-500/10 border-blue-500/20",
};

const PILLAR_LABELS = ["년주", "월주", "일주", "시주"] as const;

const DISHI_KO: Record<string, string> = {
  "长生": "장생", "沐浴": "목욕", "冠带": "관대", "临官": "임관", "帝旺": "제왕",
  "衰": "쇠", "病": "병", "死": "사", "墓": "묘", "绝": "절", "胎": "태", "养": "양",
};

const SHISHEN_KO: Record<string, string> = {
  "比肩": "비견", "劫财": "겁재", "食神": "식신", "伤官": "상관", "偏财": "편재",
  "正财": "정재", "七杀": "칠살", "正官": "정관", "偏印": "편인", "正印": "정인",
  "日主": "일주",
};

const ilgan = ilganData as Record<string, { name: string; element: string; yinYang: string; teaser: string; full: string; keywords: string[] }>;
const sipsin = sipsinData as Record<string, { id: string; name: string; teaser: string; full: string; keywords: string[] }>;

const SIPSIN_SIMPLIFIED_TO_TRADITIONAL: Record<string, string> = {
  "比肩": "比肩", "劫财": "劫財", "食神": "食神", "伤官": "傷官",
  "偏财": "偏財", "正财": "正財", "七杀": "偏官", "正官": "正官",
  "偏印": "偏印", "正印": "正印", "日主": "日主",
};

function InterpCard({ title, teaser, full, keywords, accentColor = "red", delay = 0 }: {
  title: string;
  teaser: string;
  full: string;
  keywords?: string[];
  accentColor?: string;
  delay?: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const colors: Record<string, string> = {
    red: "border-red-900/30 bg-red-950/20",
    green: "border-green-900/30 bg-green-950/20",
    blue: "border-blue-900/30 bg-blue-950/20",
    yellow: "border-yellow-900/30 bg-yellow-950/20",
    purple: "border-purple-900/30 bg-purple-950/20",
  };
  return (
    <div
      className={`rounded-xl border p-3 sm:p-4 animate-fade-in-up ${colors[accentColor] || colors.red}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="text-xs sm:text-sm font-bold text-white/90">{title}</h4>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1 italic truncate">&ldquo;{teaser}&rdquo;</p>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-[11px] sm:text-xs text-red-400/70 hover:text-red-400 active:text-red-300 shrink-0 mt-1 py-1 px-2"
        >
          {expanded ? "접기" : "자세히"}
        </button>
      </div>
      {expanded && (
        <div className="mt-3 space-y-2 animate-fade-in">
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">{full}</p>
          {keywords && keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {keywords.map((kw) => (
                <span key={kw} className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-white/5 text-neutral-500">
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SajuView({ data }: { data: SajuResult }) {
  const pillars = [data.pillars.year, data.pillars.month, data.pillars.day, data.pillars.hour];
  const totalOheng = Object.values(data.oheng).reduce((a, b) => a + b, 0);
  const ilganInterp = ilgan[data.ilgan];

  const dominantElement = (Object.entries(data.oheng) as [string, number][])
    .sort((a, b) => b[1] - a[1])[0][0];
  const weakestElement = (Object.entries(data.oheng) as [string, number][])
    .sort((a, b) => a[1] - b[1])[0][0];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 사주 8자 */}
      <div className="animate-fade-in-up">
        <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4 text-red-400/80">
          사주 팔자 <span className="text-neutral-500 font-normal text-xs sm:text-sm">四柱八字</span>
        </h3>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {pillars.map((p, i) => (
            <div key={i} className="text-center space-y-1.5 sm:space-y-2 animate-scale-in" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="text-[10px] sm:text-xs text-neutral-500">{PILLAR_LABELS[i]}</div>
              <div className="bg-black/40 border border-red-900/20 rounded-xl p-2 sm:p-3 space-y-0.5 sm:space-y-1">
                <div className={`text-xl sm:text-2xl font-bold ${OHENG_COLORS[p.wuXing[0]] || ""}`}>
                  {p.gan}
                </div>
                <div className={`text-xl sm:text-2xl font-bold ${OHENG_COLORS[p.wuXing[1]] || ""}`}>
                  {p.zhi}
                </div>
              </div>
              <div className="text-[10px] sm:text-xs text-neutral-400">{SHISHEN_KO[p.shiShenGan] || p.shiShenGan}</div>
              <div className="text-[10px] sm:text-xs text-neutral-600 truncate">{p.naYin}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 일간 해석 */}
      <div className={`rounded-xl border p-3 sm:p-4 animate-fade-in-up delay-200 ${OHENG_BG[data.ilganOheng] || "bg-black/40 border-red-900/20"}`}>
        <div className="flex items-center gap-2 sm:gap-3 mb-3">
          <span className={`text-3xl sm:text-4xl font-bold ${OHENG_COLORS[data.ilganOheng]}`}>
            {data.ilgan}
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-xs sm:text-sm text-neutral-400">일간 — 나의 본질</div>
            <div className="font-bold text-white text-sm sm:text-base">
              {ilganInterp?.name || data.ilgan}
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="text-[10px] sm:text-xs text-neutral-500">명궁</span>
            <div className="text-base sm:text-lg font-medium">{data.mingGong}</div>
          </div>
        </div>
        {ilganInterp && (
          <div className="space-y-2">
            <p className="text-xs sm:text-sm text-neutral-300 italic">&ldquo;{ilganInterp.teaser}&rdquo;</p>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">{ilganInterp.full}</p>
            <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-1">
              {ilganInterp.keywords.map((kw) => (
                <span key={kw} className={`text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full ${OHENG_BG[data.ilganOheng] || "bg-white/5"} text-neutral-400`}>
                  {kw}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 십신 해석 */}
      <div className="animate-fade-in-up delay-300">
        <h3 className="text-xs sm:text-sm font-medium text-neutral-400 mb-2 sm:mb-3">
          십신 해석 <span className="text-neutral-600">— 사주 속 관계의 역학</span>
        </h3>
        <div className="space-y-2">
          {(() => {
            const seen = new Set<string>();
            const sipsinList: { name: string; position: string }[] = [];
            pillars.forEach((p, i) => {
              if (p.shiShenGan && !seen.has(p.shiShenGan)) {
                seen.add(p.shiShenGan);
                sipsinList.push({ name: p.shiShenGan, position: `${PILLAR_LABELS[i]} 천간` });
              }
            });
            return sipsinList.map(({ name, position }, idx) => {
              const tradKey = SIPSIN_SIMPLIFIED_TO_TRADITIONAL[name] || name;
              const interp = sipsin[tradKey] || sipsin[name];
              if (!interp) return null;
              return (
                <InterpCard
                  key={name}
                  title={`${interp.name} — ${position}`}
                  teaser={interp.teaser}
                  full={interp.full}
                  keywords={interp.keywords}
                  delay={idx * 100}
                />
              );
            });
          })()}
        </div>
      </div>

      {/* 오행 분포 */}
      <div className="animate-fade-in-up delay-400">
        <h3 className="text-xs sm:text-sm font-medium text-neutral-400 mb-2 sm:mb-3">오행 분포</h3>
        <div className="space-y-2">
          {(["木", "火", "土", "金", "水"] as const).map((element, i) => (
            <div key={element} className="flex items-center gap-2 sm:gap-3 animate-slide-in-left" style={{ animationDelay: `${i * 80}ms` }}>
              <span className={`w-5 sm:w-6 text-center font-bold text-sm sm:text-base ${OHENG_COLORS[element]}`}>
                {element}
              </span>
              <div className="flex-1 bg-black/40 rounded-full h-5 sm:h-6 overflow-hidden border border-red-900/10">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    element === "木" ? "bg-green-500/40" :
                    element === "火" ? "bg-red-500/40" :
                    element === "土" ? "bg-yellow-500/40" :
                    element === "金" ? "bg-gray-400/40" :
                    "bg-blue-500/40"
                  }`}
                  style={{ width: `${(data.oheng[element] / totalOheng) * 100}%` }}
                />
              </div>
              <span className="text-xs sm:text-sm text-neutral-400 w-4 text-right">
                {data.oheng[element]}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 p-2.5 sm:p-3 bg-black/30 border border-red-900/15 rounded-lg">
          <p className="text-xs sm:text-sm text-neutral-400">
            <span className={`font-bold ${OHENG_COLORS[dominantElement]}`}>{dominantElement}</span>이(가) 가장 강하고{" "}
            <span className={`font-bold ${OHENG_COLORS[weakestElement]}`}>{weakestElement}</span>이(가) 가장 약합니다.
            {data.oheng[dominantElement as keyof typeof data.oheng] >= 4 && " 특정 오행에 편중되어 있어 균형 조절이 필요할 수 있습니다."}
            {totalOheng === 8 && Object.values(data.oheng).every(v => v >= 1) && " 모든 오행이 고루 분포되어 균형 잡힌 사주입니다."}
          </p>
        </div>
      </div>

      {/* 대운 */}
      <div className="animate-fade-in-up delay-500">
        <h3 className="text-xs sm:text-sm font-medium text-neutral-400 mb-2 sm:mb-3">
          대운 흐름 <span className="text-neutral-600">— 10년 주기의 운명 변화</span>
        </h3>
        <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {data.daeun.map((d, i) => (
            <div
              key={i}
              className="flex-shrink-0 bg-black/40 border border-red-900/20 rounded-lg px-2.5 sm:px-3 py-2 text-center min-w-[56px] sm:min-w-[64px] animate-scale-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="text-base sm:text-lg font-bold">{d.ganZhi}</div>
              <div className="text-[10px] sm:text-xs text-neutral-500">
                {d.startAge}~{d.endAge}세
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 십이운성 */}
      <div className="animate-fade-in-up delay-600">
        <h3 className="text-xs sm:text-sm font-medium text-neutral-400 mb-2 sm:mb-3">
          십이운성 <span className="text-neutral-600">— 지지 속 기운의 상태</span>
        </h3>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {pillars.map((p, i) => (
            <div key={i} className="bg-black/40 border border-red-900/20 rounded-lg p-2 text-center animate-scale-in" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="text-[10px] sm:text-xs text-neutral-500">{PILLAR_LABELS[i]}</div>
              <div className="font-medium mt-1 text-sm sm:text-base">{DISHI_KO[p.diShi] || p.diShi}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
