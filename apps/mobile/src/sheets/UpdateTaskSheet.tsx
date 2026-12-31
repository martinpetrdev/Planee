import {
  CreateTask,
  TaskPriority,
  UpdateTaskSchema,
} from '@repo-shared/contracts';
import {
  BottomSheet,
  Button,
  ButtonState,
  DateTimeInput,
  FlexContainer,
  Input,
  SegmentedButton,
  Spacer,
  Text,
  useForm,
} from '@repo-shared/mobile-ui';
import { DateTime } from 'luxon';
import { ReactNode, useCallback, useState } from 'react';
import z from 'zod';

import { DeleteTaskButton } from '@/components/tasks/DeleteTaskButton.tsx';
import { useTaskManager } from '@/logic/tasks/TaskManager.tsx';
import { ITaskRepositoryItem } from '@/repositories/TaskRepository.ts';

interface IUpdateTaskSheetProps {
  trigger: (open: () => void) => ReactNode | ReactNode[];
  task: ITaskRepositoryItem;
}

const UpdateTaskFormSchema = UpdateTaskSchema.pick({
  title: true,
  priority: true,
})
  .extend({
    hours: z.string(),
    minutes: z.string(),
    date: z.iso.date('Pick a date'),
    time: z.iso.time('Pick a time'),
  })
  .transform(({ hours, minutes, date, time, ...rest }) => ({
    ...rest,
    expectedDurationSeconds: Number(hours) * 3600 + Number(minutes) * 60,
    dueDate: DateTime.fromISO(`${date}T${time}`).toUTC().toISO()!,
  }))
  .pipe(UpdateTaskSchema);

// @ai/assisted(Claude Opus 5.6): Fixed the initial due time carrying a UTC offset, which shifted it across DST and failed validation.
export function UpdateTaskSheet(props: IUpdateTaskSheetProps) {
  const [open, setOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const taskManager = useTaskManager();
  const form = useForm(UpdateTaskFormSchema, {
    title: props.task.title,
    date: DateTime.fromISO(props.task.dueDate).toISODate() ?? '',
    time: DateTime.fromISO(props.task.dueDate).toFormat('HH:mm'),
    hours: Math.floor(
      Math.floor(props.task.expectedDurationSeconds / 60) / 60,
    ).toString(),
    minutes: Math.floor(
      Math.floor(props.task.expectedDurationSeconds / 60) % 60,
    ).toString(),
    priority: props.task.priority as TaskPriority,
  });

  const close = useCallback(() => {
    if (isUpdating) return;

    setIsUpdating(false);
    setIsSuccess(false);
    setOpen(false);
    form.reset();
  }, [form, isUpdating]);

  const update = useCallback(
    async (data: CreateTask) => {
      setIsUpdating(true);

      await taskManager.update(props.task.id, data);

      setIsUpdating(false);
      setIsSuccess(true);

      setTimeout(() => close(), 500);
    },
    [close, taskManager, props],
  );

  return (
    <>
      {props.trigger(() => setOpen(true))}
      <BottomSheet isOpen={open} onClose={() => close()}>
        <FlexContainer
          direction={'column'}
          padding={24}
          paddingTop={0}
          paddingBottom={8}
          gap={16}
        >
          <Text secondaryFont typography="titleLarge">
            {props.task.title}
          </Text>
          <Input
            label={'What needs to be done?'}
            state={form.states.title}
            error={form.errors.title?.join(', ')}
          />
          <FlexContainer direction={'column'} gap={4}>
            <Text>Due</Text>
            <FlexContainer direction={'row'} gap={16}>
              <DateTimeInput
                type={'date'}
                label={'Date'}
                state={form.states.date}
                weight={2}
                error={form.errors.date?.join(', ')}
              />
              <DateTimeInput
                type={'time'}
                label={'Time'}
                state={form.states.time}
                weight={2}
                error={form.errors.time?.join(', ')}
              />
            </FlexContainer>
          </FlexContainer>
          <FlexContainer direction={'column'} gap={4}>
            <Text>Expected duration</Text>
            <FlexContainer direction={'row'} gap={16}>
              <Input
                label={'Hours'}
                format={'number'}
                weight={2}
                state={form.states.hours}
                error={form.errors.hours?.join(', ')}
              />
              <Input
                label={'Minutes'}
                format={'number'}
                weight={2}
                state={form.states.minutes}
                error={form.errors.minutes?.join(', ')}
              />
            </FlexContainer>
          </FlexContainer>
          <FlexContainer direction={'column'} gap={4}>
            <Text>Priority</Text>
            <SegmentedButton
              items={Object.entries(TaskPriority).map(([k, v]) => ({
                label: k,
                value: v,
              }))}
              state={form.states.priority}
            />
          </FlexContainer>
          <FlexContainer direction={'row'} gap={8}>
            <DeleteTaskButton task={props.task} />
            <Spacer />
            <Button variant={'text'} onPress={() => setOpen(false)}>
              <Text>Cancel</Text>
            </Button>
            <Button
              onPress={() => form.submit((data) => update(data))}
              state={
                isUpdating
                  ? ButtonState.Loading
                  : isSuccess
                    ? ButtonState.Success
                    : ButtonState.Normal
              }
            >
              <Text>Save</Text>
            </Button>
          </FlexContainer>
        </FlexContainer>
      </BottomSheet>
    </>
  );
}
