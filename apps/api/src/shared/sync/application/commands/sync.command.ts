import {
  CreateQuickNote,
  SyncMutationType,
  UpdateQuickNote,
} from '@repo-shared/contracts';

type Mutation<T extends SyncMutationType, A extends Record<string, any>> = {
  id: number;
  baseSeq: bigint;
  type: T;
  args: A;
};

export type MutationArray = Array<
  | Mutation<
      SyncMutationType.QuickNoteCreate,
      CreateQuickNote & {
        id: string;
      }
    >
  | Mutation<
      SyncMutationType.QuickNoteUpdate,
      UpdateQuickNote & {
        id: string;
      }
    >
  | Mutation<
      SyncMutationType.QuickNoteDelete,
      {
        id: string;
      }
    >
>;

interface ISyncCommandDto {
  baseSeq: bigint;
  userId: string;
  clientId: string;
  mutations: MutationArray;
}

export class SyncCommand {
  constructor(private readonly dto: ISyncCommandDto) {}

  public get userId() {
    return this.dto.userId;
  }

  public get baseSeq() {
    return this.dto.baseSeq;
  }

  public get clientId() {
    return this.dto.clientId;
  }

  public get mutations() {
    return this.dto.mutations;
  }
}
