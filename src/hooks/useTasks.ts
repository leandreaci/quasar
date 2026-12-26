import { useCallback, useEffect, useRef, useState } from 'react';
import { TASKS_CHANGED, TASKS_STORAGE_KEY, taskService } from '../services/taskService';
import type { Task, TaskStatus } from '../types/task';
import { localDay } from '../utils/format';

/** Tarefas sempre atualizadas: mudanças nesta tela, em outras abas e na virada do dia. */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const pendingMoves = useRef(0);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let active = true;
    taskService.getTasks()
      .then((data) => {
        // Com um movimento em curso, a leitura estaria defasada; ele recarrega ao terminar.
        if (!active || pendingMoves.current > 0) return;
        setTasks(data);
        setStatus('ready');
      })
      .catch((e) => {
        console.error('Error fetching tasks:', e);
        if (active) setStatus('error');
      });
    return () => { active = false; };
  }, [reloadKey]);

  useEffect(() => {
    let day = localDay();
    const onStorage = (e: StorageEvent) => { if (e.key === TASKS_STORAGE_KEY) reload(); };
    const checkDay = () => {
      if (day === localDay()) return;
      day = localDay();
      reload();
    };
    const timer = setInterval(checkDay, 60_000);
    window.addEventListener(TASKS_CHANGED, reload);
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', checkDay);
    return () => {
      clearInterval(timer);
      window.removeEventListener(TASKS_CHANGED, reload);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', checkDay);
    };
  }, [reload]);

  /** Move na tela na hora e salva em seguida; se falhar, a releitura desfaz. */
  const moveTask = async (id: string, next: TaskStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: next, completedOn: next === 'done' ? localDay() : undefined } : t)));
    pendingMoves.current += 1;
    try {
      await taskService.moveTask(id, next);
    } finally {
      pendingMoves.current -= 1;
      reload();
    }
  };

  return { tasks, status, reload, moveTask };
}
