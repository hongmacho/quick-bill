"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Client {
  id: string;
  name: string;
}

interface TimeEntry {
  id: string;
  description: string;
  hours: number;
  projectId: string;
}

interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export default function NewInvoicePage() {
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState("");
  const [items, setItems] = useState<InvoiceItem[]>([
    { description: "", quantity: 0, unitPrice: 0 },
  ]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0]
  );

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [clientsRes, entriesRes] = await Promise.all([
        fetch("/api/clients"),
        fetch("/api/time-entries?isInvoiced=false"),
      ]);

      const clientsData = await clientsRes.json();
      const entriesData = await entriesRes.json();

      if (clientsData.success) {
        setClients(clientsData.data);
      }
      if (entriesData.success) {
        setTimeEntries(entriesData.data);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUnbilledHours = async () => {
    if (!selectedClient) return;

    const clientTimeEntries = timeEntries;
    const newItems: InvoiceItem[] = clientTimeEntries.map((entry) => ({
      description: entry.description,
      quantity: entry.hours,
      unitPrice: 0,
    }));

    setItems([...items, ...newItems]);
  };

  const handleUpdateItem = (index: number, field: string, value: any) => {
    const updatedItems = [...items];
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value,
    };
    setItems(updatedItems);
  };

  const handleAddItem = () => {
    setItems([
      ...items,
      { description: "", quantity: 0, unitPrice: 0 },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const calculateAmount = (quantity: number, unitPrice: number) => {
    return quantity * unitPrice;
  };

  const subtotal = items.reduce(
    (sum, item) => sum + calculateAmount(item.quantity, item.unitPrice),
    0
  );
  const total = subtotal;

  const handleSubmit = async (isSent: boolean) => {
    if (!selectedClient) {
      alert("고객을 선택해주세요");
      return;
    }

    const invoiceNumber = `INV-${Date.now()}`;
    const invoiceItems = items.map((item) => ({
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      amount: calculateAmount(item.quantity, item.unitPrice),
    }));

    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: selectedClient,
          number: invoiceNumber,
          subtotal,
          total,
          dueDate: new Date(dueDate).getTime(),
          items: invoiceItems,
          status: isSent ? "sent" : "draft",
        }),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/invoices");
      }
    } catch (error) {
      console.error("Failed to create invoice:", error);
      alert("인보이스 생성에 실패했습니다");
    }
  };

  if (loading) {
    return <div className="text-center py-12">로딩 중...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">새 인보이스</h1>
        <p className="text-gray-500 mt-2">새로운 인보이스를 생성하세요</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">인보이스 정보</h2>

            <div className="space-y-4">
              <div>
                <Label htmlFor="client">고객 *</Label>
                <Select value={selectedClient || ""} onValueChange={(value) => setSelectedClient(value || "")}>
                  <SelectTrigger>
                    <SelectValue placeholder="고객 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="dueDate">마감일</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">항목</h2>
              <Button
                size="sm"
                variant="outline"
                onClick={handleAddUnbilledHours}
              >
                미청구 시간 추가
              </Button>
            </div>

            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2 items-end">
                  <Input
                    placeholder="설명"
                    value={item.description}
                    onChange={(e) =>
                      handleUpdateItem(index, "description", e.target.value)
                    }
                    className="col-span-5"
                  />
                  <Input
                    type="number"
                    placeholder="수량"
                    step="0.25"
                    value={item.quantity}
                    onChange={(e) =>
                      handleUpdateItem(index, "quantity", parseFloat(e.target.value) || 0)
                    }
                    className="col-span-2"
                  />
                  <Input
                    type="number"
                    placeholder="단가"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) =>
                      handleUpdateItem(index, "unitPrice", parseFloat(e.target.value) || 0)
                    }
                    className="col-span-2"
                  />
                  <div className="col-span-2 text-right text-sm font-medium">
                    ₩{calculateAmount(item.quantity, item.unitPrice).toLocaleString()}
                  </div>
                  {items.length > 1 && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRemoveItem(index)}
                      className="col-span-1"
                    >
                      제거
                    </Button>
                  )}
                </div>
              ))}

              <Button
                size="sm"
                variant="outline"
                onClick={handleAddItem}
                className="w-full"
              >
                항목 추가
              </Button>
            </div>
          </Card>
        </div>

        <div>
          <Card className="p-6 sticky top-8">
            <h2 className="text-lg font-semibold mb-6">합계</h2>

            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">소계</span>
                <span className="font-semibold">
                  ₩{subtotal.toLocaleString()}
                </span>
              </div>
              <div className="border-t pt-4 flex justify-between text-lg font-bold">
                <span>총액</span>
                <span>₩{total.toLocaleString()}</span>
              </div>

              <div className="space-y-2 pt-4">
                <Button
                  onClick={() => handleSubmit(false)}
                  className="w-full"
                  variant="outline"
                >
                  초안 저장
                </Button>
                <Button
                  onClick={() => handleSubmit(true)}
                  className="w-full"
                >
                  저장 후 발송
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
