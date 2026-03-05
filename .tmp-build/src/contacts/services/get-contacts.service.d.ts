import { ContactRepository } from '../repositories/contact.repository';
import { ContactsResult, GetContactsParams } from '../types/contacts.types';
import { CanViewAvatarViaUsersRepoService } from 'src/users/features/profile/services/can-view-avatar-via-users-repo.service';
import { MediaUrlService } from 'src/media/services/media-url.service';
export declare class GetContactsService {
    private readonly contactRepository;
    private readonly canViewAvatarService;
    private readonly mediaUrlService;
    private readonly logger;
    constructor(contactRepository: ContactRepository, canViewAvatarService: CanViewAvatarViaUsersRepoService, mediaUrlService: MediaUrlService);
    execute(params: GetContactsParams): Promise<ContactsResult>;
}
