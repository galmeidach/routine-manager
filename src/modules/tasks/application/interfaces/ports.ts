export interface Clock {
  now(): Date;
  today(): string;
}

export interface IdGenerator {
  generate(): string;
}

export interface CategoryOwnership {
  belongsToUser(userId: string, categoryId: string): Promise<boolean>;
}
