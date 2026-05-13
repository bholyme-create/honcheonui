import { kv } from "@vercel/kv";
import { NextResponse } from "next/server";

function todayKey() {
  const d = new Date();
  return `visitors:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export async function POST() {
  try {
    const total = await kv.incr("visitors:total");
    const today = await kv.incr(todayKey());
    return NextResponse.json({ total, today });
  } catch {
    return NextResponse.json({ total: 0, today: 0 });
  }
}

export async function GET() {
  try {
    const total = (await kv.get<number>("visitors:total")) || 0;
    const today = (await kv.get<number>(todayKey())) || 0;
    return NextResponse.json({ total, today });
  } catch {
    return NextResponse.json({ total: 0, today: 0 });
  }
}
