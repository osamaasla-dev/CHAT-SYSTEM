import { BadRequestException, Injectable } from '@nestjs/common';
import type { Prisma, Session } from '@prisma/client';
import { SessionRepository } from '../repositories/session.repository';

@Injectable()
export class SessionRevocationService {
  constructor(private readonly sessionRepository: SessionRepository) {}

  async revokeSession(
    sessionId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<void> {
    const normalizedSessionId = sessionId.trim();
    if (!normalizedSessionId) {
      throw new BadRequestException('INVALID_SESSION_ID');
    }

    await this.sessionRepository.updateMany(
      { id: normalizedSessionId, revokedAt: null },
      { revokedAt: new Date() },
      tx,
    );
  }

  async revokeAllSessionsForUser(userId: string): Promise<void> {
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }

    await this.sessionRepository.updateMany(
      { userId: normalizedUserId, revokedAt: null },
      { revokedAt: new Date() },
    );
  }

  async revokeAllOtherSessions(
    userId: string,
    activeSessionId: string,
  ): Promise<void> {
    const normalizedUserId = userId.trim();
    const normalizedActiveSessionId = activeSessionId.trim();
    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }
    if (!normalizedActiveSessionId) {
      throw new BadRequestException('INVALID_SESSION_ID');
    }

    await this.sessionRepository.updateMany(
      {
        userId: normalizedUserId,
        revokedAt: null,
        id: { not: normalizedActiveSessionId },
      },
      { revokedAt: new Date() },
    );
  }

  findSessionById(sessionId: string): Promise<Session | null> {
    const normalizedSessionId = sessionId.trim();
    if (!normalizedSessionId) {
      return Promise.resolve(null);
    }

    return this.sessionRepository.findUnique({ id: normalizedSessionId });
  }
}
