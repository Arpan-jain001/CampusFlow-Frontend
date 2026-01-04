import { api } from "./api";
import { getAuth } from "../auth/storage";

async function authHeaders() {
  const { token } = await getAuth();
  return {
    Authorization: token ? `Bearer ${token}` : "",
  };
}

export async function fetchMyTasks() {
  const headers = await authHeaders();
  const res = await api.get("/tasks", { headers });
  return res.data;
}

export async function createTask(payload: {
  title: string;
  description?: string;
  subject?: string;
  priority?: "low" | "medium" | "high";
  dueDate?: string;
}) {
  const headers = await authHeaders();
  const res = await api.post("/tasks", payload, { headers });
  return res.data;
}

export async function updateTask(id: string, payload: Partial<{
  title: string;
  description: string;
  subject: string;
  priority: "low" | "medium" | "high";
  status: "todo" | "in_progress" | "done";
  dueDate: string;
}>) {
  const headers = await authHeaders();
  const res = await api.patch(`/tasks/${id}`, payload, { headers });
  return res.data;
}

export async function deleteTask(id: string) {
  const headers = await authHeaders();
  const res = await api.delete(`/tasks/${id}`, { headers });
  return res.data;
}
