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
exports.UsersRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let UsersRepository = class UsersRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    getClient(tx) {
        return tx ?? this.prisma;
    }
    findMany(args, tx) {
        return this.getClient(tx).user.findMany(args);
    }
    findUnique(where, tx) {
        return this.getClient(tx).user.findUnique({ where });
    }
    findByIdWithAvatarMedia(id, tx) {
        return this.getClient(tx).user.findUnique({
            where: { id },
            include: {
                avatarMedia: {
                    select: {
                        publicId: true,
                    },
                },
            },
        });
    }
    findUserWithAvatarPrivacyAndContact(ownerId, viewerId, tx) {
        return this.getClient(tx).user.findFirst({
            where: {
                id: ownerId,
                blocksInitiated: {
                    none: {
                        blockedId: viewerId,
                    },
                },
                blocksReceived: {
                    none: {
                        blockerId: viewerId,
                    },
                },
            },
            select: {
                id: true,
                settings: {
                    select: {
                        avatarVisibility: true,
                    },
                },
                contactsOwned: {
                    where: { contactId: viewerId },
                    select: { id: true },
                },
            },
        });
    }
    findForUsernameSearch(username, requesterId, tx) {
        return this.getClient(tx).user.findFirst({
            where: { username },
            select: {
                id: true,
                name: true,
                username: true,
                avatarMediaId: true,
                avatarMedia: {
                    select: {
                        publicId: true,
                    },
                },
                status: true,
                blocksInitiated: {
                    where: { blockedId: requesterId },
                    select: { id: true },
                },
                blocksReceived: {
                    where: { blockerId: requesterId },
                    select: { id: true },
                },
                contactsReceived: {
                    where: { ownerId: requesterId },
                    select: { id: true },
                },
            },
        });
    }
    create(data, tx) {
        return this.getClient(tx).user.create({ data });
    }
    update(where, data, tx) {
        return this.getClient(tx).user.update({ where, data });
    }
    delete(where, tx) {
        return this.getClient(tx).user.delete({ where });
    }
};
exports.UsersRepository = UsersRepository;
exports.UsersRepository = UsersRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersRepository);
//# sourceMappingURL=users.repository.js.map