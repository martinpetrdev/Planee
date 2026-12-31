import {
  Body,
  Controller,
  Delete,
  Param,
  Post,
  Put,
  SerializeOptions,
} from '@nestjs/common';
import {
  ApiAuthErrorResponses,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@repo-libs/nestjs-scalar';
import {
  ApiVersion,
  type CreateTask,
  CreateTaskSchema,
  type SetTaskCompletion,
  SetTaskCompletionSchema,
  TaskResponseSchema,
  type UpdateTask,
  UpdateTaskSchema,
} from '@repo-shared/contracts';
import { User } from '@repo-shared/server-auth';
import { z } from 'zod';

import { CreateTaskCommand } from '../application/commands/create-task.command.ts';
import { DeleteTaskCommand } from '../application/commands/delete-task.command.ts';
import { SetTaskCompletionCommand } from '../application/commands/set-task-completion.command.ts';
import { UpdateTaskCommand } from '../application/commands/update-task.command.ts';
import { TaskCommandHandler } from '../application/handlers/task.command-handler.ts';

@Controller({
  path: 'tasks',
  version: ApiVersion.v1,
})
@ApiTags('tasks')
export class TaskController {
  constructor(private readonly handler: TaskCommandHandler) {}

  @Post()
  @ApiOperation({ summary: 'Create task' })
  @ApiAuthErrorResponses()
  @ApiOkResponse({
    standardSchema: TaskResponseSchema,
  })
  @SerializeOptions({ schema: TaskResponseSchema })
  public async create(
    @User('id') userId: string,
    @Body({ schema: CreateTaskSchema }) dto: CreateTask,
  ) {
    return await this.handler.handleCreate(
      new CreateTaskCommand({
        ...dto,
        userId,
        clientId: null,
      }),
    );
  }

  @Put('/:id')
  @ApiOperation({ summary: 'Update task' })
  @ApiAuthErrorResponses()
  @ApiOkResponse({
    standardSchema: TaskResponseSchema,
  })
  @SerializeOptions({ schema: TaskResponseSchema })
  public async update(
    @User('id') userId: string,
    @Param('id') id: string,
    @Body({ schema: UpdateTaskSchema }) dto: UpdateTask,
  ) {
    return await this.handler.handleUpdate(
      new UpdateTaskCommand({
        ...dto,
        id,
        userId,
        clientId: null,
      }),
    );
  }

  @Post('/:id/completion')
  @ApiOperation({ summary: 'Set task completion' })
  @ApiAuthErrorResponses()
  @ApiOkResponse({
    standardSchema: TaskResponseSchema,
  })
  @SerializeOptions({ schema: TaskResponseSchema })
  public async setCompletion(
    @User('id') userId: string,
    @Param('id') id: string,
    @Body({ schema: SetTaskCompletionSchema }) dto: SetTaskCompletion,
  ) {
    return await this.handler.handleSetCompletion(
      new SetTaskCompletionCommand({
        ...dto,
        id,
        userId,
        clientId: null,
      }),
    );
  }

  @Delete('/:id')
  @ApiOperation({ summary: 'Delete task' })
  @ApiAuthErrorResponses()
  @ApiOkResponse()
  @SerializeOptions({ schema: z.void() })
  public async delete(@User('id') userId: string, @Param('id') taskId: string) {
    return await this.handler.handleDelete(
      new DeleteTaskCommand({
        id: taskId,
        userId,
        clientId: null,
      }),
    );
  }
}
