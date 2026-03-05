import { Injectable, Logger } from '@nestjs/common';
import { ContactRepository } from '../repositories/contact.repository';
import { ContactsResult, GetContactsParams } from '../types/contacts.types';
import { CanViewAvatarViaUsersRepoService } from 'src/users/features/profile/services/can-view-avatar-via-users-repo.service';
import { MediaUrlService } from 'src/media/services/media-url.service';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

@Injectable()
export class GetContactsService {
  private readonly logger = new Logger(GetContactsService.name);

  constructor(
    private readonly contactRepository: ContactRepository,
    private readonly canViewAvatarService: CanViewAvatarViaUsersRepoService,
    private readonly mediaUrlService: MediaUrlService,
  ) {}

  async execute(params: GetContactsParams): Promise<ContactsResult> {
    const { ownerId, cursor, search } = params;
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
      cursor ?? undefined,
      search,
    );

    const nextCursor = rows.length > limit ? rows.pop()!.id : null;

    const items = await Promise.all(
      rows.map(async (row) => {
        let avatarUrl: string | null = null;

        if (row.contact.avatarMedia) {
          const canView = await this.canViewAvatarService.canViewAvatar({
            viewerId: ownerId,
            ownerId: row.contactId,
          });

          if (canView) {
            const { url } = this.mediaUrlService.generateUrl({
              publicId: row.contact.avatarMedia.publicId,
            });
            avatarUrl = url;
          }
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
      }),
    );

    this.logger.log('Fetching contacts success');

    return {
      items,
      meta: {
        limit,
        nextCursor,
      },
    };
  }
}
