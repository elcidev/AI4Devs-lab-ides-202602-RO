const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3010';

export function getApiBase(): string {
  return API_BASE.replace(/\/$/, '');
}

export function apiHeaders(extra?: HeadersInit): HeadersInit {
  const headers: Record<string, string> = {};
  const key = process.env.REACT_APP_RECRUITER_API_KEY;
  if (key) {
    headers.Authorization = `Bearer ${key}`;
  }
  if (extra) {
    return { ...headers, ...extra };
  }
  return headers;
}
