import type { CurrentUserType } from 'src/auth/types/auth.types';
import { GetPrivateChatService } from './services/get-private-chat.service';
import { ClearChatService } from './services/clear-chat.service';
import { DeleteChatService } from './services/delete-chat.service';
import { UpdateChatNotificationsService } from './services/update-chat-notifications.service';
import { UpdateMuteChatNotificationsDto } from './dto/update-chat-notifications.dto';
export declare class ChatsController {
    private readonly getPrivateChatService;
    private readonly clearChatService;
    private readonly deleteChatService;
    private readonly updateChatNotificationsService;
    constructor(getPrivateChatService: GetPrivateChatService, clearChatService: ClearChatService, deleteChatService: DeleteChatService, updateChatNotificationsService: UpdateChatNotificationsService);
    openOrGetPrivateChat(user: CurrentUserType, otherUserId: string): Promise<import("./types/chat.types").PrivateChatResponse>;
    clearChat(user: CurrentUserType, chatId: string): Promise<void>;
    deleteChat(user: CurrentUserType, chatId: string): Promise<void>;
    updateChatNotificationsMute(user: CurrentUserType, chatId: string, dto: UpdateMuteChatNotificationsDto): Promise<void>;
}
