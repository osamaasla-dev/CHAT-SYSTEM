import request from 'supertest';

export type TestAgent = ReturnType<typeof request.agent>;
