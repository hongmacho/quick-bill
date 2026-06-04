"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Invoice {
  id: string;
  number: string;
  clientId: string;
  status: string;
  total: number;
  dueDate: number;
  createdAt: number;
}

export default function InvoicesPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const res = await fetch("/api/invoices");
      const data = await res.json();
      if (data.success) {
        setInvoices(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch invoices:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (invoiceStatus: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      draft: "secondary",
      sent: "default",
      paid: "default",
      overdue: "destructive",
    };
    const statusLabels: Record<string, string> = {
      draft: "초안",
      sent: "발송됨",
      paid: "결제완료",
      overdue: "연체",
    };
    return (
      <Badge variant={variants[invoiceStatus] || "default"}>
        {statusLabels[invoiceStatus] || invoiceStatus}
      </Badge>
    );
  };

  if (loading) {
    return <div className="text-center py-12">로딩 중...</div>;
  }

  const filteredInvoices =
    status === "all"
      ? invoices
      : invoices.filter((inv) => inv.status === status);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">인보이스</h1>
          <p className="text-gray-500 mt-2">모든 인보이스를 관리하세요</p>
        </div>

        <Button onClick={() => router.push("/invoices/new")}>
          새 인보이스
        </Button>
      </div>

      <Tabs value={status} onValueChange={setStatus}>
        <TabsList>
          <TabsTrigger value="all">전체</TabsTrigger>
          <TabsTrigger value="draft">초안</TabsTrigger>
          <TabsTrigger value="sent">발송됨</TabsTrigger>
          <TabsTrigger value="paid">결제완료</TabsTrigger>
          <TabsTrigger value="overdue">연체</TabsTrigger>
        </TabsList>

        <TabsContent value={status} className="mt-4">
          {filteredInvoices.length === 0 ? (
            <Card className="p-12 text-center">
              <div className="text-gray-500">
                <p className="text-lg mb-2">인보이스가 없습니다</p>
                <p className="text-sm">새 인보이스를 생성해보세요</p>
              </div>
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
                      마감일
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">
                      작업
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium">
                        {invoice.number}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        ₩{invoice.total.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(invoice.status)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {new Date(invoice.dueDate).toLocaleDateString("ko-KR")}
                      </td>
                      <td className="px-6 py-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            router.push(`/invoices/${invoice.id}`)
                          }
                        >
                          보기
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
