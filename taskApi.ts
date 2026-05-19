import { API_URL } from '../utils/constants';
import type { Task, TaskFormData } from '../types';

//  funçao generica

async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error ?? `HTTP ${response.status}`);
  }
  return response.status !== 204 ? response.json() : (null as T);
}

//  requets 

export const fetchAllTasks = (signal?: AbortSignal) =>
  apiRequest<Task[]>(API_URL, { signal });

export const createTaskRequest = (taskData: TaskFormData) =>
  apiRequest<Task>(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...taskData, completed: false }),
  });

export const updateTaskRequest = (id: number, taskData: TaskFormData) =>
  apiRequest<Task>(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskData),
  });

export const toggleTaskRequest = (id: number) =>
  apiRequest<Task>(`${API_URL}/${id}/toggle`, { method: 'PATCH' });

export const deleteTaskRequest = (id: number) =>
  apiRequest<void>(`${API_URL}/${id}`, { method: 'DELETE' });