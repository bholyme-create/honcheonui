"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import JagaeDeco from "@/components/JagaeDeco";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function BirthPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [timeUnknown, setTimeUnknown] = useState(false);
  const [form, setForm] = useState({
    name: "",
    year: "",
    month: "",
    day: "",
    hour: "12",
    minute: "0",
    gender: "" as "" | "M" | "F",
    calendarType: "solar" as "solar" | "lunar",
    birthPlace: "서울",
  });

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.year || !form.month || !form.day || !form.gender) {
      setError("생년월일과 성별을 모두 입력해주세요");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/chart/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          year: Number(form.year),
          month: Number(form.month),
          day: Number(form.day),
          hour: Number(form.hour),
          minute: Number(form.minute),
        }),
      });

      if (!res.ok) throw new Error("계산 실패");

      const result = await res.json();
      sessionStorage.setItem("chartResult", JSON.stringify(result));
      router.push("/chart/result");
    } catch {
      setError("계산 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-black/60 border border-red-900/30 rounded-xl px-3 py-3.5 text-white placeholder-neutral-600 focus:border-red-600/60 focus:ring-1 focus:ring-red-900/30 focus:outline-none transition-all text-sm";

  const selectClass =
    "w-full bg-black/60 border border-red-900/30 rounded-xl px-3 py-3.5 text-white focus:border-red-600/60 focus:ring-1 focus:ring-red-900/30 focus:outline-none transition-all text-sm appearance-none";

  return (
    <main className="relative flex-1 flex flex-col items-center justify-center px-5 py-10 min-h-dvh overflow-hidden">
      {/* 자개 배경 */}
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat opacity-10"
        style={{ backgroundImage: "url('/result-bg.png')" }}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/90 via-black/80 to-black/90" />

      <JagaeDeco />

      <div className="relative w-full max-w-sm space-y-7">
        <div className="text-center space-y-2 animate-fade-in-down">
          <h1 className="text-2xl font-bold">
            <span className="text-red-400/80">태어난 순간</span>을 알려주세요
          </h1>
          <p className="text-neutral-500 text-xs">
            정확한 시간일수록 별의 이야기가 선명해집니다
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in-up delay-200">
          {/* 이름 */}
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-neutral-400">
              이름
            </label>
            <input
              type="text"
              placeholder="이름을 입력하세요"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className={inputClass}
            />
          </div>

          {/* 생년월일 */}
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-neutral-400">
              생년월일
            </label>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                inputMode="numeric"
                placeholder="년도"
                value={form.year}
                onChange={(e) => update("year", e.target.value)}
                className={inputClass}
                min={1900}
                max={2030}
              />
              <input
                type="number"
                inputMode="numeric"
                placeholder="월"
                value={form.month}
                onChange={(e) => update("month", e.target.value)}
                className={inputClass}
                min={1}
                max={12}
              />
              <input
                type="number"
                inputMode="numeric"
                placeholder="일"
                value={form.day}
                onChange={(e) => update("day", e.target.value)}
                className={inputClass}
                min={1}
                max={31}
              />
            </div>
          </div>

          {/* 달력 */}
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-neutral-400">
              달력
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["solar", "lunar"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => update("calendarType", type)}
                  className={`py-3 rounded-xl text-sm font-medium transition-all active:scale-95 ${
                    form.calendarType === type
                      ? "bg-red-900/60 text-white border border-red-700/50 shadow-md shadow-red-900/20"
                      : "bg-black/40 border border-red-900/20 text-neutral-500 hover:border-red-900/40"
                  }`}
                >
                  {type === "solar" ? "양력" : "음력"}
                </button>
              ))}
            </div>
          </div>

          {/* 태어난 시간 */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-neutral-400">
                태어난 시간
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={timeUnknown}
                  onChange={(e) => {
                    setTimeUnknown(e.target.checked);
                    if (e.target.checked) {
                      update("hour", "12");
                      update("minute", "0");
                    }
                  }}
                  className="w-3.5 h-3.5 rounded border-red-900/40 bg-black/60 text-red-600 focus:ring-red-900/30 focus:ring-offset-0"
                />
                <span className="text-[11px] text-neutral-500">모름</span>
              </label>
            </div>
            {timeUnknown ? (
              <div className="py-3 text-center text-xs text-neutral-600 bg-black/40 border border-red-900/20 rounded-xl">
                시간 미상 — 12시 기준으로 분석합니다
                <p className="text-[10px] text-neutral-700 mt-1">점성술 하우스·상승궁 정확도가 낮아집니다</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={form.hour}
                  onChange={(e) => update("hour", e.target.value)}
                  className={selectClass}
                >
                  {HOURS.map((h) => (
                    <option key={h} value={h}>
                      {String(h).padStart(2, "0")}시
                    </option>
                  ))}
                </select>
                <select
                  value={form.minute}
                  onChange={(e) => update("minute", e.target.value)}
                  className={selectClass}
                >
                  {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                    <option key={m} value={m}>
                      {String(m).padStart(2, "0")}분
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* 성별 */}
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-neutral-400">
              성별
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["M", "F"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => update("gender", g)}
                  className={`py-3 rounded-xl text-sm font-medium transition-all active:scale-95 ${
                    form.gender === g
                      ? "bg-red-900/60 text-white border border-red-700/50 shadow-md shadow-red-900/20"
                      : "bg-black/40 border border-red-900/20 text-neutral-500 hover:border-red-900/40"
                  }`}
                >
                  {g === "M" ? "남성" : "여성"}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center animate-fade-in">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-red-900/80 text-white border border-red-700/50 rounded-full text-base font-medium hover:bg-red-800 active:scale-[0.97] transition-all shadow-lg shadow-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin text-sm">✦</span>
                별을 읽는 중...
              </span>
            ) : (
              "운명을 펼치다"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
