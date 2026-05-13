export default function JagaeDeco() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
      {/* 메인 배경 자개달 */}
      <div className="absolute inset-0">
        <img
          src="/자개달.png"
          alt=""
          className="w-full h-full object-cover opacity-[0.12] animate-breathe"
          draggable={false}
        />
      </div>

      {/* 가독성 오버레이 */}
      <div className="absolute inset-0 bg-black/50" />

      {/* 상단 자개달 */}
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
          className="w-full h-full object-contain opacity-[0.07]"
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
          className="w-full h-full object-contain opacity-[0.08]"
          draggable={false}
        />
      </div>
    </div>
  );
}
