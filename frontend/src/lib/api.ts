import { useCallback } from 'react';
import { useAuth } from '@clerk/react';

export const BACKEND = import.meta.env.REACT_APP_BACKEND_URL as string;

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function useApi() {
  const { getToken } = useAuth();
  return useCallback(
    async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
      const token = await getToken();
      const res = await fetch(`${BACKEND}/api${path}`, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(init.headers ?? {}),
        },
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detail = typeof body.detail === 'string' ? body.detail : 'Something went wrong. Please try again.';
        throw new ApiError(res.status, detail);
      }
      return body as T;
    },
    [getToken],
  );
}

export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
