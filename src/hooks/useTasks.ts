import { useCallback, useEffect, useRef, useState } from 'react';
import { TASKS_CHANGED, taskService } from '../services/taskService';
import type { Task, TaskStatus } from '../types/task';
import { localDay } from '../utils/format';

const REFRESH_INTERVAL = 60_000;

/** Tarefas atualizadas a cada mudança nesta tela e, a cada minuto, com o que a equipe mudou. */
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
        // Uma falha na atualização automática não apaga o quadro que já está na tela.
        if (active) setStatus((s) => (s === 'ready' ? s : 'error'));
      });
    return () => { active = false; };
  }, [reloadKey]);

  useEffect(() => {
    const refresh = () => { if (document.visibilityState === 'visible') reload(); };
    const timer = setInterval(refresh, REFRESH_INTERVAL);
    window.addEventListener(TASKS_CHANGED, reload);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener(TASKS_CHANGED, reload);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [reload]);

  /** Move na tela na hora e salva em seguida; se falhar, volta para onde estava. */
  const moveTask = async (id: string, next: TaskStatus) => {
    const previous = tasks.find((t) => t.id === id);
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: next, completedOn: next === 'done' ? localDay() : undefined } : t)));
    pendingMoves.current += 1;
    try {
      await taskService.moveTask(id, next);
    } catch (e) {
      if (previous) setTasks((prev) => prev.map((t) => (t.id === id ? previous : t)));
      throw e;
    } finally {
      pendingMoves.current -= 1;
      reload();
    }
  };

  return { tasks, status, reload, moveTask };
}
