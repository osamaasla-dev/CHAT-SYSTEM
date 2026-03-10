import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class ModerateTextDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  text!: string;
}
