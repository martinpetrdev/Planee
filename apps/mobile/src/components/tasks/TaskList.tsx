import { useReactiveRepository } from '@repo-shared/client-repos';
import { TaskPriority } from '@repo-shared/contracts';
import {
  Badge,
  Card,
  Checkbox,
  FlexContainer,
  getSegmentShape,
  LazyList,
  Text,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import { DateTime, Duration } from 'luxon';
import { type ComponentProps, useCallback } from 'react';

import {
  ITaskRepositoryItem,
  TaskRepository,
} from '@/repositories/TaskRepository.ts';

export function TaskList() {
  const repository = useReactiveRepository(TaskRepository);
  const count = repository.data.length;

  const renderItem = useCallback(
    (task: ITaskRepositoryItem, index: number) => (
      <TaskItem task={task} shape={getSegmentShape(index, count)} />
    ),
    [count],
  );

  // TODO: Add skeleton/spinner
  if (repository.isInitialLoading) return <Text>Loading...</Text>;

  return (
    <LazyList
      data={repository.data}
      keyExtractor={getTaskKey}
      renderItem={renderItem}
      gap={2}
      cornerRadius={16}
      fadeBottom
    />
  );
}

function getTaskKey(task: ITaskRepositoryItem) {
  return task.id;
}

interface ITaskItemProps {
  task: ITaskRepositoryItem;
  shape: ComponentProps<typeof Card>['shape'];
}

// @ai/assisted(Claude Opus 5.5, Claude Opus 5.6): Forwarded the segment shape from the list and ported the author's previous task card (checkbox, due date, duration, priority badge) to the mobile-ui wrappers.
function TaskItem(props: ITaskItemProps) {
  const colorTheme = useColorTheme();

  return (
    <Card shape={props.shape} padding={12} paddingLeft={4} paddingRight={16}>
      <FlexContainer direction={'row'} alignmentY={'center'} gap={4}>
        <Checkbox checked={props.task.completedAt !== null} />

        <FlexContainer direction={'column'} containerFill={'width'} gap={2}>
          <Text typography={'bodyLarge'}>{props.task.title}</Text>
          <FlexContainer direction={'row'} alignmentY={'center'} gap={8}>
            <Text typography={'bodyMedium'} color={colorTheme.onSurfaceVariant}>
              {`${getFormattedDueDate(props.task)} · ${getFormattedDuration(props.task)}`}
            </Text>
            {props.task.priority === TaskPriority.Low && (
              <Badge label={'Low priority'} color={'secondary'} />
            )}
            {props.task.priority === TaskPriority.High && (
              <Badge label={'High priority'} color={'red'} />
            )}
          </FlexContainer>
        </FlexContainer>
      </FlexContainer>
    </Card>
  );
}

// @ai/created(Claude Opus 5.6): Formats the due date as a time for tasks due today and as a date otherwise.
function getFormattedDueDate(task: ITaskRepositoryItem) {
  const dueDate = DateTime.fromISO(task.dueDate);

  return dueDate.toFormat(
    dueDate.hasSame(DateTime.now(), 'day') ? 'HH:mm' : 'dd. MM. yyyy',
  );
}

// @ai/assisted(Claude Opus 5.6): Moved the author's duration label from the previous task card into a helper.
function getFormattedDuration(task: ITaskRepositoryItem) {
  const duration = Duration.fromObject({
    seconds: task.expectedDurationSeconds,
  });

  return duration.toFormat(
    duration.as('hours') >= 1 ? "h'h' m'min'" : "m'min'",
  );
}
