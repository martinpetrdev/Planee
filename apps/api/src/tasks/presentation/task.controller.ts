import { Body, Controller, Post, SerializeOptions } from '@nestjs/common';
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
  TaskResponseSchema,
} from '@repo-shared/contracts';
import { User } from '@repo-shared/server-auth';

import { CreateTaskCommand } from '../application/commands/create-task.command.ts';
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
}
