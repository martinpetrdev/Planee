import { useReactiveRepository } from '@repo-shared/client-repos';
import { TaskPriority } from '@repo-shared/contracts';
import {
  Badge,
  Card,
  FlexContainer,
  getSegmentShape,
  LazyList,
  Text,
  useColorTheme,
} from '@repo-shared/mobile-ui';
import { DateTime, Duration } from 'luxon';
import { type ComponentProps, useMemo } from 'react';

import { TaskCompletionCheckbox } from '@/components/tasks/TaskCompletionCheckbox.tsx';
import {
  ITaskRepositoryItem,
  TaskRepository,
} from '@/repositories/TaskRepository.ts';
import { UpdateTaskSheet } from '@/sheets/UpdateTaskSheet.tsx';
import { groupTasksByDay } from '@/utils/groupTasksByDay.ts';

interface ITaskListProps {
  typeFilter: 'completed' | 'upcoming';
  sorting: 'asc' | 'desc';
}

// @ai/assisted(Claude Opus 5.6): Flattened the day groups into header and task rows, so the grouped list still renders lazily.
export function TaskList(props: ITaskListProps) {
  const repository = useReactiveRepository(TaskRepository);
  const rows = useMemo(
    () =>
      getRows(
        repository.data
          .filter(filterTasks(props.typeFilter))
          .sort(sortTasks(props.sorting)),
      ),
    [repository.data, props.typeFilter, props.sorting],
  );

  // TODO: Add skeleton/spinner
  if (repository.isInitialLoading) return <Text>Loading...</Text>;

  return (
    <LazyList
      data={rows}
      keyExtractor={getRowKey}
      renderItem={renderRow}
      gap={2}
      cornerRadius={16}
      fadeBottom
    />
  );
}

function filterTasks(type: 'completed' | 'upcoming') {
  return (task: ITaskRepositoryItem) => {
    if (type === 'completed') return task.completedAt !== null;
    if (type === 'upcoming') return task.completedAt === null; // TODO: Filter out overdue
  };
}

// @ai/assisted(Claude Opus 5.6): Made the comparator return 0 for equal due dates, so tied tasks keep a stable order.
function sortTasks(dateSorting: 'asc' | 'desc') {
  return (a: ITaskRepositoryItem, b: ITaskRepositoryItem) =>
    (Date.parse(a.dueDate) - Date.parse(b.dueDate)) *
    (dateSorting === 'asc' ? 1 : -1);
}

type TaskListRow = { title: string } | ITaskItemProps;

// @ai/created(Claude Opus 5.6): Turns each day group into a header row followed by its tasks, with corners rounded per group.
function getRows(tasks: ITaskRepositoryItem[]): TaskListRow[] {
  return groupTasksByDay(tasks).flatMap((group) => [
    { title: group.title },
    ...group.tasks.map((task, index) => ({
      task,
      shape: getSegmentShape(index, group.tasks.length),
    })),
  ]);
}

function getRowKey(row: TaskListRow) {
  return 'task' in row ? row.task.id : row.title;
}

// @ai/created(Claude Opus 5.6): Renders a day header or a task depending on the row.
function renderRow(row: TaskListRow) {
  if ('task' in row) return <TaskItem {...row} />;

  return (
    <Text typography={'titleSmall'} paddingTop={16} paddingBottom={8}>
      {row.title}
    </Text>
  );
}

interface ITaskItemProps {
  task: ITaskRepositoryItem;
  shape: ComponentProps<typeof Card>['shape'];
}

// @ai/assisted(Claude Opus 5.5, Claude Opus 5.6): Forwarded the segment shape from the list and ported the author's previous task card (checkbox, due date, duration, priority badge) to the mobile-ui wrappers.
function TaskItem(props: ITaskItemProps) {
  const colorTheme = useColorTheme();

  return (
    <UpdateTaskSheet
      trigger={(openUpdateTaskSheet) => (
        <Card
          shape={props.shape}
          padding={12}
          paddingLeft={4}
          paddingRight={16}
          onClick={() => openUpdateTaskSheet()}
        >
          <FlexContainer direction={'row'} alignmentY={'center'} gap={4}>
            <TaskCompletionCheckbox task={props.task} />

            <FlexContainer direction={'column'} containerFill={'width'} gap={2}>
              <Text typography={'bodyLarge'}>{props.task.title}</Text>
              <FlexContainer direction={'row'} alignmentY={'center'} gap={8}>
                <Text
                  typography={'bodyMedium'}
                  color={colorTheme.onSurfaceVariant}
                >
                  {`${getFormattedDueTime(props.task)} · ${getFormattedDuration(props.task)}`}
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
      )}
      task={props.task}
    />
  );
}

// @ai/created(Claude Opus 5.6): Formats the due date as a time, the day is in the group header.
function getFormattedDueTime(task: ITaskRepositoryItem) {
  return DateTime.fromISO(task.dueDate).toFormat('HH:mm');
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
