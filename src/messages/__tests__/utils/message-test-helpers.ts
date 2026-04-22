import request from 'supertest';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { PrismaService } from 'src/prisma/prisma.service';
import {
  buildLoginPayload,
  createActiveUser,
  type TestUser,
  type TestUserInput,
} from 'src/auth/__tests__/utils';
import {
  expectChatListResponse,
  expectChatMessagesResponse,
  expectCreateMessageResponse,
  expectDeleteMessageResponse,
  expectEditMessageResponse,
  expectSuccessResponse,
} from './response';
import { normalizeQuery } from './helpers';
import type { TestAgent } from './types';

const DEFAULT_PASSWORD = 'TestPass123!';

export const createUser = async (
  prismaService: PrismaService,
  overrides: Partial<TestUserInput> = {},
): Promise<TestUser> =>
  createActiveUser(prismaService, {
    password: DEFAULT_PASSWORD,
    ...overrides,
  });

export const loginAndVerifyMfa = async (
  app: NestFastifyApplication,
  user: TestUser,
  getLastMfaCode: () => string | null,
): Promise<TestAgent> => {
  const agent: TestAgent = request.agent(app.getHttpServer());

  await agent.post('/auth/login').send(buildLoginPayload(user)).expect(201);
  await agent.post('/auth/mfa/challenge').expect(201);

  const code = getLastMfaCode();
  expect(code).not.toBeNull();

  await agent
    .post('/auth/mfa/verify')
    .send({ code: code ?? '' })
    .expect(201);

  return agent;
};

export const openPrivateChat = async (agent: TestAgent, userId: string) => {
  const response = await agent.get(`/chats/private/${userId}`).expect(200);
  const data = expectSuccessResponse<{ id: string }>(response.text).data;
  if (typeof data.id !== 'string') {
    throw new Error('Expected chat id');
  }
  return data;
};

export const createMessage = async (params: {
  agent: TestAgent;
  chatId: string;
  content: string;
  clientMessageId?: string;
}) => {
  const response = await params.agent
    .post('/messages')
    .send({
      chatId: params.chatId,
      content: params.content,
      clientMessageId: params.clientMessageId,
    })
    .expect(201);

  return expectCreateMessageResponse(response.text);
};

export const editMessage = async (params: {
  agent: TestAgent;
  messageId: string;
  content: string;
}) => {
  const response = await params.agent
    .patch(`/messages/${params.messageId}`)
    .send({ content: params.content })
    .expect(200);

  return expectEditMessageResponse(response.text);
};

export const deleteMessage = async (agent: TestAgent, messageId: string) => {
  const response = await agent.delete(`/messages/${messageId}`).expect(200);
  return expectDeleteMessageResponse(response.text);
};

export const getMessages = async (
  agent: TestAgent,
  chatId: string,
  query: Record<string, string | number | undefined> = {},
) => {
  const normalizedQuery = normalizeQuery(query);
  const response = await agent
    .get(`/messages/${chatId}`)
    .query(normalizedQuery)
    .expect(200);

  return expectChatMessagesResponse(response.text);
};

export const getChatList = async (
  agent: TestAgent,
  query: Record<string, string | number | undefined> = {},
) => {
  const normalizedQuery = normalizeQuery(query);
  const response = await agent.get('/chats').query(normalizedQuery).expect(200);

  return expectChatListResponse(response.text);
};

export const blockUser = async (agent: TestAgent, blockedUserId: string) => {
  await agent.post('/blocks').send({ blockedUserId }).expect(201);
};

export const clearChat = async (agent: TestAgent, chatId: string) => {
  await agent.patch(`/chats/${chatId}/clear`).expect(200);
};

export const deleteChat = async (agent: TestAgent, chatId: string) => {
  await agent.delete(`/chats/${chatId}`).expect(200);
};
