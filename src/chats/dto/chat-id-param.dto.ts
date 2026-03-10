import { ValidId } from 'src/common/validations/valid-id.decorator';

export class ChatIdParamDto {
  @ValidId()
  chatId!: string;
}
