import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { CONTACTS_RATE_LIMITS } from '../constants/rate-limit.constants';
import { ContactRepository } from '../repositories/contact.repository';

@Injectable()
export class DeleteContactService {
  private readonly logger = new Logger(DeleteContactService.name);

  constructor(
    private readonly contactRepository: ContactRepository,
    private readonly rateLimitService: RateLimitService,
  ) {}

  async execute(ownerId: string, contactId: string): Promise<void> {
    const normalizedOwnerId = ownerId.trim();
    const normalizedContactId = contactId.trim();

    if (!normalizedOwnerId || !normalizedContactId) {
      throw new BadRequestException('INVALID_CONTACT_OPERATION');
    }

    if (normalizedOwnerId === normalizedContactId) {
      this.logger.warn('Invalid contact delete: ownerId equals contactId');
      throw new BadRequestException('INVALID_CONTACT_OPERATION');
    }

    const { keyPrefix, limit, windowSeconds } =
      CONTACTS_RATE_LIMITS.deleteContact;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: normalizedOwnerId,
      limit,
      windowSeconds,
      logContext: `contacts:delete ownerId=${normalizedOwnerId} contactId=${normalizedContactId}`,
    });

    this.logger.log(
      `Attempting to delete contact: ownerId=${normalizedOwnerId}, contactId=${normalizedContactId} started`,
    );

    try {
      await this.contactRepository.deleteByPair(
        normalizedOwnerId,
        normalizedContactId,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      this.logger.error(
        `Failed to delete contact: ownerId=${normalizedOwnerId}, contactId=${normalizedContactId}: ${errorMessage}`,
      );
      throw new BadRequestException('FAILED');
    }

    this.logger.log(
      `Contact deleted successfully: ownerId=${normalizedOwnerId}, contactId=${normalizedContactId}`,
    );
  }
}
