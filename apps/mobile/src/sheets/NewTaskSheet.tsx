import {
  CreateTask,
  CreateTaskSchema,
  TaskPriority,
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

import { useTaskManager } from '@/logic/tasks/TaskManager.tsx';

interface INewTaskSheetProps {
  trigger: (open: () => void) => ReactNode | ReactNode[];
}

const NewTaskFormSchema = CreateTaskSchema.pick({ title: true, priority: true })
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
  .pipe(CreateTaskSchema);

export function NewTaskSheet(props: INewTaskSheetProps) {
  const [open, setOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const taskManager = useTaskManager();
  const form = useForm(NewTaskFormSchema, {
    title: '',
    date: '',
    time: '',
    hours: '',
    minutes: '',
    priority: TaskPriority.Medium,
  });

  const close = useCallback(() => {
    if (isCreating) return;

    setIsCreating(false);
    setIsSuccess(false);
    setOpen(false);
    form.reset();
  }, [form, isCreating]);

  const create = useCallback(
    async (data: CreateTask) => {
      setIsCreating(true);

      await taskManager.create(data);

      setIsCreating(false);
      setIsSuccess(true);

      setTimeout(() => close(), 500);
    },
    [close, taskManager],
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
            New task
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
            <Spacer />
            <Button variant={'text'} onPress={() => setOpen(false)}>
              <Text>Cancel</Text>
            </Button>
            <Button
              onPress={() => form.submit((data) => create(data))}
              state={
                isCreating
                  ? ButtonState.Loading
                  : isSuccess
                    ? ButtonState.Success
                    : ButtonState.Normal
              }
            >
              <Text>Create</Text>
            </Button>
          </FlexContainer>
        </FlexContainer>
      </BottomSheet>
    </>
  );
}
