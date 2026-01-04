import { api } from "./api";
import { getAuth } from "../auth/storage";

async function authHeaders() {
  const { token } = await getAuth();
  return {
    Authorization: token ? `Bearer ${token}` : "",
  };
}

export async function fetchActivity() {
  const headers = await authHeaders();
  const res = await api.get("/activity", { headers });
  return res.data;
}
