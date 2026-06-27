import { AuthSessionResponse, CreateTaskInput, OverviewResponse, TaskListResponse } from "./types";

const request = async <T>(path: string, init?: RequestInit, token?: string): Promise<T> => {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...init
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Request failed");
  }

  return response.json() as Promise<T>;
};

export const getOverview = (): Promise<OverviewResponse> => request("/api/overview");

export const getTasks = (): Promise<TaskListResponse> => request("/api/tasks");

export const login = (username: string, password: string) =>
  request<{ token: string; role: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password })
  });

export const getSession = (token: string) =>
  request<AuthSessionResponse>("/api/auth/session", undefined, token);

export const createTask = (input: CreateTaskInput, token: string) =>
  request("/api/tasks", {
    method: "POST",
    body: JSON.stringify(input)
  }, token);
