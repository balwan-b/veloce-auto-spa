import { useAuth } from "@clerk/nextjs";
import { useCallback } from "react";
import type { ApiResponse } from "@veloce/shared";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

async function readErrorMessage(response: Response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    const errorData = (await response.json()) as ApiResponse<unknown>;
    if (!errorData.success) {
      return errorData.error.message || `HTTP Error: ${response.status}`;
    }

    return `HTTP Error: ${response.status}`;
  }

  const text = await response.text();
  return text || `HTTP Error: ${response.status}`;
}

/**
 * API client hook for making authenticated requests
 * Usage: const { apiCall } = useApi(); const data = await apiCall("GET", "/services");
 */
export function useApi() {
  const { getToken } = useAuth();

  const apiCall = useCallback(
    async <T>(
      method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
      path: string,
      body?: unknown
    ): Promise<T> => {
      try {
        const token = await getToken();

        const headers: HeadersInit = {
          "Content-Type": "application/json",
        };

        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        const options: RequestInit = {
          method,
          headers,
        };

        if (body && (method === "POST" || method === "PATCH" || method === "PUT")) {
          options.body = JSON.stringify(body);
        }

        const response = await fetch(`${API_URL}${path}`, options);

        if (!response.ok) {
          throw new Error(await readErrorMessage(response));
        }

        const data: ApiResponse<T> = await response.json();

        if (!data.success) {
          throw new Error(data.error?.message || "API Error");
        }

        return data.data as T;
      } catch (error) {
        console.error(`[API Error] ${method} ${path}:`, error);

        if (error instanceof TypeError) {
          throw new Error(
            "Could not reach the API server. Make sure the backend is running on port 3001."
          );
        }

        throw error;
      }
    },
    [getToken]
  );

  return { apiCall };
}

/**
 * Static API client for server-side operations
 */
export async function serverApi<T>(
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE",
  path: string,
  body?: unknown,
  token?: string
): Promise<T> {
  try {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const options: RequestInit = {
      method,
      headers,
    };

    if (body && (method === "POST" || method === "PATCH" || method === "PUT")) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${path}`, options);

    if (!response.ok) {
      throw new Error(await readErrorMessage(response));
    }

    const data: ApiResponse<T> = await response.json();

    if (!data.success) {
      throw new Error(data.error?.message || "API Error");
    }

    return data.data as T;
  } catch (error) {
    console.error(`[API Error] ${method} ${path}:`, error);

    if (error instanceof TypeError) {
      throw new Error(
        "Could not reach the API server. Make sure the backend is running on port 3001."
      );
    }

    throw error;
  }
}
