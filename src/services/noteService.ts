import { api } from "./api";
import { getAuth } from "../auth/storage";

async function authHeaders() {
  const { token } = await getAuth();
  return {
    Authorization: token ? `Bearer ${token}` : "",
  };
}

export async function fetchNotes(q?: string) {
  const headers = await authHeaders();
  const res = await api.get("/notes", {
    headers,
    params: q ? { q } : {},
  });
  return res.data;
}

export async function createNote(payload: {
  title: string;
  description?: string;
  fileUrl: string;
  tags?: string[];
}) {
  const headers = await authHeaders();
  const res = await api.post("/notes", payload, { headers });
  return res.data;
}

export async function deleteNote(id: string) {
  const headers = await authHeaders();
  const res = await api.delete(`/notes/${id}`, { headers });
  return res.data;
}
