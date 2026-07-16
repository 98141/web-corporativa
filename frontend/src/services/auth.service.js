import api from "./api";

export async function loginRequest(email, password) {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
}

export async function meRequest(options = {}) {
  const { data } = await api.get("/auth/me", options);
  return data;
}
