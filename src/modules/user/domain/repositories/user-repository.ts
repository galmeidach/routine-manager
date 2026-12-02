export interface NewUser {
  id: string;
  email: string;
  categories: readonly string[];
}

export interface UserRepository {
  exists(id: string): Promise<boolean>;
  saveNew(user: NewUser): Promise<boolean>;
}
