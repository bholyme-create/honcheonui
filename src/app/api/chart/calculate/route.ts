import { NextRequest, NextResponse } from "next/server";
import { calculate } from "@/lib/engines/calculate";
import type { BirthInput } from "@/lib/engines/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { name, year, month, day, hour, minute, gender, calendarType, lat, lon, birthPlace } = body;

    if (!year || !month || !day || !gender) {
      return NextResponse.json(
        { error: "year, month, day, gender는 필수입니다" },
        { status: 400 }
      );
    }

    const input: BirthInput = {
      name: name || undefined,
      year: Number(year),
      month: Number(month),
      day: Number(day),
      hour: Number(hour ?? 12),
      minute: Number(minute ?? 0),
      gender,
      calendarType: calendarType || "solar",
      isLeapMonth: body.isLeapMonth || false,
      birthPlace: birthPlace || "서울",
      lat: lat ? Number(lat) : 37.5665,
      lon: lon ? Number(lon) : 126.978,
    };

    const result = calculate(input);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Chart calculation error:", error);
    return NextResponse.json(
      { error: "계산 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
