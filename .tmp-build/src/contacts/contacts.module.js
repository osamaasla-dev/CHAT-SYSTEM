"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactsModule = void 0;
const common_1 = require("@nestjs/common");
const contacts_controller_1 = require("./contacts.controller");
const prisma_module_1 = require("src/prisma/prisma.module");
const common_module_1 = require("src/common/common.module");
const contact_repository_1 = require("./repositories/contact.repository");
const create_contact_service_1 = require("./services/create-contact.service");
const delete_contact_service_1 = require("./services/delete-contact.service");
const get_contacts_service_1 = require("./services/get-contacts.service");
const sessions_module_1 = require("src/sessions/sessions.module");
const presence_module_1 = require("src/presence/presence.module");
const profile_module_1 = require("src/users/features/profile/profile.module");
const media_module_1 = require("src/media/media.module");
let ContactsModule = class ContactsModule {
};
exports.ContactsModule = ContactsModule;
exports.ContactsModule = ContactsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            prisma_module_1.PrismaModule,
            common_module_1.CommonModule,
            sessions_module_1.SessionsModule,
            presence_module_1.PresenceModule,
            profile_module_1.ProfileModule,
            media_module_1.MediaModule,
        ],
        controllers: [contacts_controller_1.ContactsController],
        providers: [
            contact_repository_1.ContactRepository,
            create_contact_service_1.CreateContactService,
            delete_contact_service_1.DeleteContactService,
            get_contacts_service_1.GetContactsService,
        ],
    })
], ContactsModule);
//# sourceMappingURL=contacts.module.js.map