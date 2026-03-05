import { IsString } from 'class-validator';

export class MarkChatMessagesSeenDto {
  @IsString()
  chatId!: string;
}
