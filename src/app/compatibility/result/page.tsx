"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ChartResult } from "@/lib/engines/types";
import { generateCompatibility, type CompatibilitySummary, type CompatibilitySection } from "@/lib/compatibility-analysis";
import JagaeDeco from "@/components/JagaeDeco";

function ScoreRing({ score, size = 120 }: { score: number; size?: number }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 75 ? "#ef4444" : score >= 55 ? "#f59e0b" : "#6b7280";

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1a1a1a" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          className="transition-all duration-1000 ease-out" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-white">{score}</span>
        <span className="text-[10px] text-neutral-500">/ 100</span>
      </div>
    </div>
  );
}

function SectionCard({ section, index }: { section: CompatibilitySection; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const barColor = section.score >= 75 ? "bg-red-500" : section.score >= 55 ? "bg-amber-500" : "bg-neutral-500";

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
        <div className="flex-1">
          <span className="text-sm font-bold text-white/90">{section.title}</span>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1.5 bg-neutral-800 rounded-full overflow-hidden">
              <div className={`h-full ${barColor} rounded-full transition-all duration-700`}
                style={{ width: `${section.score}%` }} />
            </div>
            <span className="text-xs font-bold text-neutral-400">{section.score}%</span>
          </div>
        </div>
        <span className="text-[10px] text-neutral-600 transition-transform"
          style={{ transform: expanded ? "rotate(180deg)" : "none" }}>▼</span>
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
            return <p key={i} className="text-xs text-neutral-300 leading-relaxed">{p}</p>;
          })}
        </div>
      )}
    </div>
  );
}

export default function CompatibilityResultPage() {
  const router = useRouter();
  const [data, setData] = useState<{ person1: ChartResult; person2: ChartResult } | null>(null);
  const [result, setResult] = useState<CompatibilitySummary | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("compatibilityData");
    if (!stored) {
      router.push("/compatibility");
      return;
    }
    const parsed = JSON.parse(stored);
    setData(parsed);
    const analysis = generateCompatibility(parsed.person1, parsed.person2);
    setResult(analysis);
  }, [router]);

  if (!data || !result) {
    return (
      <main className="flex-1 flex items-center justify-center min-h-dvh">
        <span className="animate-spin text-3xl text-red-400/60">✦</span>
      </main>
    );
  }

  const name1 = data.person1.input.name || "첫 번째";
  const name2 = data.person2.input.name || "두 번째";

  return (
    <main className="relative flex-1 flex flex-col items-center px-4 py-6 min-h-dvh overflow-hidden">
      <div className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat opacity-10"
        style={{ backgroundImage: "url('/result-bg.png')" }} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/90 via-black/80 to-black/90" />
      <JagaeDeco />

      <div className="relative w-full space-y-5">
        {/* 헤더 */}
        <div className="text-center space-y-1 animate-fade-in-down">
          <h1 className="text-xl font-bold">
            <span className="text-red-400/80">{name1}</span>
            <span className="text-neutral-500 mx-1">×</span>
            <span className="text-red-400/80">{name2}</span>
          </h1>
          <p className="text-neutral-500 text-xs">운명의 결박</p>
        </div>

        {/* 궁합 요약 카드 */}
        <div className="bg-gradient-to-br from-neutral-950 via-red-950/20 to-neutral-950 border border-red-900/30 rounded-2xl p-5 space-y-4 animate-fade-in-up">
          <div className="text-center space-y-1">
            <p className="text-[10px] text-neutral-500 tracking-widest">혼천의 渾天儀</p>
            <h3 className="text-lg font-bold text-white/90">{result.title}</h3>
          </div>

          <div className="flex justify-center">
            <ScoreRing score={result.overallScore} />
          </div>

          <p className="text-xs text-center text-neutral-300 leading-relaxed px-2">
            &ldquo;{result.headline}&rdquo;
          </p>

          <div className="flex flex-wrap justify-center gap-1.5">
            {result.tags.map((tag) => (
              <span key={tag} className="text-[11px] bg-black/60 border border-red-900/15 rounded-full px-2.5 py-1 text-neutral-300">
                {tag}
              </span>
            ))}
          </div>

          {/* 두 사람 정보 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-black/40 border border-red-900/10 rounded-xl p-2.5 text-center space-y-1">
              <div className="text-[10px] text-neutral-500">🌙 {name1}</div>
              <div className="text-[11px] text-neutral-300">{data.person1.input.year}년 {data.person1.input.month}월 {data.person1.input.day}일</div>
              <div className="text-[10px] text-red-400/70">{data.person1.saju.ilgan}({data.person1.saju.ilganOheng})</div>
            </div>
            <div className="bg-black/40 border border-red-900/10 rounded-xl p-2.5 text-center space-y-1">
              <div className="text-[10px] text-neutral-500">⭐ {name2}</div>
              <div className="text-[11px] text-neutral-300">{data.person2.input.year}년 {data.person2.input.month}월 {data.person2.input.day}일</div>
              <div className="text-[10px] text-red-400/70">{data.person2.saju.ilgan}({data.person2.saju.ilganOheng})</div>
            </div>
          </div>

          <p className="text-[9px] text-neutral-600 text-center tracking-wider">
            혼천의 — 사주 · 자미두수 · 점성술 궁합 심판
          </p>
        </div>

        {/* 공유 버튼 */}
        <button
          onClick={() => {
            const p1 = data.person1;
            const p2 = data.person2;
            const topSections = result.sections.slice(0, 3).map(s => `${s.icon} ${s.title}: ${s.score}점`).join("\n");
            const shareText = `💀 혼천의 — ${name1} × ${name2} 궁합 심판\n\n` +
              `🏷️ "${result.title}"\n` +
              `📊 종합 점수: ${result.overallScore}점 / 100점\n\n` +
              `"${result.headline}"\n\n` +
              `👤 ${name1}: ${p1.input.year}년 ${p1.input.month}월 ${p1.input.day}일 · ${p1.saju.ilgan}(${p1.saju.ilganOheng})\n` +
              `👤 ${name2}: ${p2.input.year}년 ${p2.input.month}월 ${p2.input.day}일 · ${p2.saju.ilgan}(${p2.saju.ilganOheng})\n\n` +
              `${topSections}\n\n` +
              `사주 · 자미두수 · 점성술 3체계 교차 궁합!\n나도 궁합 확인하기 👇`;
            const url = `${window.location.origin}/compatibility`;
            const fullText = `${shareText}\n\n${url}`;
            if (navigator.share) {
              navigator.share({ title: `${name1} × ${name2} 궁합 심판`, text: fullText }).catch(() => {});
            } else {
              navigator.clipboard.writeText(fullText).then(() => {
                alert("클립보드에 복사되었습니다! 카카오톡에 붙여넣기 하세요 💫");
              }).catch(() => {});
            }
          }}
          className="w-full py-3.5 bg-[#FEE500] text-[#191919] rounded-2xl text-sm font-bold active:scale-[0.97] transition-all flex items-center justify-center gap-2 shadow-lg"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path fillRule="evenodd" clipRule="evenodd" d="M9 0.6C4.029 0.6 0 3.726 0 7.548C0 9.886 1.558 11.952 3.931 13.167L2.933 16.74C2.845 17.058 3.213 17.31 3.49 17.127L7.873 14.263C8.242 14.303 8.618 14.324 9 14.324C13.971 14.324 18 11.198 18 7.376C18 3.554 13.971 0.6 9 0.6Z" fill="#191919"/>
          </svg>
          카카오톡으로 공유하기
        </button>

        {/* 상세 분석 */}
        <div className="pt-2 space-y-3">
          <h4 className="text-xs font-medium text-neutral-500 text-center">
            ── 상세 운명 심판 ──
          </h4>
          {result.sections.map((section, i) => (
            <SectionCard key={i} section={section} index={i} />
          ))}
        </div>

        {/* 하단 네비게이션 */}
        <div className="text-center space-y-2 pb-4 animate-fade-in delay-300">
          <button
            onClick={() => router.push("/compatibility")}
            className="text-xs text-neutral-600 hover:text-red-400/80 transition-colors py-2 px-4"
          >
            다른 궁합 보기
          </button>
          <br />
          <button
            onClick={() => router.push("/")}
            className="text-xs text-neutral-600 hover:text-red-400/80 transition-colors py-2 px-4"
          >
            ← 메인으로
          </button>
        </div>
      </div>
    </main>
  );
}
