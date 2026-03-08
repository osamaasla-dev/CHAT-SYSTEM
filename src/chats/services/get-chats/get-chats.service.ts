import { Injectable, Logger } from '@nestjs/common';
import type { ChatListResult } from '../../types/chat.types';
import type { GetChatsExecuteParams } from '../../types/get-chats.types';
import { GetChatsCollectorService } from './get-chats-collector.service';
import { GetChatsCursorAnchorService } from './get-chats-cursor-anchor.service';
import { GetChatsQueryNormalizerService } from './get-chats-query-normalizer.service';
import { GetChatsResponseBuilderService } from './get-chats-response-builder.service';

@Injectable()
export class GetChatsService {
  private readonly logger = new Logger(GetChatsService.name);

  constructor(
    private readonly getChatsQueryNormalizerService: GetChatsQueryNormalizerService,
    private readonly getChatsCursorAnchorService: GetChatsCursorAnchorService,
    private readonly getChatsCollectorService: GetChatsCollectorService,
    private readonly getChatsResponseBuilderService: GetChatsResponseBuilderService,
  ) {}

  async execute(params: GetChatsExecuteParams): Promise<ChatListResult> {
    const query = this.getChatsQueryNormalizerService.normalize(params);
    const cursorAnchor = await this.getChatsCursorAnchorService.resolve(
      query.userId,
      query.cursor,
    );

    this.logger.log(
      `Fetching chats for user ${query.userId} limit=${query.limit} cursor=${query.cursor?.id ?? 'null'} search=${query.search ?? 'null'} filter=${query.filter}`,
    );

    const collected = await this.getChatsCollectorService.collect({
      ...query,
      cursorAnchor,
    });

    return this.getChatsResponseBuilderService.build(query.limit, collected);
  }
}
