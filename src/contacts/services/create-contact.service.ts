import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { RateLimitService } from 'src/common/services/rate-limit.service';
import { CONTACTS_RATE_LIMITS } from '../constants/rate-limit.constants';
import { ContactRepository } from '../repositories/contact.repository';

@Injectable()
export class CreateContactService {
  private readonly logger = new Logger(CreateContactService.name);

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
      this.logger.warn('Invalid contact operation: ownerId equals contactId');
      throw new BadRequestException('INVALID_CONTACT_OPERATION');
    }

    const { keyPrefix, limit, windowSeconds } =
      CONTACTS_RATE_LIMITS.createContact;

    await this.rateLimitService.enforceRateLimit({
      keyPrefix,
      identifier: normalizedOwnerId,
      limit,
      windowSeconds,
      logContext: `contacts:create ownerId=${normalizedOwnerId} contactId=${normalizedContactId}`,
    });

    this.logger.log(
      `Attempting to create contact: ownerId=${normalizedOwnerId}, contactId=${normalizedContactId} started`,
    );

    try {
      await this.contactRepository.create({
        ownerId: normalizedOwnerId,
        contactId: normalizedContactId,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        this.logger.log(
          `Contact already exists: ownerId=${normalizedOwnerId}, contactId=${normalizedContactId}`,
        );
        return;
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new BadRequestException('CONTACT_USER_NOT_FOUND');
      }

      const errorMessage =
        error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      this.logger.error(
        `Failed to create contact: ownerId=${normalizedOwnerId}, contactId=${normalizedContactId}: ${errorMessage}`,
      );

      throw new BadRequestException('FAILED');
    }

    this.logger.log(
      `Contact created successfully: ownerId=${normalizedOwnerId}, contactId=${normalizedContactId}`,
    );
  }
}
