import { IsNotEmpty, IsString } from 'class-validator';

export class ChangeAvatarDto {
  @IsString()
  @IsNotEmpty()
  avatarMediaId!: string;
}
