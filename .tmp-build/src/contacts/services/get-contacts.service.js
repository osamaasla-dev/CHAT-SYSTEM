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
var GetContactsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetContactsService = void 0;
const common_1 = require("@nestjs/common");
const contact_repository_1 = require("../repositories/contact.repository");
const can_view_avatar_via_users_repo_service_1 = require("src/users/features/profile/services/can-view-avatar-via-users-repo.service");
const media_url_service_1 = require("src/media/services/media-url.service");
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
let GetContactsService = GetContactsService_1 = class GetContactsService {
    contactRepository;
    canViewAvatarService;
    mediaUrlService;
    logger = new common_1.Logger(GetContactsService_1.name);
    constructor(contactRepository, canViewAvatarService, mediaUrlService) {
        this.contactRepository = contactRepository;
        this.canViewAvatarService = canViewAvatarService;
        this.mediaUrlService = mediaUrlService;
    }
    async execute(params) {
        const { ownerId, cursor, search } = params;
        const requestedLimit = params.limit ?? DEFAULT_LIMIT;
        const limit = Math.min(Math.max(requestedLimit, 1), MAX_LIMIT);
        this.logger.log(`Fetching contacts for owner ${ownerId} limit=${limit} cursor=${cursor ?? 'null'} search=${search ?? 'null'}`);
        const rows = await this.contactRepository.findContactsPaginated(ownerId, limit, cursor ?? undefined, search);
        const nextCursor = rows.length > limit ? rows.pop().id : null;
        const items = await Promise.all(rows.map(async (row) => {
            let avatarUrl = null;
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
                blockedAt: row.contact.blocksReceived.length > 0
                    ? row.contact.blocksReceived[0].createdAt
                    : null,
                addedAt: row.createdAt,
            };
        }));
        this.logger.log('Fetching contacts success');
        return {
            items,
            meta: {
                limit,
                nextCursor,
            },
        };
    }
};
exports.GetContactsService = GetContactsService;
exports.GetContactsService = GetContactsService = GetContactsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [contact_repository_1.ContactRepository,
        can_view_avatar_via_users_repo_service_1.CanViewAvatarViaUsersRepoService,
        media_url_service_1.MediaUrlService])
], GetContactsService);
//# sourceMappingURL=get-contacts.service.js.map