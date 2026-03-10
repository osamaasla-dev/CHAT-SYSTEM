import { ValidId } from 'src/common/validations/valid-id.decorator';

export class ChangeAvatarDto {
  @ValidId()
  avatarMediaId!: string;
}
