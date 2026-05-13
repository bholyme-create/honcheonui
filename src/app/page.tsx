import Link from "next/link";

export default function Home() {
  return (
    <main className="relative flex-1 flex flex-col items-center justify-end overflow-hidden min-h-dvh">
      {/* 배경 이미지 */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
        style={{ backgroundImage: "url('/hero-bg.png')" }}
      />
      {/* 어둡고 붉은 오버레이 */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-black/20" />
      {/* 붉은 빛 글로우 */}
      <div className="absolute inset-0 bg-gradient-to-t from-red-950/50 via-transparent to-transparent" />
      {/* 상단 비네팅 */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent" />

      {/* 컨텐츠 */}
      <div className="relative z-10 w-full mx-auto text-center space-y-5 px-6 pb-12">
        <div className="space-y-3 animate-fade-in-down">
          <h1 className="text-4xl font-bold tracking-tight drop-shadow-lg">
            혼천의
            <span className="block text-lg font-light text-red-300/70 mt-1 tracking-[0.3em]">
              渾 天 儀
            </span>
          </h1>
          <p className="text-sm text-neutral-300/80 max-w-xs mx-auto leading-relaxed">
            붉은 실로 얽힌 운명의 실타래
            <br />
            <span className="text-white/90 font-medium">
              세 가지 별이 말하는 너의 이야기
            </span>
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto animate-fade-in-up delay-200">
          {[
            { icon: "☰", label: "사주팔자", sub: "四柱八字" },
            { icon: "✦", label: "자미두수", sub: "紫微斗數" },
            { icon: "☉", label: "점성술", sub: "Natal Chart" },
          ].map((item, i) => (
            <div
              key={item.label}
              className={`bg-black/50 backdrop-blur-sm border border-red-900/30 rounded-xl p-3 space-y-1 animate-scale-in delay-${(i + 3) * 100}`}
            >
              <div className="text-lg text-red-400/80 animate-float" style={{ animationDelay: `${i * 0.5}s` }}>
                {item.icon}
              </div>
              <div className="text-[11px] font-medium">{item.label}</div>
              <div className="text-[9px] text-neutral-500">{item.sub}</div>
            </div>
          ))}
        </div>

        <div className="space-y-3 animate-fade-in-up delay-500">
          <Link
            href="/birth"
            className="inline-flex items-center justify-center w-full max-w-xs mx-auto px-6 py-4 text-base font-medium bg-red-900/80 text-white border border-red-700/50 rounded-full hover:bg-red-800 active:scale-95 transition-all shadow-lg shadow-red-900/30 animate-pulse-glow"
          >
            운명을 확인하다
          </Link>
          <Link
            href="/compatibility"
            className="inline-flex items-center justify-center gap-2 w-full max-w-xs mx-auto px-6 py-3.5 text-sm font-medium bg-black/60 text-red-300/90 border border-red-900/40 rounded-full hover:bg-red-950/40 active:scale-95 transition-all"
          >
            <span className="text-base">💕</span>
            궁합 보기
          </Link>
        </div>

        <p className="text-[10px] text-neutral-600 tracking-wider animate-fade-in delay-700">
          당신이 태어난 순간, 별은 이미 알고 있었다
        </p>
      </div>
    </main>
  );
}
