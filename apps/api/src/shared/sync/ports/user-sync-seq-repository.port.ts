export abstract class UserSyncSeqRepositoryPort {
  abstract get(userId: string): Promise<bigint | null>;
  abstract bump(userId: string): Promise<bigint>;
}
