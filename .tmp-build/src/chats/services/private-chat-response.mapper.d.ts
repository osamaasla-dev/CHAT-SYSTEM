import { PrivateChatResponse, PrivateChatWithOtherParticipant } from '../types/chat.types';
import { CanViewAvatarViaUsersRepoService } from 'src/users/features/profile/services/can-view-avatar-via-users-repo.service';
import { MediaUrlService } from 'src/media/services/media-url.service';
export declare class PrivateChatResponseMapper {
    private readonly canViewAvatarService;
    private readonly mediaUrlService;
    private readonly logger;
    constructor(canViewAvatarService: CanViewAvatarViaUsersRepoService, mediaUrlService: MediaUrlService);
    toPrivateChatResponse(chat: PrivateChatWithOtherParticipant, viewerId: string): Promise<PrivateChatResponse>;
}
