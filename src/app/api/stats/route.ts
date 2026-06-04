import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { invoices, timeEntries, clients, projects } from "@/db/schema";

export async function GET(request: NextRequest) {
  try {
    const db = getDb();

    const allInvoices = await db.select().from(invoices).all();
    const allTimeEntries = await db.select().from(timeEntries).all();
    const allClients = await db.select().from(clients).all();
    const allProjects = await db.select().from(projects).all();

    const totalRevenue = allInvoices
      .filter((inv) => inv.status === "paid")
      .reduce((sum, inv) => sum + (inv.total || 0), 0);

    const pendingAmount = allInvoices
      .filter((inv) => inv.status !== "paid" && inv.status !== "draft")
      .reduce((sum, inv) => sum + (inv.total || 0), 0);

    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const thisMonthEntries = allTimeEntries.filter(
      (entry) => entry.createdAt >= thisMonthStart
    );
    const totalHours = thisMonthEntries.reduce(
      (sum, entry) => sum + entry.hours,
      0
    );

    return NextResponse.json({
      success: true,
      data: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        pendingAmount: Math.round(pendingAmount * 100) / 100,
        totalClients: allClients.length,
        totalProjects: allProjects.length,
        totalHours: Math.round(totalHours * 100) / 100,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "통계 조회 실패" },
      { status: 500 }
    );
  }
}
