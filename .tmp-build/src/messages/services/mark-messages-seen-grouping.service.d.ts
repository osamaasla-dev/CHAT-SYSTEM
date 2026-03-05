import type { MessageSummaryRow } from '../repositories/message.repository';
export declare class MarkMessagesSeenGroupingService {
    buildSenderGroups(messageSummaries: MessageSummaryRow[], currentUserId: string): Map<string, MessageSummaryRow[]>;
}
