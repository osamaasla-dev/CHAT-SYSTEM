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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchUserByUsernameService = void 0;
const common_1 = require("@nestjs/common");
const users_repository_1 = require("src/users/repositories/users.repository");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const can_view_avatar_via_users_repo_service_1 = require("src/users/features/profile/services/can-view-avatar-via-users-repo.service");
const media_url_service_1 = require("src/media/services/media-url.service");
let SearchUserByUsernameService = class SearchUserByUsernameService {
    usersRepository;
    rateLimitService;
    canViewAvatarService;
    mediaUrlService;
    constructor(usersRepository, rateLimitService, canViewAvatarService, mediaUrlService) {
        this.usersRepository = usersRepository;
        this.rateLimitService = rateLimitService;
        this.canViewAvatarService = canViewAvatarService;
        this.mediaUrlService = mediaUrlService;
    }
    async execute(currentUserId, username) {
        const normalizedUsername = username.trim().toLowerCase();
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.SEARCH_RATE_LIMITS.searchByUsername;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: currentUserId,
            limit,
            windowSeconds,
            logContext: `search:user:username userId=${currentUserId} username=${normalizedUsername}`,
        });
        const targetUser = await this.usersRepository.findForUsernameSearch(normalizedUsername, currentUserId);
        if (!targetUser || targetUser.id === currentUserId) {
            throw new common_1.BadRequestException('USER_NOT_FOUND_OR_UNAVAILABLE');
        }
        if (targetUser.blocksInitiated.length > 0) {
            throw new common_1.BadRequestException('USER_NOT_FOUND_OR_UNAVAILABLE');
        }
        if (targetUser.status !== 'ACTIVE') {
            throw new common_1.BadRequestException('USER_NOT_FOUND_OR_UNAVAILABLE');
        }
        let avatarUrl = null;
        if (targetUser.avatarMedia) {
            const canView = await this.canViewAvatarService.canViewAvatar({
                viewerId: currentUserId,
                ownerId: targetUser.id,
            });
            if (canView) {
                const { url } = this.mediaUrlService.generateUrl({
                    publicId: targetUser.avatarMedia.publicId,
                });
                avatarUrl = url;
            }
        }
        return {
            user: {
                id: targetUser.id,
                name: targetUser.name,
                username: targetUser.username,
                avatarUrl,
                status: targetUser.status,
            },
            isBlockedByMe: targetUser.blocksReceived.length > 0,
            isInMyContacts: targetUser.contactsReceived.length > 0,
        };
    }
};
exports.SearchUserByUsernameService = SearchUserByUsernameService;
exports.SearchUserByUsernameService = SearchUserByUsernameService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_repository_1.UsersRepository,
        rate_limit_service_1.RateLimitService,
        can_view_avatar_via_users_repo_service_1.CanViewAvatarViaUsersRepoService,
        media_url_service_1.MediaUrlService])
], SearchUserByUsernameService);
//# sourceMappingURL=search-user-by-username.service.js.map