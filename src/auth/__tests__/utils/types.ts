export type ErrorResponse = {
  status: 'error';
  statusCode: number;
  message: string | string[];
};

export type TestUserInput = {
  name: string;
  username: string;
  email: string;
  password: string;
};

export type TestUser = TestUserInput & { id: string };

export type RedisEntry = {
  value: unknown;
  expiresAt?: number;
};
