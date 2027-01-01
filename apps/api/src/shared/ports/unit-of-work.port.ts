export abstract class UnitOfWorkPort {
  abstract getClient<T>(): T;
  abstract execute<T>(work: () => Promise<T>): Promise<T>;
}
