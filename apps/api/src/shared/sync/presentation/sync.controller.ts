import { Body, Controller, Post, SerializeOptions } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@repo-libs/nestjs-scalar';
import {
  ApiVersion,
  type Sync,
  SyncResponseSchema,
  SyncSchema,
} from '@repo-shared/contracts';
import { User } from '@repo-shared/server-auth';

import { SyncCommand } from '../application/commands/sync.command.ts';
import { SyncCommandHandler } from '../application/handlers/sync.command-handler.ts';

@Controller({
  path: '/sync',
  version: ApiVersion.v1,
})
@ApiTags('sync')
export class SyncController {
  constructor(private readonly handler: SyncCommandHandler) {}

  @Post()
  @ApiOperation({
    summary: 'Applies and retrieves a diff',
  })
  @SerializeOptions({
    schema: SyncResponseSchema,
  })
  async post(
    @User('id') userId: string,
    @Body({ schema: SyncSchema }) dto: Sync,
  ) {
    return await this.handler.sync(
      new SyncCommand({
        userId,
        baseSeq: dto.baseSeq,
        clientId: dto.clientId,
        mutations: dto.mutations,
      }),
    );
  }
}
