// @ai/assisted(Claude Opus 5.6): Ported the author's day grouping from the previous app version to local tasks and sorted them by due date.

import { DateTime } from 'luxon';

import type { ITaskRepositoryItem } from '@/repositories/TaskRepository.ts';

export function groupTasksByDay(
  tasks: ITaskRepositoryItem[],
  now = DateTime.now(),
) {
  const days = new Map<string, ITaskRepositoryItem[]>();

  const sorted = [...tasks].sort(
    (a, b) => Date.parse(a.dueDate) - Date.parse(b.dueDate),
  );

  for (const task of sorted) {
    const dueDate = DateTime.fromISO(task.dueDate);
    const title = dueDate.hasSame(now, 'day')
      ? 'Today'
      : dueDate.toFormat('dd. MM. yyyy');

    days.set(title, [...(days.get(title) ?? []), task]);
  }

  return [...days].map(([title, dayTasks]) => ({ title, tasks: dayTasks }));
}
