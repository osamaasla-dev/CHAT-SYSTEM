import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyEmailQueryDto {
  @IsString({ message: 'Token must be a string' })
  @IsNotEmpty({ message: 'Token is required' })
  token!: string;
}
