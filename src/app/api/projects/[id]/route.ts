import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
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
      .from(projects)
      .where(eq(projects.id, id))
      .all();

    if (result.length === 0) {
      return NextResponse.json(
        { success: false, error: "프로젝트를 찾을 수 없습니다" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: result[0] });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "프로젝트 조회 실패" },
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
    const { name, description, status, budget } = body;

    const db = getDb();

    await db
      .update(projects)
      .set({
        name: name || undefined,
        description: description || undefined,
        status: status || undefined,
        budget: budget !== undefined ? budget : undefined,
      })
      .where(eq(projects.id, id))
      .run();

    const result = await db
      .select()
      .from(projects)
      .where(eq(projects.id, id))
      .all();

    return NextResponse.json({ success: true, data: result[0] });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "프로젝트 업데이트 실패" },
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

    await db.delete(projects).where(eq(projects.id, id)).run();

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "프로젝트 삭제 실패" },
      { status: 500 }
    );
  }
}
