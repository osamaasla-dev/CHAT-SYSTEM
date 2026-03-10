import { ValidId } from 'src/common/validations/valid-id.decorator';

export class BlockUserDto {
  @ValidId()
  blockedUserId!: string;
}
