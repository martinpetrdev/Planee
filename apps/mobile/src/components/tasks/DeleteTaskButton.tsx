import {
  Button,
  ButtonState,
  Dialog,
  IconWrapper,
  Text,
} from '@repo-shared/mobile-ui';
import { IconTrash } from '@tabler/icons-react-native';
import { useCallback, useState } from 'react';

import { useTaskManager } from '@/logic/tasks/TaskManager.tsx';
import { ITaskRepositoryItem } from '@/repositories/TaskRepository.ts';

interface IDeleteTaskButtonProps {
  task: ITaskRepositoryItem;
}

export function DeleteTaskButton(props: IDeleteTaskButtonProps) {
  const taskManager = useTaskManager();

  const [isDeleting, setIsDeleting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const deleteTask = useCallback(
    async (close: () => void) => {
      setIsDeleting(true);

      await taskManager.remove(props.task.id);

      setIsDeleting(false);
      setIsSuccess(true);

      setTimeout(() => close(), 500);
    },
    [props.task, taskManager],
  );

  return (
    <Dialog
      title={'Are you sure?'}
      body={
        <Text>
          Are you sure you want to delete the task '{props.task.title}'? This
          action cannot be undone.
        </Text>
      }
      dismissButton={(close) => (
        <Button variant="text" onPress={() => close()}>
          <Text>Cancel</Text>
        </Button>
      )}
      confirmButton={(close) => (
        <Button
          variant={'danger'}
          onPress={() => deleteTask(close)}
          state={
            isDeleting
              ? ButtonState.Loading
              : isSuccess
                ? ButtonState.Success
                : ButtonState.Normal
          }
        >
          <Text>Confirm</Text>
        </Button>
      )}
      trigger={(openConfirmationDialog) => (
        <Button variant={'danger'} onPress={() => openConfirmationDialog()}>
          <IconWrapper icon={IconTrash} />
        </Button>
      )}
    />
  );
}
