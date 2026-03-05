import { RateLimitService } from 'src/common/services/rate-limit.service';
import { ContactRepository } from '../repositories/contact.repository';
export declare class CreateContactService {
    private readonly contactRepository;
    private readonly rateLimitService;
    private readonly logger;
    constructor(contactRepository: ContactRepository, rateLimitService: RateLimitService);
    execute(ownerId: string, contactId: string): Promise<void>;
}
