import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const clientId = request.nextUrl.searchParams.get("clientId");
    const status = request.nextUrl.searchParams.get("status");

    const db = getDb();
    let baseQuery = db.select().from(projects) as any;

    if (clientId) {
      baseQuery = baseQuery.where(eq(projects.clientId, clientId));
    }
    if (status) {
      baseQuery = baseQuery.where(eq(projects.status, status));
    }

    const result = await baseQuery.all();
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "프로젝트 목록 조회 실패" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientId, name, description, budget } = body;

    if (!clientId || !name) {
      return NextResponse.json(
        { success: false, error: "클라이언트와 이름은 필수입니다" },
        { status: 400 }
      );
    }

    const db = getDb();
    const id = uuidv4();
    const newProject = {
      id,
      clientId,
      name,
      description: description || null,
      status: "active",
      budget: budget || null,
      createdAt: Date.now(),
    };

    await db.insert(projects).values(newProject).run();

    return NextResponse.json(
      { success: true, data: newProject },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "프로젝트 생성 실패" },
      { status: 500 }
    );
  }
}
