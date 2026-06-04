"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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

interface Project {
  id: string;
  name: string;
}

interface TimeEntry {
  id: string;
  projectId: string;
  description: string;
  hours: number;
  date: number;
  isInvoiced: number;
  createdAt: number;
}

export default function TimeEntriesPage() {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [formData, setFormData] = useState({
    projectId: "",
    description: "",
    hours: "",
    date: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const fetchData = async () => {
    try {
      const [entriesRes, projectsRes] = await Promise.all([
        fetch("/api/time-entries"),
        fetch("/api/projects"),
      ]);

      const entriesData = await entriesRes.json();
      const projectsData = await projectsRes.json();

      if (entriesData.success) {
        setEntries(entriesData.data);
      }
      if (projectsData.success) {
        setProjects(projectsData.data);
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
      const res = await fetch("/api/time-entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: formData.projectId,
          description: formData.description,
          hours: parseFloat(formData.hours),
          date: new Date(formData.date).getTime(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setEntries([...entries, data.data]);
        setFormData({
          projectId: "",
          description: "",
          hours: "",
          date: new Date().toISOString().split("T")[0],
        });
        setIsOpen(false);
      }
    } catch (error) {
      console.error("Failed to create time entry:", error);
    }
  };

  const handleAddTimer = async () => {
    const hours = (timerSeconds / 3600).toFixed(2);
    setFormData({
      ...formData,
      hours,
    });
    setTimerSeconds(0);
    setIsTimerRunning(false);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const getProjectName = (projectId: string) => {
    return projects.find((p) => p.id === projectId)?.name || "알 수 없음";
  };

  const groupedEntries = entries.reduce(
    (acc, entry) => {
      const date = new Date(entry.date).toLocaleDateString("ko-KR");
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(entry);
      return acc;
    },
    {} as Record<string, TimeEntry[]>
  );

  if (loading) {
    return <div className="text-center py-12">로딩 중...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">시간 기록</h1>
          <p className="text-gray-500 mt-2">프로젝트별 작업 시간을 기록하세요</p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>시간 기록 추가</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>시간 기록 추가</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              {/* Timer Widget */}
              <Card className="p-6 bg-slate-100">
                <div className="text-center">
                  <div className="text-4xl font-mono font-bold mb-4">
                    {formatTime(timerSeconds)}
                  </div>
                  <div className="flex gap-2 justify-center">
                    <Button
                      size="sm"
                      onClick={() => setIsTimerRunning(!isTimerRunning)}
                    >
                      {isTimerRunning ? "정지" : "시작"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setTimerSeconds(0)}
                    >
                      초기화
                    </Button>
                    {timerSeconds > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleAddTimer}
                      >
                        추가
                      </Button>
                    )}
                  </div>
                </div>
              </Card>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="projectId">프로젝트 *</Label>
                  <Select
                    value={formData.projectId || ""}
                    onValueChange={(value) =>
                      setFormData({ ...formData, projectId: value || "" })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="프로젝트 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">설명 *</Label>
                  <Input
                    id="description"
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="hours">시간 *</Label>
                  <Input
                    id="hours"
                    type="number"
                    step="0.25"
                    required
                    value={formData.hours}
                    onChange={(e) =>
                      setFormData({ ...formData, hours: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="date">날짜 *</Label>
                  <Input
                    id="date"
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                  />
                </div>

                <Button type="submit" className="w-full">
                  저장
                </Button>
              </form>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {entries.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="text-gray-500">
            <p className="text-lg mb-2">아직 기록된 시간이 없습니다</p>
            <p className="text-sm">첫 시간 기록을 추가해보세요</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedEntries)
            .sort()
            .reverse()
            .map(([date, dateEntries]) => (
              <div key={date}>
                <h2 className="text-lg font-semibold mb-3">{date}</h2>
                <Card className="overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold">
                          프로젝트
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">
                          설명
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">
                          시간
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold">
                          상태
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {dateEntries.map((entry) => (
                        <tr key={entry.id} className="border-b hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm">
                            {getProjectName(entry.projectId)}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {entry.description}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {entry.hours}시간
                          </td>
                          <td className="px-6 py-4">
                            <Badge
                              variant={
                                entry.isInvoiced ? "default" : "secondary"
                              }
                            >
                              {entry.isInvoiced ? "청구됨" : "미청구"}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
