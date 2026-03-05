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
var CreateContactService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateContactService = void 0;
const common_1 = require("@nestjs/common");
const rate_limit_service_1 = require("src/common/services/rate-limit.service");
const rate_limit_constants_1 = require("../constants/rate-limit.constants");
const contact_repository_1 = require("../repositories/contact.repository");
let CreateContactService = CreateContactService_1 = class CreateContactService {
    contactRepository;
    rateLimitService;
    logger = new common_1.Logger(CreateContactService_1.name);
    constructor(contactRepository, rateLimitService) {
        this.contactRepository = contactRepository;
        this.rateLimitService = rateLimitService;
    }
    async execute(ownerId, contactId) {
        if (ownerId === contactId) {
            this.logger.warn('Invalid contact operation: ownerId equals contactId');
            throw new common_1.BadRequestException('Invalid contact operation');
        }
        const { keyPrefix, limit, windowSeconds } = rate_limit_constants_1.CONTACTS_RATE_LIMITS.createContact;
        await this.rateLimitService.enforceRateLimit({
            keyPrefix,
            identifier: ownerId,
            limit,
            windowSeconds,
            logContext: `contacts:create ownerId=${ownerId} contactId=${contactId}`,
        });
        this.logger.log(`Attempting to create contact: ownerId=${ownerId}, contactId=${contactId} started`);
        try {
            await this.contactRepository.create({
                ownerId,
                contactId,
            });
        }
        catch (error) {
            this.logger.error(`Failed to create contact: ownerId=${ownerId}, contactId=${contactId}`, error);
            throw new common_1.BadRequestException('FAILED');
        }
        this.logger.log(`Contact created successfully: ownerId=${ownerId}, contactId=${contactId}`);
    }
};
exports.CreateContactService = CreateContactService;
exports.CreateContactService = CreateContactService = CreateContactService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [contact_repository_1.ContactRepository,
        rate_limit_service_1.RateLimitService])
], CreateContactService);
//# sourceMappingURL=create-contact.service.js.map