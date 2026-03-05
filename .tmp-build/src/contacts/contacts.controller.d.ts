import type { CurrentUserType } from 'src/auth/types/auth.types';
import { CreateContactService } from './services/create-contact.service';
import { DeleteContactService } from './services/delete-contact.service';
import { GetContactsService } from './services/get-contacts.service';
import { GetContactsDto } from './dto/get-contacts.dto';
export declare class ContactsController {
    private readonly createContactService;
    private readonly deleteContactService;
    private readonly getContactsService;
    constructor(createContactService: CreateContactService, deleteContactService: DeleteContactService, getContactsService: GetContactsService);
    getMyContacts(user: CurrentUserType, query: GetContactsDto): Promise<import("./types/contacts.types").ContactsResult>;
    createContact(user: CurrentUserType, contactId: string): Promise<void>;
    deleteContact(user: CurrentUserType, contactId: string): Promise<void>;
}
