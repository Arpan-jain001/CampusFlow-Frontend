import { api } from "./api";
import { getAuth } from "../auth/storage";

async function authHeaders() {
  const { token } = await getAuth();
  return {
    Authorization: token ? `Bearer ${token}` : "",
  };
}

export async function fetchEvents(q?: string) {
  const headers = await authHeaders();
  const res = await api.get("/events", {
    headers,
    params: q ? { q } : {},
  });
  return res.data;
}

export async function createEvent(payload: {
  title: string;
  description?: string;
  type?: "exam" | "assignment" | "meetup" | "other";
  dateTime: string; // ISO string
  location?: string;
}) {
  const headers = await authHeaders();
  const res = await api.post("/events", payload, { headers });
  return res.data;
}

export async function deleteEvent(id: string) {
  const headers = await authHeaders();
  const res = await api.delete(`/events/${id}`, { headers });
  return res.data;
}
