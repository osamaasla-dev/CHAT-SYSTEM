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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("src/auth/guards/jwt-auth.guard");
const jwt_session_guard_1 = require("src/auth/guards/jwt-session.guard");
const current_user_decorator_1 = require("src/auth/decorators/current-user.decorator");
const create_contact_service_1 = require("./services/create-contact.service");
const delete_contact_service_1 = require("./services/delete-contact.service");
const get_contacts_service_1 = require("./services/get-contacts.service");
const get_contacts_dto_1 = require("./dto/get-contacts.dto");
let ContactsController = class ContactsController {
    createContactService;
    deleteContactService;
    getContactsService;
    constructor(createContactService, deleteContactService, getContactsService) {
        this.createContactService = createContactService;
        this.deleteContactService = deleteContactService;
        this.getContactsService = getContactsService;
    }
    async getMyContacts(user, query) {
        return await this.getContactsService.execute({
            ownerId: user.id,
            limit: query.limit,
            cursor: query.cursor,
            search: query.search,
        });
    }
    async createContact(user, contactId) {
        return await this.createContactService.execute(user.id, contactId);
    }
    async deleteContact(user, contactId) {
        return await this.deleteContactService.execute(user.id, contactId);
    }
};
exports.ContactsController = ContactsController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, get_contacts_dto_1.GetContactsDto]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "getMyContacts", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)('contactId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "createContact", null);
__decorate([
    (0, common_1.Delete)(':contactId'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, jwt_session_guard_1.JwtSessionGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('contactId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ContactsController.prototype, "deleteContact", null);
exports.ContactsController = ContactsController = __decorate([
    (0, common_1.Controller)('contacts'),
    __metadata("design:paramtypes", [create_contact_service_1.CreateContactService,
        delete_contact_service_1.DeleteContactService,
        get_contacts_service_1.GetContactsService])
], ContactsController);
//# sourceMappingURL=contacts.controller.js.map