"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Stats {
  totalRevenue: number;
  pendingAmount: number;
  totalClients: number;
  totalProjects: number;
  totalHours: number;
}

interface Invoice {
  id: string;
  number: string;
  clientId: string;
  total: number;
  status: string;
  createdAt: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, invoicesRes] = await Promise.all([
          fetch("/api/stats"),
          fetch("/api/invoices"),
        ]);

        const statsData = await statsRes.json();
        const invoicesData = await invoicesRes.json();

        if (statsData.success) {
          setStats(statsData.data);
        }

        if (invoicesData.success) {
          setRecentInvoices(
            invoicesData.data
              .sort(
                (a: Invoice, b: Invoice) => b.createdAt - a.createdAt
              )
              .slice(0, 5)
          );
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="text-center py-12">로딩 중...</div>;
  }

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, string> = {
      draft: "초안",
      sent: "발송됨",
      paid: "결제완료",
      overdue: "연체",
    };
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      draft: "secondary",
      sent: "default",
      paid: "default",
      overdue: "destructive",
    };
    return (
      <Badge variant={variants[status] || "default"}>
        {statusMap[status] || status}
      </Badge>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">대시보드</h1>
        <p className="text-gray-500 mt-2">빠빅에 오신 것을 환영합니다!</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-6">
          <div className="text-sm text-gray-500">총 수익</div>
          <div className="text-2xl font-bold mt-2">
            ₩{stats?.totalRevenue.toLocaleString()}
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-sm text-gray-500">미수금</div>
          <div className="text-2xl font-bold mt-2">
            ₩{stats?.pendingAmount.toLocaleString()}
          </div>
        </Card>

        <Card className="p-6">
          <div className="text-sm text-gray-500">고객 수</div>
          <div className="text-2xl font-bold mt-2">{stats?.totalClients}</div>
        </Card>

        <Card className="p-6">
          <div className="text-sm text-gray-500">프로젝트</div>
          <div className="text-2xl font-bold mt-2">{stats?.totalProjects}</div>
        </Card>

        <Card className="p-6">
          <div className="text-sm text-gray-500">이번 달 작업 시간</div>
          <div className="text-2xl font-bold mt-2">{stats?.totalHours}시간</div>
        </Card>
      </div>

      {/* Recent Invoices */}
      <div>
        <h2 className="text-xl font-bold mb-4">최근 인보이스</h2>
        {recentInvoices.length === 0 ? (
          <Card className="p-6 text-center text-gray-500">
            인보이스가 없습니다
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">
                    번호
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">
                    금액
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">
                    상태
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">
                    날짜
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">{invoice.number}</td>
                    <td className="px-6 py-4 text-sm">
                      ₩{invoice.total.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(invoice.status)}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {new Date(invoice.createdAt).toLocaleDateString("ko-KR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </div>
  );
}
