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
exports.ChatRepository = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("src/prisma/prisma.service");
let ChatRepository = class ChatRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    getClient(tx) {
        return tx ?? this.prisma;
    }
    withTransaction(operation) {
        return this.prisma.$transaction((tx) => operation(tx));
    }
    createPrivateChat(privateKey, currentUserId, otherUserId, tx) {
        return this.getClient(tx).chat.create({
            data: {
                privateKey,
                type: client_1.ChatType.PRIVATE,
                participants: {
                    createMany: {
                        data: [{ userId: currentUserId }, { userId: otherUserId }],
                    },
                },
            },
            include: {
                participants: {
                    where: {
                        userId: {
                            not: currentUserId,
                        },
                    },
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                username: true,
                                avatarMedia: {
                                    select: {
                                        publicId: true,
                                    },
                                },
                                status: true,
                                blocksReceived: {
                                    where: {
                                        blockerId: currentUserId,
                                    },
                                    select: {
                                        id: true,
                                    },
                                },
                                blocksInitiated: {
                                    where: {
                                        blockedId: currentUserId,
                                    },
                                    select: {
                                        id: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
    }
    findPrivateChatByKey(privateKey, currentUserId, tx) {
        return this.getClient(tx).chat.findFirst({
            where: {
                privateKey,
                type: client_1.ChatType.PRIVATE,
                participants: {
                    some: {
                        userId: currentUserId,
                    },
                },
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                username: true,
                                avatarMedia: {
                                    select: {
                                        publicId: true,
                                    },
                                },
                                status: true,
                                blocksReceived: {
                                    where: {
                                        blockerId: currentUserId,
                                    },
                                    select: {
                                        id: true,
                                    },
                                },
                                blocksInitiated: {
                                    where: {
                                        blockedId: currentUserId,
                                    },
                                    select: {
                                        id: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
    }
    findByIdWithParticipants(chatId, tx) {
        return this.getClient(tx).chat.findUnique({
            where: { id: chatId },
            include: {
                participants: {
                    where: {
                        deletedAt: null,
                    },
                },
            },
        });
    }
    findByIdWithParticipantsForUser(chatId, userId, tx) {
        return this.getClient(tx).chat.findFirst({
            where: {
                id: chatId,
                participants: {
                    some: {
                        userId,
                        deletedAt: null,
                    },
                },
            },
            include: {
                participants: {
                    where: {
                        deletedAt: null,
                    },
                },
            },
        });
    }
    updateLastMessageAt(chatId, lastMessageAt, tx) {
        return this.getClient(tx)
            .chat.update({
            where: { id: chatId },
            data: { lastMessageAt },
            select: { id: true },
        })
            .then(() => undefined);
    }
};
exports.ChatRepository = ChatRepository;
exports.ChatRepository = ChatRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ChatRepository);
//# sourceMappingURL=chat.repository.js.map