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
exports.MessageReceiptRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("src/prisma/prisma.service");
let MessageReceiptRepository = class MessageReceiptRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    getClient(tx) {
        return tx ?? this.prisma;
    }
    createMany(data, tx) {
        return this.getClient(tx).messageReceipt.createMany({ data });
    }
    findByMessageAndUser(messageId, userId, tx) {
        return this.getClient(tx).messageReceipt.findUnique({
            where: {
                messageId_userId: { messageId, userId },
            },
        });
    }
    markMessagesSeenInChatForUser(chatId, userId, seenAt, tx) {
        return this.getClient(tx).messageReceipt.updateMany({
            where: {
                userId,
                message: {
                    chatId,
                    deletedAt: null,
                    senderId: {
                        not: userId,
                    },
                },
                seenAt: null,
            },
            data: {
                seenAt,
            },
        });
    }
    updateOne(messageId, userId, data, tx) {
        return this.getClient(tx).messageReceipt.update({
            where: {
                messageId_userId: {
                    messageId,
                    userId,
                },
            },
            data,
        });
    }
    findPendingMessageIdsToMarkSeen(chatId, userId, tx) {
        return this.getClient(tx).messageReceipt.findMany({
            where: {
                userId,
                seenAt: null,
                message: {
                    chatId,
                    deletedAt: null,
                    senderId: {
                        not: userId,
                    },
                },
            },
            select: {
                messageId: true,
            },
        });
    }
    findPendingDeliveriesForUser(userId, tx) {
        return this.getClient(tx).messageReceipt.findMany({
            where: {
                userId,
                deliveredAt: null,
                seenAt: null,
                message: {
                    deletedAt: null,
                    senderId: {
                        not: userId,
                    },
                },
            },
            select: {
                messageId: true,
                message: {
                    select: {
                        chatId: true,
                        senderId: true,
                    },
                },
            },
        });
    }
    markMessagesDeliveredForUser(userId, deliveredAt, tx) {
        return this.getClient(tx).messageReceipt.updateMany({
            where: {
                userId,
                deliveredAt: null,
                seenAt: null,
                message: {
                    deletedAt: null,
                    senderId: {
                        not: userId,
                    },
                },
            },
            data: {
                deliveredAt,
            },
        });
    }
};
exports.MessageReceiptRepository = MessageReceiptRepository;
exports.MessageReceiptRepository = MessageReceiptRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MessageReceiptRepository);
//# sourceMappingURL=message-receipt.repository.js.map