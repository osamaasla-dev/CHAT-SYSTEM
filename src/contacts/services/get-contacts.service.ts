import { Injectable, Logger } from '@nestjs/common';
import { PrivacyLevel } from '@prisma/client';
import { ContactRepository } from '../repositories/contact.repository';
import { ContactsResult, GetContactsParams } from '../types/contacts.types';
import { MediaUrlService } from 'src/media/services/media-url.service';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

@Injectable()
export class GetContactsService {
  private readonly logger = new Logger(GetContactsService.name);

  constructor(
    private readonly contactRepository: ContactRepository,
    private readonly mediaUrlService: MediaUrlService,
  ) {}

  async execute(params: GetContactsParams): Promise<ContactsResult> {
    const ownerId = params.ownerId.trim();
    if (!ownerId) {
      return {
        items: [],
        meta: {
          limit: params.limit ?? DEFAULT_LIMIT,
          nextCursor: null,
        },
      };
    }

    const cursor = params.cursor?.trim();
    const search = params.search?.trim();
    const normalizedCursor = cursor && cursor.length > 0 ? cursor : undefined;
    const normalizedSearch = search && search.length > 0 ? search : undefined;
    const requestedLimit = params.limit ?? DEFAULT_LIMIT;
    const limit = Math.min(Math.max(requestedLimit, 1), MAX_LIMIT);

    this.logger.log(
      `Fetching contacts for owner ${ownerId} limit=${limit} cursor=${
        cursor ?? 'null'
      } search=${search ?? 'null'}`,
    );
    const rows = await this.contactRepository.findContactsPaginated(
      ownerId,
      limit,
      normalizedCursor,
      normalizedSearch,
    );

    const nextCursor = rows.length > limit ? rows.pop()!.id : null;

    const items = rows.map((row) => {
      let avatarUrl: string | null = null;

      if (row.contact.avatarMedia && this.canViewerSeeAvatar(row)) {
        const { url } = this.mediaUrlService.generateUrl({
          publicId: row.contact.avatarMedia.publicId,
        });
        avatarUrl = url;
      }

      return {
        contactId: row.contactId,
        name: row.contact.name,
        username: row.contact.username,
        avatarUrl,
        status: row.contact.status,
        blockedAt:
          row.contact.blocksReceived.length > 0
            ? row.contact.blocksReceived[0].createdAt
            : null,
        addedAt: row.createdAt,
      };
    });

    this.logger.log('Fetching contacts success');

    return {
      items,
      meta: {
        limit,
        nextCursor,
      },
    };
  }

  private canViewerSeeAvatar(
    row: Awaited<
      ReturnType<ContactRepository['findContactsPaginated']>
    >[number],
  ): boolean {
    const visibility =
      row.contact.settings?.avatarVisibility ?? PrivacyLevel.CONTACTS;

    if (visibility === PrivacyLevel.ALL) {
      return true;
    }

    if (visibility === PrivacyLevel.ONLY_ME) {
      return false;
    }

    return row.contact.contactsOwned.length > 0;
  }
}
