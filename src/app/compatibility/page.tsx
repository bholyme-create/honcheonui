"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import JagaeDeco from "@/components/JagaeDeco";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

interface PersonForm {
  name: string;
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  gender: "" | "M" | "F";
  calendarType: "solar" | "lunar";
  timeUnknown: boolean;
}

const emptyPerson = (): PersonForm => ({
  name: "",
  year: "",
  month: "",
  day: "",
  hour: "12",
  minute: "0",
  gender: "",
  calendarType: "solar",
  timeUnknown: false,
});

export default function CompatibilityPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [person1, setPerson1] = useState<PersonForm>(emptyPerson());
  const [person2, setPerson2] = useState<PersonForm>(emptyPerson());

  const updatePerson = (
    setter: React.Dispatch<React.SetStateAction<PersonForm>>,
    field: string,
    value: string | boolean
  ) => {
    setter((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!person1.year || !person1.month || !person1.day || !person1.gender) {
      setError("첫 번째 사람의 생년월일과 성별을 입력해주세요");
      return;
    }
    if (!person2.year || !person2.month || !person2.day || !person2.gender) {
      setError("두 번째 사람의 생년월일과 성별을 입력해주세요");
      return;
    }

    setLoading(true);
    try {
      const toPayload = (p: PersonForm) => ({
        name: p.name,
        year: Number(p.year),
        month: Number(p.month),
        day: Number(p.day),
        hour: p.timeUnknown ? 12 : Number(p.hour),
        minute: p.timeUnknown ? 0 : Number(p.minute),
        gender: p.gender,
        calendarType: p.calendarType,
        birthPlace: "서울",
      });

      const [res1, res2] = await Promise.all([
        fetch("/api/chart/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toPayload(person1)),
        }),
        fetch("/api/chart/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toPayload(person2)),
        }),
      ]);

      if (!res1.ok || !res2.ok) throw new Error("계산 실패");

      const [result1, result2] = await Promise.all([res1.json(), res2.json()]);
      sessionStorage.setItem(
        "compatibilityData",
        JSON.stringify({ person1: result1, person2: result2 })
      );
      router.push("/compatibility/result");
    } catch {
      setError("계산 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-black/60 border border-red-900/30 rounded-xl px-3 py-3 text-white placeholder-neutral-600 focus:border-red-600/60 focus:ring-1 focus:ring-red-900/30 focus:outline-none transition-all text-sm";
  const selectClass =
    "w-full bg-black/60 border border-red-900/30 rounded-xl px-3 py-3 text-white focus:border-red-600/60 focus:ring-1 focus:ring-red-900/30 focus:outline-none transition-all text-sm appearance-none";

  const renderPersonForm = (
    person: PersonForm,
    setter: React.Dispatch<React.SetStateAction<PersonForm>>,
    label: string,
    emoji: string
  ) => (
    <div className="bg-black/40 border border-red-900/20 rounded-2xl p-4 space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">{emoji}</span>
        <span className="text-sm font-bold text-white/90">{label}</span>
      </div>

      <input
        type="text"
        placeholder="이름"
        value={person.name}
        onChange={(e) => updatePerson(setter, "name", e.target.value)}
        className={inputClass}
      />

      <div className="grid grid-cols-3 gap-2">
        <input type="number" inputMode="numeric" placeholder="년도" value={person.year}
          onChange={(e) => updatePerson(setter, "year", e.target.value)} className={inputClass} min={1900} max={2030} />
        <input type="number" inputMode="numeric" placeholder="월" value={person.month}
          onChange={(e) => updatePerson(setter, "month", e.target.value)} className={inputClass} min={1} max={12} />
        <input type="number" inputMode="numeric" placeholder="일" value={person.day}
          onChange={(e) => updatePerson(setter, "day", e.target.value)} className={inputClass} min={1} max={31} />
      </div>

      <div className="grid grid-cols-2 gap-2">
        {(["solar", "lunar"] as const).map((type) => (
          <button key={type} type="button" onClick={() => updatePerson(setter, "calendarType", type)}
            className={`py-2.5 rounded-xl text-xs font-medium transition-all active:scale-95 ${
              person.calendarType === type
                ? "bg-red-900/60 text-white border border-red-700/50"
                : "bg-black/40 border border-red-900/20 text-neutral-500"
            }`}
          >
            {type === "solar" ? "양력" : "음력"}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-neutral-400">태어난 시간</span>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={person.timeUnknown}
              onChange={(e) => {
                updatePerson(setter, "timeUnknown", e.target.checked);
                if (e.target.checked) {
                  updatePerson(setter, "hour", "12");
                  updatePerson(setter, "minute", "0");
                }
              }}
              className="w-3.5 h-3.5 rounded border-red-900/40 bg-black/60 text-red-600 focus:ring-red-900/30 focus:ring-offset-0"
            />
            <span className="text-[11px] text-neutral-500">모름</span>
          </label>
        </div>
        {person.timeUnknown ? (
          <div className="py-2.5 text-center text-[11px] text-neutral-600 bg-black/40 border border-red-900/20 rounded-xl">
            시간 미상 — 12시 기준 분석
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <select value={person.hour} onChange={(e) => updatePerson(setter, "hour", e.target.value)} className={selectClass}>
              {HOURS.map((h) => <option key={h} value={h}>{String(h).padStart(2, "0")}시</option>)}
            </select>
            <select value={person.minute} onChange={(e) => updatePerson(setter, "minute", e.target.value)} className={selectClass}>
              {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                <option key={m} value={m}>{String(m).padStart(2, "0")}분</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {(["M", "F"] as const).map((g) => (
          <button key={g} type="button" onClick={() => updatePerson(setter, "gender", g)}
            className={`py-2.5 rounded-xl text-xs font-medium transition-all active:scale-95 ${
              person.gender === g
                ? "bg-red-900/60 text-white border border-red-700/50"
                : "bg-black/40 border border-red-900/20 text-neutral-500"
            }`}
          >
            {g === "M" ? "남성" : "여성"}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <main className="relative flex-1 flex flex-col items-center px-5 py-8 min-h-dvh overflow-hidden">
      <div className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat opacity-10"
        style={{ backgroundImage: "url('/result-bg.png')" }} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/90 via-black/80 to-black/90" />
      <JagaeDeco />

      <div className="relative w-full max-w-sm space-y-5">
        <div className="text-center space-y-2 animate-fade-in-down">
          <h1 className="text-2xl font-bold">
            <span className="text-red-400/80">운명의 궁합</span>을 봅니다
          </h1>
          <p className="text-neutral-500 text-xs">
            두 사람의 별이 어떻게 얽혀 있는지 풀어드립니다
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in-up delay-200">
          {renderPersonForm(person1, setPerson1, "첫 번째 사람", "🌙")}

          <div className="flex items-center justify-center py-1">
            <div className="w-8 h-8 rounded-full bg-red-900/40 border border-red-700/30 flex items-center justify-center text-sm animate-pulse">
              💕
            </div>
          </div>

          {renderPersonForm(person2, setPerson2, "두 번째 사람", "⭐")}

          {error && (
            <p className="text-red-400 text-sm text-center animate-fade-in">{error}</p>
          )}

          <button type="submit" disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-red-900/80 via-red-800/80 to-red-900/80 text-white border border-red-700/50 rounded-full text-base font-medium hover:from-red-800 hover:to-red-800 active:scale-[0.97] transition-all shadow-lg shadow-red-900/30 disabled:opacity-50 animate-pulse-glow"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin text-sm">✦</span>
                인연의 실을 잇는 중...
              </span>
            ) : (
              "궁합을 풀어보다"
            )}
          </button>
        </form>

        <div className="text-center pb-4">
          <button onClick={() => router.push("/")}
            className="text-xs text-neutral-600 hover:text-red-400/80 transition-colors py-2 px-4"
          >
            ← 돌아가기
          </button>
        </div>
      </div>
    </main>
  );
}
