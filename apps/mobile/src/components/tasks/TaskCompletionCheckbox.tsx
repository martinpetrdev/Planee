import { Checkbox } from '@repo-shared/mobile-ui';
import { useCallback } from 'react';

import { useTaskManager } from '@/logic/tasks/TaskManager.tsx';
import { ITaskRepositoryItem } from '@/repositories/TaskRepository';

interface ITaskCompletionCheckboxProps {
  task: ITaskRepositoryItem;
}

export function TaskCompletionCheckbox(props: ITaskCompletionCheckboxProps) {
  const taskManager = useTaskManager();

  const setTaskCompletion = useCallback(
    async (completed: boolean) => {
      await taskManager.setCompletion(props.task.id, completed);
    },
    [props.task, taskManager],
  );

  return (
    <Checkbox
      checked={props.task.completedAt !== null}
      onCheckedChange={(value) => setTaskCompletion(value)}
    />
  );
}
