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
var CanViewAvatarViaUsersRepoService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CanViewAvatarViaUsersRepoService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const users_repository_1 = require("src/users/repositories/users.repository");
let CanViewAvatarViaUsersRepoService = CanViewAvatarViaUsersRepoService_1 = class CanViewAvatarViaUsersRepoService {
    usersRepository;
    logger = new common_1.Logger(CanViewAvatarViaUsersRepoService_1.name);
    constructor(usersRepository) {
        this.usersRepository = usersRepository;
    }
    async canViewAvatar(params) {
        const { viewerId, ownerId, tx } = params;
        this.logger.log(`canViewAvatar check started: viewerId=${viewerId}, ownerId=${ownerId}`);
        if (!viewerId || !ownerId) {
            this.logger.warn(`canViewAvatar: missing ids (viewerId=${viewerId}, ownerId=${ownerId})`);
            return false;
        }
        if (viewerId === ownerId) {
            this.logger.log(`canViewAvatar: viewer is owner, allowed`);
            return true;
        }
        const user = await this.usersRepository.findUserWithAvatarPrivacyAndContact(ownerId, viewerId, tx);
        if (!user) {
            this.logger.warn(`canViewAvatar: owner not found or blocked/viewer blocked owner (ownerId=${ownerId}, viewerId=${viewerId})`);
            return false;
        }
        const visibility = user.settings?.avatarVisibility ?? client_1.PrivacyLevel.CONTACTS;
        switch (visibility) {
            case client_1.PrivacyLevel.ALL:
                this.logger.log(`canViewAvatar: visibility=ALL -> allowed (ownerId=${ownerId}, viewerId=${viewerId})`);
                return true;
            case client_1.PrivacyLevel.ONLY_ME:
                this.logger.log(`canViewAvatar: visibility=ONLY_ME -> denied (ownerId=${ownerId}, viewerId=${viewerId})`);
                return false;
            case client_1.PrivacyLevel.CONTACTS:
            default:
                if (this.isViewerInContacts(user)) {
                    this.logger.log(`canViewAvatar: visibility=CONTACTS and viewer is in contacts -> allowed (ownerId=${ownerId}, viewerId=${viewerId})`);
                    return true;
                }
                this.logger.log(`canViewAvatar: visibility=CONTACTS and viewer NOT in contacts -> denied (ownerId=${ownerId}, viewerId=${viewerId})`);
                return false;
        }
    }
    isViewerInContacts(user) {
        return user.contactsOwned.length > 0;
    }
};
exports.CanViewAvatarViaUsersRepoService = CanViewAvatarViaUsersRepoService;
exports.CanViewAvatarViaUsersRepoService = CanViewAvatarViaUsersRepoService = CanViewAvatarViaUsersRepoService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_repository_1.UsersRepository])
], CanViewAvatarViaUsersRepoService);
//# sourceMappingURL=can-view-avatar-via-users-repo.service.js.map