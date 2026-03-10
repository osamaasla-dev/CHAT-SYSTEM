import { Injectable } from '@nestjs/common';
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
  constructor(private readonly usersRepository: UsersRepository) {}

  async canViewAvatar(params: CanViewAvatarParams): Promise<boolean> {
    const viewerId = params.viewerId.trim();
    const ownerId = params.ownerId.trim();
    const { tx } = params;

    if (!viewerId || !ownerId) {
      return false;
    }

    if (viewerId === ownerId) {
      return true;
    }

    const user = await this.usersRepository.findUserWithAvatarPrivacyAndContact(
      ownerId,
      viewerId,
      tx,
    );

    if (!user) {
      return false;
    }

    const visibility = user.settings?.avatarVisibility ?? PrivacyLevel.CONTACTS;

    switch (visibility) {
      case PrivacyLevel.ALL:
        return true;
      case PrivacyLevel.ONLY_ME:
        return false;
      case PrivacyLevel.CONTACTS:
      default:
        return this.isViewerInContacts(user);
    }
  }

  private isViewerInContacts(user: UserWithAvatarPrivacyAndContact): boolean {
    return user.contactsOwned.length > 0;
  }
}
