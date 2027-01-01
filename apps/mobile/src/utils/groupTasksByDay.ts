// @ai/assisted(Claude Opus 5.6): Ported the author's day grouping from the previous app version to local tasks, keeping the order the caller sorted them in.

import { DateTime } from 'luxon';

import type { ITaskRepositoryItem } from '@/repositories/TaskRepository.ts';

export function groupTasksByDay(
  tasks: ITaskRepositoryItem[],
  now = DateTime.now(),
) {
  const days = new Map<string, ITaskRepositoryItem[]>();

  for (const task of tasks) {
    const dueDate = DateTime.fromISO(task.dueDate);
    const title = dueDate.hasSame(now, 'day')
      ? 'Today'
      : dueDate.toFormat('dd. MM. yyyy');

    days.set(title, [...(days.get(title) ?? []), task]);
  }

  return [...days].map(([title, dayTasks]) => ({ title, tasks: dayTasks }));
}
