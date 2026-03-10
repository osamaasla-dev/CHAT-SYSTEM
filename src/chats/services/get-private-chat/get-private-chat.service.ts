import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { ChatRepository } from '../../repositories/chat.repository';
import { ChatParticipantRepository } from '../../repositories/chat-participant.repository';
import { PrivateChatResponse } from '../../types/chat.types';
import { PrivateChatResponseMapper } from './private-chat-response.mapper';

@Injectable()
export class GetPrivateChatService {
  constructor(
    private readonly chatRepository: ChatRepository,
    private readonly usersService: UsersService,
    private readonly chatParticipantRepository: ChatParticipantRepository,
    private readonly privateChatResponseMapper: PrivateChatResponseMapper,
  ) {}

  private readonly logger = new Logger(GetPrivateChatService.name);

  /**
   * Ensure a private chat exists between two users. If not found, create it.
   * Returns a DTO with the other participant's basic profile for the frontend.
   */
  async ensurePrivateChat(
    currentUserId: string,
    otherUserId: string,
  ): Promise<PrivateChatResponse> {
    const normalizedCurrentUserId = currentUserId.trim();
    const normalizedOtherUserId = otherUserId.trim();

    this.logger.log(
      `fetching private chat ${normalizedCurrentUserId} - ${normalizedOtherUserId} start `,
    );
    if (!normalizedCurrentUserId || !normalizedOtherUserId) {
      this.logger.warn(
        `ensurePrivateChat called with invalid ids: currentUserId=${normalizedCurrentUserId}, otherUserId=${normalizedOtherUserId}`,
      );
      throw new BadRequestException('INVALID_USER_IDS');
    }

    if (normalizedCurrentUserId === normalizedOtherUserId) {
      this.logger.warn(
        `Attempt to open private chat with self: userId=${normalizedCurrentUserId}`,
      );
      throw new BadRequestException('CANNOT_CHAT_WITH_SELF');
    }

    const [first, second] = [
      normalizedCurrentUserId,
      normalizedOtherUserId,
    ].sort();
    const privateKey = `${first}_${second}`;

    const chat = await this.chatRepository.withTransaction(async (tx) => {
      await this.usersService.ensureUserExists(normalizedOtherUserId, tx);

      const existing = await this.chatRepository.findPrivateChatByKey(
        privateKey,
        normalizedCurrentUserId,
        tx,
      );

      if (existing) {
        const myParticipant = existing.participants.find(
          (p) => p.userId === normalizedCurrentUserId,
        );

        // If the current user had this chat soft-deleted (deletedAt set), clear it when re-opening
        if (myParticipant?.deletedAt) {
          await this.chatParticipantRepository.update(
            {
              chatId_userId: {
                chatId: existing.id,
                userId: normalizedCurrentUserId,
              },
            },
            { deletedAt: null },
            tx,
          );
        }

        return existing;
      }

      return this.chatRepository.createPrivateChat(
        privateKey,
        normalizedCurrentUserId,
        normalizedOtherUserId,
        tx,
      );
    });

    this.logger.log(
      `fetching private chat ${normalizedCurrentUserId} - ${normalizedOtherUserId} success `,
    );
    return this.privateChatResponseMapper.toPrivateChatResponse(
      chat,
      normalizedCurrentUserId,
    );
  }
}
