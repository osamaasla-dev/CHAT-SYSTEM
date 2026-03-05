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
exports.ContactRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("src/prisma/prisma.service");
let ContactRepository = class ContactRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    getClient(tx) {
        return tx ?? this.prisma;
    }
    create(data, tx) {
        return this.getClient(tx).contact.create({ data });
    }
    delete(where, tx) {
        return this.getClient(tx).contact.delete({ where });
    }
    findByPair(ownerId, contactId, tx) {
        return this.getClient(tx).contact.findUnique({
            where: {
                ownerId_contactId: { ownerId, contactId },
            },
        });
    }
    findContactsPaginated(ownerId, limit, cursor, search, tx) {
        const where = {
            ownerId,
            contact: {
                ...(search
                    ? {
                        OR: [
                            { name: { contains: search } },
                            { username: { contains: search } },
                        ],
                    }
                    : {}),
                blocksReceived: {
                    none: {
                        blockerId: ownerId,
                    },
                },
                blocksInitiated: {
                    none: {
                        blockedId: ownerId,
                    },
                },
            },
        };
        return this.getClient(tx).contact.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                contact: {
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
                                blockerId: ownerId,
                            },
                            select: {
                                blockerId: true,
                                createdAt: true,
                            },
                        },
                    },
                },
            },
            take: limit + 1,
            ...(cursor ? { cursor: { id: cursor } } : {}),
        });
    }
    countContacts(ownerId, tx) {
        return this.getClient(tx).contact.count({ where: { ownerId } });
    }
};
exports.ContactRepository = ContactRepository;
exports.ContactRepository = ContactRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ContactRepository);
//# sourceMappingURL=contact.repository.js.map