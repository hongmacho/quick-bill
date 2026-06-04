import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/db";
import { invoices, invoiceItems } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const clientId = request.nextUrl.searchParams.get("clientId");
    const status = request.nextUrl.searchParams.get("status");

    const db = getDb();
    let baseQuery = db.select().from(invoices) as any;

    if (clientId) {
      baseQuery = baseQuery.where(eq(invoices.clientId, clientId));
    }
    if (status) {
      baseQuery = baseQuery.where(eq(invoices.status, status));
    }

    const result = await baseQuery.all();
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "인보이스 목록 조회 실패" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientId, projectId, number, subtotal, total, dueDate, items } =
      body;

    if (!clientId || !number || subtotal === undefined || total === undefined) {
      return NextResponse.json(
        { success: false, error: "필수 필드가 누락되었습니다" },
        { status: 400 }
      );
    }

    const db = getDb();
    const id = uuidv4();

    const newInvoice = {
      id,
      clientId,
      projectId: projectId || null,
      number,
      status: "draft",
      subtotal: parseFloat(subtotal),
      total: parseFloat(total),
      dueDate: dueDate || Date.now(),
      sentAt: null,
      paidAt: null,
      notes: null,
      createdAt: Date.now(),
    };

    await db.insert(invoices).values(newInvoice).run();

    if (items && Array.isArray(items)) {
      for (const item of items) {
        const itemId = uuidv4();
        await db
          .insert(invoiceItems)
          .values({
            id: itemId,
            invoiceId: id,
            description: item.description,
            quantity: parseFloat(item.quantity),
            unitPrice: parseFloat(item.unitPrice),
            amount: parseFloat(item.amount),
          })
          .run();
      }
    }

    return NextResponse.json(
      { success: true, data: newInvoice },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "인보이스 생성 실패" },
      { status: 500 }
    );
  }
}
