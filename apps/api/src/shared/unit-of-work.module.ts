import { Global, Module } from '@nestjs/common';

import { DbUnitOfWork } from './infrastructure/db.unit-of-work.ts';
import { UnitOfWorkPort } from './ports/unit-of-work.port.ts';

@Global()
@Module({
  providers: [
    {
      provide: UnitOfWorkPort,
      useClass: DbUnitOfWork,
    },
  ],
  exports: [UnitOfWorkPort],
})
export class UnitOfWorkModule {}
