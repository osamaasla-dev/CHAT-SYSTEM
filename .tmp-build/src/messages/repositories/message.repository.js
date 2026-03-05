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
exports.MessageRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("src/prisma/prisma.service");
let MessageRepository = class MessageRepository {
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
    create(data, tx) {
        return this.getClient(tx).message.create({ data });
    }
    findById(messageId, tx) {
        return this.getClient(tx).message.findUnique({
            where: { id: messageId },
        });
    }
    updateChatLastMessageAt(chatId, lastMessageAt, tx) {
        return this.getClient(tx)
            .chat.update({
            where: { id: chatId },
            data: { lastMessageAt },
            select: { id: true },
        })
            .then(() => undefined);
    }
    findChatMessagesPaginated(chatId, limit, cursor, clearChatAt, tx) {
        return this.getClient(tx).message.findMany({
            where: {
                chatId,
                deletedAt: null,
                ...(clearChatAt
                    ? {
                        createdAt: {
                            gt: clearChatAt,
                        },
                    }
                    : {}),
            },
            orderBy: { createdAt: 'desc' },
            take: limit + 1,
            ...(cursor ? { cursor: { id: cursor } } : {}),
            include: {
                receipts: {
                    select: {
                        userId: true,
                        deliveredAt: true,
                        seenAt: true,
                    },
                },
            },
        });
    }
    findSummariesByIds(messageIds, tx) {
        if (messageIds.length === 0) {
            return Promise.resolve([]);
        }
        return this.getClient(tx).message.findMany({
            where: {
                id: { in: messageIds },
            },
            select: {
                id: true,
                chatId: true,
                senderId: true,
                createdAt: true,
            },
        });
    }
};
exports.MessageRepository = MessageRepository;
exports.MessageRepository = MessageRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MessageRepository);
//# sourceMappingURL=message.repository.js.map