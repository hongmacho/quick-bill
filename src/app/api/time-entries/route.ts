import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/db";
import { timeEntries } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const projectId = request.nextUrl.searchParams.get("projectId");
    const isInvoiced = request.nextUrl.searchParams.get("isInvoiced");

    const db = getDb();
    let baseQuery = db.select().from(timeEntries) as any;

    if (projectId) {
      baseQuery = baseQuery.where(eq(timeEntries.projectId, projectId));
    }
    if (isInvoiced !== null) {
      baseQuery = baseQuery.where(
        eq(timeEntries.isInvoiced, isInvoiced === "true" ? 1 : 0)
      );
    }

    const result = await baseQuery.all();
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "시간 기록 조회 실패" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, description, hours, date } = body;

    if (!projectId || !description || hours === undefined) {
      return NextResponse.json(
        { success: false, error: "필수 필드가 누락되었습니다" },
        { status: 400 }
      );
    }

    const db = getDb();
    const id = uuidv4();
    const newEntry = {
      id,
      projectId,
      description,
      hours: parseFloat(hours),
      date: date || Date.now(),
      isInvoiced: 0,
      createdAt: Date.now(),
    };

    await db.insert(timeEntries).values(newEntry).run();

    return NextResponse.json(
      { success: true, data: newEntry },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "시간 기록 생성 실패" },
      { status: 500 }
    );
  }
}
