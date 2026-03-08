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
    this.logger.log(
      `fetching private chat ${currentUserId} - ${otherUserId} start `,
    );
    if (!currentUserId || !otherUserId) {
      this.logger.warn(
        `ensurePrivateChat called with invalid ids: currentUserId=${currentUserId}, otherUserId=${otherUserId}`,
      );
      throw new BadRequestException('INVALID_USER_IDS');
    }

    if (currentUserId === otherUserId) {
      this.logger.warn(
        `Attempt to open private chat with self: userId=${currentUserId}`,
      );
      throw new BadRequestException('CANNOT_CHAT_WITH_SELF');
    }

    const [first, second] = [currentUserId, otherUserId].sort();
    const privateKey = `${first}_${second}`;

    const chat = await this.chatRepository.withTransaction(async (tx) => {
      await this.usersService.ensureUserExists(otherUserId, tx);

      const existing = await this.chatRepository.findPrivateChatByKey(
        privateKey,
        currentUserId,
        tx,
      );

      if (existing) {
        const myParticipant = existing.participants.find(
          (p) => p.userId === currentUserId,
        );

        // If the current user had this chat soft-deleted (deletedAt set), clear it when re-opening
        if (myParticipant?.deletedAt) {
          await this.chatParticipantRepository.update(
            {
              chatId_userId: {
                chatId: existing.id,
                userId: currentUserId,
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
        currentUserId,
        otherUserId,
        tx,
      );
    });

    this.logger.log(
      `fetching private chat ${currentUserId} - ${otherUserId} success `,
    );
    return this.privateChatResponseMapper.toPrivateChatResponse(
      chat,
      currentUserId,
    );
  }
}
