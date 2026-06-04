import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { timeEntries } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { description, hours, date, isInvoiced } = body;

    const db = getDb();

    await db
      .update(timeEntries)
      .set({
        description: description || undefined,
        hours: hours !== undefined ? parseFloat(hours) : undefined,
        date: date || undefined,
        isInvoiced: isInvoiced !== undefined ? (isInvoiced ? 1 : 0) : undefined,
      })
      .where(eq(timeEntries.id, id))
      .run();

    const result = await db
      .select()
      .from(timeEntries)
      .where(eq(timeEntries.id, id))
      .all();

    return NextResponse.json({ success: true, data: result[0] });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "시간 기록 업데이트 실패" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();

    await db.delete(timeEntries).where(eq(timeEntries.id, id)).run();

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "시간 기록 삭제 실패" },
      { status: 500 }
    );
  }
}
