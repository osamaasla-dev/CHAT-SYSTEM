import { ValidId } from 'src/common/validations/valid-id.decorator';

export class MessageIdParamDto {
  @ValidId()
  messageId!: string;
}
