"use client";

import { useEffect, useState } from "react";

export default function VisitorCounter() {
  const [counts, setCounts] = useState<{ today: number; total: number } | null>(null);

  useEffect(() => {
    const counted = sessionStorage.getItem("visitor_counted");
    const method = counted ? "GET" : "POST";

    fetch("/api/visitors", { method })
      .then((r) => r.json())
      .then((data) => {
        setCounts(data);
        if (!counted) sessionStorage.setItem("visitor_counted", "1");
      })
      .catch(() => {});
  }, []);

  if (!counts) return null;

  return (
    <div className="flex items-center justify-center gap-4 py-4 text-[10px] text-neutral-600">
      <span>오늘 <span className="text-neutral-400 font-medium">{counts.today.toLocaleString()}</span></span>
      <span className="text-neutral-800">|</span>
      <span>전체 <span className="text-neutral-400 font-medium">{counts.total.toLocaleString()}</span></span>
    </div>
  );
}
