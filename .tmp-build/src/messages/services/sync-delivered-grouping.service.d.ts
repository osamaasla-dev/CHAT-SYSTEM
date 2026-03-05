import type { PendingDeliveryReceiptRow } from '../repositories/message-receipt.repository';
import type { SyncDeliveredGroup } from '../types/sync-delivered-messages.types';
export declare class SyncDeliveredGroupingService {
    buildSenderGroups(pendingDeliveries: PendingDeliveryReceiptRow[]): Map<string, SyncDeliveredGroup>;
}
