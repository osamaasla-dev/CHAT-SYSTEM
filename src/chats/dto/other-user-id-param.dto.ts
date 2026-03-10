import { ValidId } from 'src/common/validations/valid-id.decorator';

export class OtherUserIdParamDto {
  @ValidId()
  otherUserId!: string;
}
