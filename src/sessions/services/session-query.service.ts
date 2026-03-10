import { BadRequestException, Injectable } from '@nestjs/common';
import type { Session } from '@prisma/client';
import { SessionRepository } from '../repositories/session.repository';

@Injectable()
export class SessionQueryService {
  constructor(private readonly sessionRepository: SessionRepository) {}

  async getSessionsForUser(userId: string) {
    const normalizedUserId = userId.trim();
    if (!normalizedUserId) {
      throw new BadRequestException('INVALID_USER_ID');
    }

    const sessions = await this.sessionRepository.findMany({
      where: { userId: normalizedUserId },
      orderBy: { expiresAt: 'desc' },
    });

    return sessions.map(
      ({
        id,
        expiresAt,
        revokedAt,
        refreshVersion,
        ip,
        userAgent,
      }: Session) => ({
        id,
        userId: normalizedUserId,
        expiresAt,
        revokedAt,
        refreshVersion,
        ip,
        userAgent,
      }),
    );
  }
}
