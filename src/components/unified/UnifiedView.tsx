"use client";

import { useState } from "react";
import type { ChartResult } from "@/lib/engines/types";
import {
  generateUnifiedAnalysis,
  generatePersonalitySummary,
  type UnifiedSection,
  type PersonalitySummary,
} from "@/lib/unified-analysis";

function ShareCard({ summary, name, birthInfo }: { summary: PersonalitySummary; name: string; birthInfo: string }) {
  const displayName = name || "당신";
  return (
    <div
      id="share-card"
      className="bg-gradient-to-br from-neutral-950 via-red-950/20 to-neutral-950 border border-red-900/30 rounded-2xl p-5 space-y-4"
    >
      {/* 타이틀 */}
      <div className="text-center space-y-1">
        <p className="text-[10px] text-neutral-500 tracking-widest">혼천의 渾天儀</p>
        <h3 className="text-lg font-bold">
          <span className="text-red-400/90">{displayName}</span>
          <span className="text-white/90">님의 운명의 초상</span>
        </h3>
        <p className="text-[11px] text-neutral-500">{birthInfo}</p>
      </div>

      {/* 타입 배지 */}
      <div className="text-center">
        <div className="inline-block bg-red-900/40 border border-red-700/30 rounded-full px-4 py-1.5">
          <span className="text-sm font-bold text-white/90">{summary.type}</span>
        </div>
      </div>

      {/* 한줄 요약 */}
      <p className="text-xs text-center text-neutral-300 leading-relaxed px-2">
        &ldquo;{summary.headline}&rdquo;
      </p>

      {/* 특성 태그 */}
      <div className="flex flex-wrap justify-center gap-1.5">
        {summary.traits.map((trait) => (
          <span key={trait} className="text-[11px] bg-black/60 border border-red-900/15 rounded-full px-2.5 py-1 text-neutral-300">
            {trait}
          </span>
        ))}
      </div>

      {/* 핵심 요약 그리드 */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-black/40 border border-red-900/10 rounded-xl p-2.5 space-y-1">
          <div className="text-[10px] text-neutral-500">🖤 연애의 저주</div>
          <div className="text-[11px] text-neutral-300 leading-relaxed">{summary.loveStyle}</div>
        </div>
        <div className="bg-black/40 border border-red-900/10 rounded-xl p-2.5 space-y-1">
          <div className="text-[10px] text-neutral-500">💀 재물의 업보</div>
          <div className="text-[11px] text-neutral-300 leading-relaxed">{summary.moneyStyle}</div>
        </div>
        <div className="bg-black/40 border border-red-900/10 rounded-xl p-2.5 space-y-1">
          <div className="text-[10px] text-neutral-500">🩸 수호의 색</div>
          <div className="text-[11px] text-neutral-300">{summary.luckyColor}</div>
        </div>
        <div className="bg-black/40 border border-red-900/10 rounded-xl p-2.5 space-y-1">
          <div className="text-[10px] text-neutral-500">🧭 수호의 방위</div>
          <div className="text-[11px] text-neutral-300">{summary.luckyDirection}</div>
        </div>
      </div>

      {/* 2026년 */}
      <div className="bg-black/40 border border-red-900/10 rounded-xl p-3 text-center space-y-1">
        <div className="text-[10px] text-neutral-500">🔮 2026년 — 예언</div>
        <div className="text-xs text-white/90 font-medium">{summary.year2026}</div>
      </div>

      {/* 워터마크 */}
      <p className="text-[9px] text-neutral-600 text-center tracking-wider">
        혼천의 — 사주 · 자미두수 · 점성술 통합 분석
      </p>
    </div>
  );
}

function Section({ section, index }: { section: UnifiedSection; index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="border border-red-900/20 rounded-xl overflow-hidden animate-fade-in-up"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2.5 px-4 py-3 bg-black/40 text-left active:bg-black/60 transition-colors"
      >
        <span className="text-lg">{section.icon}</span>
        <span className="flex-1 text-sm font-bold text-white/90">{section.title}</span>
        <span
          className="text-[10px] text-neutral-600 transition-transform"
          style={{ transform: expanded ? "rotate(180deg)" : "none" }}
        >
          ▼
        </span>
      </button>
      {expanded && (
        <div className="px-4 py-3 space-y-3 animate-fade-in">
          {section.paragraphs.map((p, i) => {
            if (p.startsWith("【") && p.includes("】")) {
              const bracketEnd = p.indexOf("】");
              const label = p.slice(1, bracketEnd);
              const rest = p.slice(bracketEnd + 1).trim();
              return (
                <div key={i} className="space-y-1">
                  <div className="text-[11px] font-bold text-red-400/70">{label}</div>
                  <p className="text-xs text-neutral-300 leading-relaxed">{rest}</p>
                </div>
              );
            }
            return (
              <p key={i} className="text-xs text-neutral-300 leading-relaxed">{p}</p>
            );
          })}
        </div>
      )}
    </div>
  );
}

function shareOrCopy(title: string, text: string, url: string) {
  const fullText = `${text}\n\n${url}`;
  if (navigator.share) {
    navigator.share({ title, text: fullText }).catch(() => {});
  } else {
    navigator.clipboard.writeText(fullText).then(() => {
      alert("클립보드에 복사되었습니다! 카카오톡에 붙여넣기 하세요 💫");
    }).catch(() => {});
  }
}

export default function UnifiedView({ chartResult }: { chartResult: ChartResult }) {
  const [sections, setSections] = useState<UnifiedSection[] | null>(null);
  const [summary, setSummary] = useState<PersonalitySummary | null>(null);
  const [started, setStarted] = useState(false);

  const handleAnalyze = () => {
    setStarted(true);
    setTimeout(() => {
      const result = generateUnifiedAnalysis(chartResult);
      const personalitySummary = generatePersonalitySummary(chartResult);
      setSections(result);
      setSummary(personalitySummary);
    }, 800);
  };

  const { input } = chartResult;
  const birthInfo = `${input.year}년 ${input.month}월 ${input.day}일 ${input.hour}시 ${input.gender === "M" ? "남" : "여"}성`;

  if (!started) {
    return (
      <div className="space-y-4 animate-fade-in-up">
        <div className="text-center space-y-3 py-6">
          <div className="text-4xl animate-breathe">🔮</div>
          <h3 className="text-lg font-bold text-white/90">
            통합 운명 심층 분석
          </h3>
          <p className="text-xs text-neutral-400 leading-relaxed max-w-[280px] mx-auto">
            사주팔자 · 자미두수 · 서양 점성술<br />
            세 체계를 교차 검증하여<br />
            당신만의 운명을 깊이 있게 풀어드립니다
          </p>
          <div className="grid grid-cols-3 gap-1.5 max-w-[260px] mx-auto pt-2">
            {["애정·연애", "재물·자산", "직업·성취", "학업·명예", "건강·신체", "대인·귀인", "운의 흐름", "개운 전략", "교차 검증"].map((label) => (
              <div key={label} className="text-[10px] text-neutral-500 bg-black/40 border border-red-900/10 rounded-lg py-1.5 px-1">
                {label}
              </div>
            ))}
          </div>
        </div>
        <button
          onClick={handleAnalyze}
          className="w-full py-4 bg-gradient-to-r from-red-900/80 via-red-800/80 to-red-900/80 text-white border border-red-700/50 rounded-2xl text-base font-bold hover:from-red-800 hover:to-red-800 active:scale-[0.97] transition-all shadow-lg shadow-red-900/30 animate-pulse-glow"
        >
          <span className="flex items-center justify-center gap-2">
            <span className="text-lg">✦</span>
            통합 운명 분석 시작
            <span className="text-lg">✦</span>
          </span>
        </button>
        <p className="text-[10px] text-neutral-600 text-center">
          세 가지 운명학을 교차 분석합니다
        </p>
      </div>
    );
  }

  if (!sections || !summary) {
    return (
      <div className="flex flex-col items-center justify-center py-16 space-y-4 animate-fade-in">
        <div className="relative">
          <span className="text-4xl animate-spin-slow">🔮</span>
          <span className="absolute -top-1 -right-1 text-sm animate-float">✦</span>
          <span className="absolute -bottom-1 -left-1 text-sm animate-float" style={{ animationDelay: "1s" }}>✦</span>
        </div>
        <p className="text-sm font-medium text-white/80 animate-breathe">
          운명의 실타래를 풀고 있습니다...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 공유용 요약 카드 */}
      <ShareCard
        summary={summary}
        name={chartResult.input.name || ""}
        birthInfo={birthInfo}
      />

      {/* 카카오톡 공유 버튼 */}
      {/* 공유 버튼 */}
      <button
        onClick={() => {
          const name = chartResult.input.name || "나";
          const { input } = chartResult;
          const birth = `${input.year}년 ${input.month}월 ${input.day}일생`;
          shareOrCopy(
            `${name}님의 운명의 초상 🔮`,
            `🔮 혼천의 — ${name}님의 운명의 초상\n\n` +
            `📅 ${birth}\n` +
            `🏷️ ${summary.type}\n\n` +
            `"${summary.headline}"\n\n` +
            `💘 연애: ${summary.loveStyle}\n` +
            `💰 재물: ${summary.moneyStyle}\n` +
            `🎨 수호색: ${summary.luckyColor}\n` +
            `🧭 수호방위: ${summary.luckyDirection}\n\n` +
            `🔮 2026년 예언: ${summary.year2026}\n\n` +
            `사주팔자 · 자미두수 · 점성술 3가지를 동시에 분석!\n나도 운명 확인하기 👇`,
            window.location.origin
          );
        }}
        className="w-full py-3.5 bg-[#FEE500] text-[#191919] rounded-2xl text-sm font-bold active:scale-[0.97] transition-all flex items-center justify-center gap-2 shadow-lg"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path fillRule="evenodd" clipRule="evenodd" d="M9 0.6C4.029 0.6 0 3.726 0 7.548C0 9.886 1.558 11.952 3.931 13.167L2.933 16.74C2.845 17.058 3.213 17.31 3.49 17.127L7.873 14.263C8.242 14.303 8.618 14.324 9 14.324C13.971 14.324 18 11.198 18 7.376C18 3.554 13.971 0.6 9 0.6Z" fill="#191919"/>
        </svg>
        카카오톡으로 공유하기
      </button>

      {/* 상세 분석 섹션들 */}
      <div className="pt-2 space-y-3">
        <h4 className="text-xs font-medium text-neutral-500 text-center">
          ── 상세 교차 분석 ──
        </h4>
        {sections.map((section, i) => (
          <Section key={i} section={section} index={i} />
        ))}
      </div>
    </div>
  );
}
