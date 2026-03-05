import { Injectable, Logger } from '@nestjs/common';
import { PrivacyLevel, Prisma } from '@prisma/client';
import { UsersRepository } from 'src/users/repositories/users.repository';
import type { UserWithAvatarPrivacyAndContact } from 'src/users/types/user.type';

export interface CanViewAvatarParams {
  viewerId: string;
  ownerId: string;
  tx?: Prisma.TransactionClient;
}

@Injectable()
export class CanViewAvatarViaUsersRepoService {
  private readonly logger = new Logger(CanViewAvatarViaUsersRepoService.name);

  constructor(private readonly usersRepository: UsersRepository) {}

  async canViewAvatar(params: CanViewAvatarParams): Promise<boolean> {
    const { viewerId, ownerId, tx } = params;

    this.logger.log(
      `canViewAvatar check started: viewerId=${viewerId}, ownerId=${ownerId}`,
    );

    if (!viewerId || !ownerId) {
      this.logger.warn(
        `canViewAvatar: missing ids (viewerId=${viewerId}, ownerId=${ownerId})`,
      );
      return false;
    }

    if (viewerId === ownerId) {
      this.logger.log(`canViewAvatar: viewer is owner, allowed`);
      return true;
    }

    const user = await this.usersRepository.findUserWithAvatarPrivacyAndContact(
      ownerId,
      viewerId,
      tx,
    );

    if (!user) {
      this.logger.warn(
        `canViewAvatar: owner not found or blocked/viewer blocked owner (ownerId=${ownerId}, viewerId=${viewerId})`,
      );
      return false;
    }

    const visibility = user.settings?.avatarVisibility ?? PrivacyLevel.CONTACTS;

    switch (visibility) {
      case PrivacyLevel.ALL:
        this.logger.log(
          `canViewAvatar: visibility=ALL -> allowed (ownerId=${ownerId}, viewerId=${viewerId})`,
        );
        return true;
      case PrivacyLevel.ONLY_ME:
        this.logger.log(
          `canViewAvatar: visibility=ONLY_ME -> denied (ownerId=${ownerId}, viewerId=${viewerId})`,
        );
        return false;
      case PrivacyLevel.CONTACTS:
      default:
        if (this.isViewerInContacts(user)) {
          this.logger.log(
            `canViewAvatar: visibility=CONTACTS and viewer is in contacts -> allowed (ownerId=${ownerId}, viewerId=${viewerId})`,
          );
          return true;
        }

        this.logger.log(
          `canViewAvatar: visibility=CONTACTS and viewer NOT in contacts -> denied (ownerId=${ownerId}, viewerId=${viewerId})`,
        );
        return false;
    }
  }

  private isViewerInContacts(user: UserWithAvatarPrivacyAndContact): boolean {
    return user.contactsOwned.length > 0;
  }
}
