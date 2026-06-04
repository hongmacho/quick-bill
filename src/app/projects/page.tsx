"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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

interface Project {
  id: string;
  clientId: string;
  name: string;
  description: string | null;
  status: string;
  budget: number | null;
  createdAt: number;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState("all");
  const [formData, setFormData] = useState({
    clientId: "",
    name: "",
    description: "",
    budget: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [projectsRes, clientsRes] = await Promise.all([
        fetch("/api/projects"),
        fetch("/api/clients"),
      ]);

      const projectsData = await projectsRes.json();
      const clientsData = await clientsRes.json();

      if (projectsData.success) {
        setProjects(projectsData.data);
      }
      if (clientsData.success) {
        setClients(clientsData.data);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: formData.clientId,
          name: formData.name,
          description: formData.description || null,
          budget: formData.budget ? parseFloat(formData.budget) : null,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setProjects([...projects, data.data]);
        setFormData({ clientId: "", name: "", description: "", budget: "" });
        setIsOpen(false);
      }
    } catch (error) {
      console.error("Failed to create project:", error);
    }
  };

  if (loading) {
    return <div className="text-center py-12">로딩 중...</div>;
  }

  const filteredProjects =
    status === "all"
      ? projects
      : projects.filter((p) => p.status === status);

  const getStatusBadge = (projectStatus: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      active: "default",
      completed: "secondary",
      paused: "destructive",
    };
    const statusLabels: Record<string, string> = {
      active: "진행 중",
      completed: "완료",
      paused: "보류",
    };
    return (
      <Badge variant={variants[projectStatus] || "default"}>
        {statusLabels[projectStatus] || projectStatus}
      </Badge>
    );
  };

  const getClientName = (clientId: string) => {
    return clients.find((c) => c.id === clientId)?.name || "알 수 없음";
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">프로젝트</h1>
          <p className="text-gray-500 mt-2">모든 프로젝트를 관리하세요</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>새 프로젝트</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>새 프로젝트</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="clientId">고객 *</Label>
                <Select
                  value={formData.clientId || ""}
                  onValueChange={(value) =>
                    setFormData({ ...formData, clientId: value || "" })
                  }
                >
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
                <Label htmlFor="name">프로젝트명 *</Label>
                <Input
                  id="name"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>

              <div>
                <Label htmlFor="description">설명</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <div>
                <Label htmlFor="budget">예산</Label>
                <Input
                  id="budget"
                  type="number"
                  step="0.01"
                  value={formData.budget}
                  onChange={(e) =>
                    setFormData({ ...formData, budget: e.target.value })
                  }
                />
              </div>

              <Button type="submit" className="w-full">
                생성
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={status} onValueChange={setStatus}>
        <TabsList>
          <TabsTrigger value="all">전체</TabsTrigger>
          <TabsTrigger value="active">진행 중</TabsTrigger>
          <TabsTrigger value="completed">완료</TabsTrigger>
          <TabsTrigger value="paused">보류</TabsTrigger>
        </TabsList>

        <TabsContent value={status} className="mt-4">
          {filteredProjects.length === 0 ? (
            <Card className="p-12 text-center">
              <div className="text-gray-500">
                <p className="text-lg mb-2">프로젝트가 없습니다</p>
                <p className="text-sm">새 프로젝트를 생성해보세요</p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProjects.map((project) => (
                <Card key={project.id} className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold">{project.name}</h3>
                    {getStatusBadge(project.status)}
                  </div>
                  <p className="text-sm text-gray-600">
                    {getClientName(project.clientId)}
                  </p>
                  {project.description && (
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                      {project.description}
                    </p>
                  )}
                  {project.budget && (
                    <p className="text-sm text-gray-600 mt-2">
                      예산: ₩{project.budget.toLocaleString()}
                    </p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
