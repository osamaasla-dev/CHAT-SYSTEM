import { ValidId } from 'src/common/validations/valid-id.decorator';

export class MessageChatIdParamDto {
  @ValidId()
  chatId!: string;
}
