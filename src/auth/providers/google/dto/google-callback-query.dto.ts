import { IsNotEmpty, IsString } from 'class-validator';

export class GoogleCallbackQueryDto {
  @IsString({ message: 'Code must be a string' })
  @IsNotEmpty({ message: 'Code is required' })
  code!: string;

  @IsString({ message: 'State must be a string' })
  @IsNotEmpty({ message: 'State is required' })
  state!: string;
}
