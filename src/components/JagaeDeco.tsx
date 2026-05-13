export default function JagaeDeco() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-[5]" aria-hidden="true">
      {/* 메인 배경 자개달 — 화면 전체, 선명하게 */}
      <div className="absolute inset-0">
        <img
          src="/자개달.png"
          alt=""
          className="w-full h-full object-cover opacity-[0.15] animate-breathe"
          draggable={false}
        />
      </div>

      {/* 글씨 가독성을 위한 어두운 오버레이 */}
      <div className="absolute inset-0 bg-black/70" />

      {/* 상단 자개달 — 겹쳐서 깊이감, 오버레이 위에 */}
      <div className="absolute -top-24 -right-20 w-72 h-72 animate-float-slow">
        <img
          src="/자개달.png"
          alt=""
          className="w-full h-full object-contain opacity-[0.08]"
          draggable={false}
        />
      </div>

      {/* 좌측 하단 자개달 */}
      <div
        className="absolute bottom-[10%] -left-16 w-64 h-64 animate-float-reverse"
        style={{ animationDelay: "3s" }}
      >
        <img
          src="/자개달.png"
          alt=""
          className="w-full h-full object-contain opacity-[0.06]"
          draggable={false}
        />
      </div>

      {/* 우측 중간 자개달 */}
      <div
        className="absolute top-[40%] -right-12 w-48 h-48 animate-drift-right"
        style={{ animationDelay: "5s" }}
      >
        <img
          src="/자개달.png"
          alt=""
          className="w-full h-full object-contain opacity-[0.07]"
          draggable={false}
        />
      </div>
    </div>
  );
}
