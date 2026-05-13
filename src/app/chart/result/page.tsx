"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ChartResult } from "@/lib/engines/types";
import SajuView from "@/components/saju/SajuView";
import ZiweiView from "@/components/ziwei/ZiweiView";
import AstroView from "@/components/astro/AstroView";
import UnifiedView from "@/components/unified/UnifiedView";
import JagaeDeco from "@/components/JagaeDeco";

type Tab = "saju" | "ziwei" | "astro";

const TABS: { id: Tab; label: string; sub: string }[] = [
  { id: "saju", label: "사주팔자", sub: "四柱八字" },
  { id: "ziwei", label: "자미두수", sub: "紫微斗數" },
  { id: "astro", label: "점성술", sub: "Natal Chart" },
];

export default function ChartResultPage() {
  const router = useRouter();
  const [result, setResult] = useState<ChartResult | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("saju");
  const [tabKey, setTabKey] = useState(0);
  const [showUnified, setShowUnified] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("chartResult");
    if (!stored) {
      router.push("/birth");
      return;
    }
    setResult(JSON.parse(stored));
  }, [router]);

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setTabKey((k) => k + 1);
    setShowUnified(false);
  };

  if (!result) {
    return (
      <main className="flex-1 flex items-center justify-center min-h-dvh">
        <span className="animate-spin text-3xl text-red-400/60">✦</span>
      </main>
    );
  }

  const { input } = result;

  return (
    <main className="relative flex-1 flex flex-col items-center px-4 py-6 min-h-dvh overflow-hidden">
      {/* 자개 배경 */}
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat opacity-10"
        style={{ backgroundImage: "url('/result-bg.png')" }}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/90 via-black/80 to-black/90" />

      <JagaeDeco />

      <div className="relative w-full space-y-4">
        {/* 헤더 */}
        <div className="text-center space-y-1 animate-fade-in-down">
          <h1 className="text-xl font-bold">
            {input.name ? (
              <><span className="text-red-400/80">{input.name}</span>님의 운명의 기록</>
            ) : (
              <><span className="text-red-400/80">운명</span>의 기록</>
            )}
          </h1>
          <p className="text-neutral-500 text-xs">
            {input.year}년 {input.month}월 {input.day}일 {input.hour}시{" "}
            {input.gender === "M" ? "남" : "여"}성
          </p>
        </div>

        {/* 통합 분석 버튼 */}
        {!showUnified && (
          <button
            onClick={() => { setShowUnified(true); setTabKey((k) => k + 1); }}
            className="w-full py-4 bg-gradient-to-r from-red-900/80 via-red-800/80 to-red-900/80 text-white border border-red-700/50 rounded-2xl text-base font-bold hover:from-red-800 hover:to-red-800 active:scale-[0.97] transition-all shadow-lg shadow-red-900/30 animate-pulse-glow animate-fade-in-up delay-100"
          >
            <span className="flex items-center justify-center gap-2">
              <span className="text-lg">🔮</span>
              통합 운명 심층 분석
              <span className="text-lg">✦</span>
            </span>
            <span className="block text-[10px] text-red-300/50 mt-1">
              사주 · 자미두수 · 점성술 AI 교차 검증
            </span>
          </button>
        )}

        {/* 통합 분석 뷰 */}
        {showUnified && (
          <div
            key={`unified-${tabKey}`}
            className="bg-black/50 border border-red-900/20 backdrop-blur-sm rounded-2xl p-4 animate-fade-in-up"
          >
            <UnifiedView chartResult={result} />
          </div>
        )}

        {/* 개별 분석 탭 */}
        {showUnified && (
          <button
            onClick={() => setShowUnified(false)}
            className="w-full py-2.5 text-xs text-neutral-500 hover:text-red-400/80 transition-colors"
          >
            ← 개별 분석으로 돌아가기
          </button>
        )}

        {!showUnified && (
          <>
            {/* 탭 */}
            <div className="flex gap-1 bg-black/60 border border-red-900/20 rounded-xl p-1 animate-fade-in-up delay-200">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-medium transition-all active:scale-95 ${
                    activeTab === tab.id
                      ? "bg-red-900/50 text-white border border-red-700/30 shadow-md shadow-red-900/20"
                      : "text-neutral-500 hover:text-neutral-300"
                  }`}
                >
                  <span className="block">{tab.label}</span>
                  <span
                    className={`block text-[10px] mt-0.5 ${
                      activeTab === tab.id ? "text-red-300/50" : "text-neutral-600"
                    }`}
                  >
                    {tab.sub}
                  </span>
                </button>
              ))}
            </div>

            {/* 결과 뷰 */}
            <div
              key={tabKey}
              className="bg-black/50 border border-red-900/20 backdrop-blur-sm rounded-2xl p-4 animate-fade-in-up"
            >
              {activeTab === "saju" && <SajuView data={result.saju} />}
              {activeTab === "ziwei" && <ZiweiView data={result.ziwei} />}
              {activeTab === "astro" && <AstroView data={result.astro} />}
            </div>
          </>
        )}

        {/* 다시 하기 */}
        <div className="text-center pb-4 animate-fade-in delay-300">
          <button
            onClick={() => router.push("/birth")}
            className="text-xs text-neutral-600 hover:text-red-400/80 active:text-red-400 transition-colors py-2 px-4"
          >
            다른 운명을 들여다보기
          </button>
        </div>
      </div>
    </main>
  );
}
