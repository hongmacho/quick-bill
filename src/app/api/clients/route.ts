import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/db";
import { clients } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const db = getDb();
    const result = await db.select().from(clients).all();
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "클라이언트 목록 조회 실패" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, company, hourlyRate } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, error: "이름은 필수입니다" },
        { status: 400 }
      );
    }

    const db = getDb();
    const id = uuidv4();
    const newClient = {
      id,
      name,
      email: email || null,
      company: company || null,
      hourlyRate: hourlyRate || 0,
      createdAt: Date.now(),
    };

    await db.insert(clients).values(newClient).run();

    return NextResponse.json(
      { success: true, data: newClient },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "클라이언트 생성 실패" },
      { status: 500 }
    );
  }
}
