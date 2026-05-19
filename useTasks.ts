import { useState, useEffect, useCallback } from 'react';
import { API_URL, MESSAGES } from '../utils/constants';
import type { Task, TaskFormData, UseTasksReturn } from '../types';

//  separaçao de responsabilidade

async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error ?? `HTTP ${response.status}`);
  }
  return response.status !== 204 ? response.json() : (null as T);
}

//  eliminaçao de codigos duplicados

async function submitTask(
  request: () => Promise<Task>,
  applyUpdate: (task: Task) => void,
  setError: (msg: string) => void,
  fallbackError: string
): Promise<boolean> {
  setError('');
  try {
    applyUpdate(await request());
    return true;
  } catch (err) {
    setError(err instanceof Error ? err.message : fallbackError);
    return false;
  }
}

//  hook

export function useTasks(): UseTasksReturn {
  const [tasks, setTasks]     = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setTasks(await apiRequest<Task[]>(API_URL));
    } catch (err) {
      setError(MESSAGES.ERROR_LOAD);
      console.error('Erro ao carregar tarefas:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback((taskData: TaskFormData) => {
    if (!taskData.title.trim()) { setError(MESSAGES.ERROR_EMPTY_TITLE); return Promise.resolve(false); }
    return submitTask(
      () => apiRequest<Task>(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...taskData, completed: false }),
      }),
      (task) => setTasks(prev => [...prev, task]),
      setError,
      MESSAGES.ERROR_CREATE
    );
  }, []);

  const updateTask = useCallback((id: number, taskData: TaskFormData) => {
    if (!taskData.title.trim()) { setError(MESSAGES.ERROR_EMPTY_TITLE); return Promise.resolve(false); }
    return submitTask(
      () => apiRequest<Task>(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData),
      }),
      (task) => setTasks(prev => prev.map(t => t.id === id ? task : t)),
      setError,
      MESSAGES.ERROR_UPDATE
    );
  }, []);

  const toggleTask = useCallback(async (id: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    try {
      await apiRequest(`${API_URL}/${id}/toggle`, { method: 'PATCH' });
    } catch (err) {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
      setError(MESSAGES.ERROR_UPDATE);
      console.error('Erro ao alternar tarefa:', err);
    }
  }, []);

  const deleteTask = useCallback(async (id: number) => {
    let snapshot: Task[] = [];
    setTasks(prev => { snapshot = prev; return prev.filter(t => t.id !== id); });
    try {
      await apiRequest(`${API_URL}/${id}`, { method: 'DELETE' });
    } catch (err) {
      setTasks(snapshot);
      setError(MESSAGES.ERROR_DELETE);
      console.error('Erro ao deletar tarefa:', err);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  return { tasks, loading, error, fetchTasks, createTask, updateTask, toggleTask, deleteTask };
}