"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

interface Invoice {
  id: string;
  number: string;
  clientId: string;
  status: string;
  subtotal: number;
  total: number;
  dueDate: number;
  sentAt: number | null;
  paidAt: number | null;
  createdAt: number;
  items: InvoiceItem[];
}

interface Client {
  id: string;
  name: string;
  email: string | null;
  company: string | null;
}

export default function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [invoiceId, setInvoiceId] = useState("");
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState("");

  useEffect(() => {
    const getParams = async () => {
      const resolvedParams = await params;
      setInvoiceId(resolvedParams.id);
    };
    getParams();
  }, [params]);

  useEffect(() => {
    if (!invoiceId) return;

    const fetchData = async () => {
      try {
        const invoiceRes = await fetch(`/api/invoices/${invoiceId}`);
        const invoiceData = await invoiceRes.json();

        if (invoiceData.success) {
          setInvoice(invoiceData.data);
          setNewStatus(invoiceData.data.status);

          const clientRes = await fetch(
            `/api/clients/${invoiceData.data.clientId}`
          );
          const clientData = await clientRes.json();
          if (clientData.success) {
            setClient(clientData.data);
          }
        }
      } catch (error) {
        console.error("Failed to fetch invoice:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [invoiceId]);

  const handleStatusChange = async () => {
    if (!invoice || newStatus === invoice.status) return;

    const updateData: any = { status: newStatus };

    if (newStatus === "sent" && !invoice.sentAt) {
      updateData.sentAt = Date.now();
    }
    if (newStatus === "paid" && !invoice.paidAt) {
      updateData.paidAt = Date.now();
    }

    try {
      const res = await fetch(`/api/invoices/${invoiceId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      });

      const data = await res.json();
      if (data.success) {
        setInvoice({ ...invoice, ...data.data });
      }
    } catch (error) {
      console.error("Failed to update invoice:", error);
    }
  };

  const getStatusBadge = (status: string) => {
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
      <Badge variant={variants[status] || "default"}>
        {statusLabels[status] || status}
      </Badge>
    );
  };

  if (loading) {
    return <div className="text-center py-12">로딩 중...</div>;
  }

  if (!invoice) {
    return <div className="text-center py-12">인보이스를 찾을 수 없습니다</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{invoice.number}</h1>
          <p className="text-gray-500 mt-2">
            생성일: {new Date(invoice.createdAt).toLocaleDateString("ko-KR")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => window.print()}
            variant="outline"
          >
            PDF 다운로드
          </Button>
          <Button
            onClick={() => router.push("/invoices")}
            variant="outline"
          >
            돌아가기
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="p-8">
            {/* Header */}
            <div className="mb-8 pb-8 border-b">
              <h2 className="text-2xl font-bold mb-4">인보이스</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">인보이스 번호</p>
                  <p className="text-lg font-semibold">{invoice.number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">마감일</p>
                  <p className="text-lg font-semibold">
                    {new Date(invoice.dueDate).toLocaleDateString("ko-KR")}
                  </p>
                </div>
              </div>
            </div>

            {/* Client Info */}
            <div className="mb-8 pb-8 border-b">
              <h3 className="font-semibold mb-4">청구 대상</h3>
              {client && (
                <div>
                  <p className="font-semibold">{client.name}</p>
                  {client.company && <p className="text-gray-600">{client.company}</p>}
                  {client.email && <p className="text-gray-600">{client.email}</p>}
                </div>
              )}
            </div>

            {/* Items */}
            <div className="mb-8">
              <table className="w-full">
                <thead className="border-b-2">
                  <tr>
                    <th className="text-left py-2 px-2">설명</th>
                    <th className="text-right py-2 px-2">수량</th>
                    <th className="text-right py-2 px-2">단가</th>
                    <th className="text-right py-2 px-2">금액</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items?.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="py-4 px-2">{item.description}</td>
                      <td className="text-right py-4 px-2">{item.quantity}</td>
                      <td className="text-right py-4 px-2">
                        ₩{item.unitPrice.toLocaleString()}
                      </td>
                      <td className="text-right py-4 px-2">
                        ₩{item.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="flex justify-end mb-8">
              <div className="w-72">
                <div className="flex justify-between py-2 border-b">
                  <span>소계</span>
                  <span>₩{invoice.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-4 text-lg font-bold">
                  <span>총액</span>
                  <span>₩{invoice.total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div>
          <Card className="p-6 sticky top-8 space-y-6">
            <div>
              <label className="text-sm text-gray-600">상태</label>
              <div className="mt-2 mb-4">
                {getStatusBadge(invoice.status)}
              </div>
              <Select value={newStatus || ""} onValueChange={(value) => setNewStatus(value || "")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">초안</SelectItem>
                  <SelectItem value="sent">발송됨</SelectItem>
                  <SelectItem value="paid">결제완료</SelectItem>
                </SelectContent>
              </Select>
              {newStatus !== invoice.status && (
                <Button
                  onClick={handleStatusChange}
                  className="w-full mt-2"
                  size="sm"
                >
                  상태 업데이트
                </Button>
              )}
            </div>

            <div className="border-t pt-6">
              <h3 className="font-semibold mb-4">타임라인</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-600">생성</p>
                  <p className="font-medium">
                    {new Date(invoice.createdAt).toLocaleDateString("ko-KR")}
                  </p>
                </div>
                {invoice.sentAt && (
                  <div>
                    <p className="text-gray-600">발송</p>
                    <p className="font-medium">
                      {new Date(invoice.sentAt).toLocaleDateString("ko-KR")}
                    </p>
                  </div>
                )}
                {invoice.paidAt && (
                  <div>
                    <p className="text-gray-600">결제</p>
                    <p className="font-medium">
                      {new Date(invoice.paidAt).toLocaleDateString("ko-KR")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
