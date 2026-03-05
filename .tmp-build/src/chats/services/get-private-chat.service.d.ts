import { UsersService } from 'src/users/users.service';
import { ChatRepository } from '../repositories/chat.repository';
import { ChatParticipantRepository } from '../repositories/chat-participant.repository';
import { PrivateChatResponse } from '../types/chat.types';
import { PrivateChatResponseMapper } from './private-chat-response.mapper';
export declare class GetPrivateChatService {
    private readonly chatRepository;
    private readonly usersService;
    private readonly chatParticipantRepository;
    private readonly privateChatResponseMapper;
    constructor(chatRepository: ChatRepository, usersService: UsersService, chatParticipantRepository: ChatParticipantRepository, privateChatResponseMapper: PrivateChatResponseMapper);
    private readonly logger;
    ensurePrivateChat(currentUserId: string, otherUserId: string): Promise<PrivateChatResponse>;
}
