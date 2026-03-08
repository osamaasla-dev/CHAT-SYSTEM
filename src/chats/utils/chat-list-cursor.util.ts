import { BadRequestException } from '@nestjs/common';

export interface ChatListCursorPayload {
  id: string;
}

export interface ChatListCursorValue {
  id: string;
}

export const encodeChatListCursor = (value: ChatListCursorValue): string => {
  const payload: ChatListCursorPayload = {
    id: value.id,
  };

  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
};

export const decodeChatListCursor = (cursor: string): ChatListCursorValue => {
  try {
    const parsed = JSON.parse(
      Buffer.from(cursor, 'base64url').toString('utf8'),
    ) as Partial<ChatListCursorPayload>;

    if (typeof parsed.id !== 'string' || parsed.id.trim().length === 0) {
      throw new Error('INVALID_CURSOR_PAYLOAD');
    }

    return {
      id: parsed.id.trim(),
    };
  } catch {
    throw new BadRequestException('INVALID_CURSOR');
  }
};
