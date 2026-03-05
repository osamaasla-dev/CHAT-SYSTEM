"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var PrivateChatResponseMapper_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrivateChatResponseMapper = void 0;
const common_1 = require("@nestjs/common");
const can_view_avatar_via_users_repo_service_1 = require("src/users/features/profile/services/can-view-avatar-via-users-repo.service");
const media_url_service_1 = require("src/media/services/media-url.service");
let PrivateChatResponseMapper = PrivateChatResponseMapper_1 = class PrivateChatResponseMapper {
    canViewAvatarService;
    mediaUrlService;
    logger = new common_1.Logger(PrivateChatResponseMapper_1.name);
    constructor(canViewAvatarService, mediaUrlService) {
        this.canViewAvatarService = canViewAvatarService;
        this.mediaUrlService = mediaUrlService;
    }
    async toPrivateChatResponse(chat, viewerId) {
        const otherParticipantWrapper = chat.participants.find((p) => p.userId !== viewerId);
        if (!otherParticipantWrapper) {
            this.logger.error(`toPrivateChatResponse: other participant not found for chat ${chat.id}`);
            throw new common_1.BadRequestException('CHAT_PARTICIPANT_NOT_FOUND');
        }
        const otherParticipant = otherParticipantWrapper.user;
        const myParticipant = chat.participants.find((p) => p.userId === viewerId);
        const notificationsMuted = myParticipant?.notificationsMuted ?? false;
        const muteUntil = myParticipant?.muteUntil
            ? myParticipant.muteUntil.toISOString()
            : null;
        let avatarUrl = null;
        const isBlockedByMe = Array.isArray(otherParticipant.blocksReceived) &&
            otherParticipant.blocksReceived.length > 0;
        const isBlockedByOther = Array.isArray(otherParticipant.blocksInitiated) &&
            otherParticipant.blocksInitiated.length > 0;
        if (otherParticipant.avatarMedia) {
            const canView = await this.canViewAvatarService.canViewAvatar({
                viewerId,
                ownerId: otherParticipant.id,
            });
            if (canView) {
                const { url } = this.mediaUrlService.generateUrl({
                    publicId: otherParticipant.avatarMedia.publicId,
                });
                avatarUrl = url;
            }
        }
        return {
            id: chat.id,
            createdAt: chat.createdAt.toISOString(),
            notificationsMuted,
            muteUntil,
            otherUser: {
                id: otherParticipant.id,
                name: otherParticipant.name,
                username: otherParticipant.username,
                avatarUrl,
                status: otherParticipant.status,
                isBlockedByMe,
                isBlockedByOther,
            },
        };
    }
};
exports.PrivateChatResponseMapper = PrivateChatResponseMapper;
exports.PrivateChatResponseMapper = PrivateChatResponseMapper = PrivateChatResponseMapper_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [can_view_avatar_via_users_repo_service_1.CanViewAvatarViaUsersRepoService,
        media_url_service_1.MediaUrlService])
], PrivateChatResponseMapper);
//# sourceMappingURL=private-chat-response.mapper.js.map