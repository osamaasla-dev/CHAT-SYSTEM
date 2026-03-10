import { ValidId } from 'src/common/validations/valid-id.decorator';

export class MarkChatMessagesSeenDto {
  @ValidId()
  chatId!: string;
}
