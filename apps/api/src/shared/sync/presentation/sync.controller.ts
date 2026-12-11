import { Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@repo-libs/nestjs-scalar';
import { ApiVersion } from '@repo-shared/contracts';
import { PatchBuilder } from '@repo-shared/sync-protocol';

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
  async post() {
    return new PatchBuilder([]).generate();
  }
}
