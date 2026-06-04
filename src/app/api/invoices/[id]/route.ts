import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { invoices, invoiceItems } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getDb();

    const result = await db
      .select()
      .from(invoices)
      .where(eq(invoices.id, id))
      .all();

    if (result.length === 0) {
      return NextResponse.json(
        { success: false, error: "인보이스를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    const items = await db
      .select()
      .from(invoiceItems)
      .where(eq(invoiceItems.invoiceId, id))
      .all();

    return NextResponse.json({
      success: true,
      data: { ...result[0], items },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "인보이스 조회 실패" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, sentAt, paidAt, notes } = body;

    const db = getDb();

    await db
      .update(invoices)
      .set({
        status: status || undefined,
        sentAt: sentAt || undefined,
        paidAt: paidAt || undefined,
        notes: notes || undefined,
      })
      .where(eq(invoices.id, id))
      .run();

    const result = await db
      .select()
      .from(invoices)
      .where(eq(invoices.id, id))
      .all();

    return NextResponse.json({ success: true, data: result[0] });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "인보이스 업데이트 실패" },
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

    await db.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id)).run();
    await db.delete(invoices).where(eq(invoices.id, id)).run();

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "인보이스 삭제 실패" },
      { status: 500 }
    );
  }
}
