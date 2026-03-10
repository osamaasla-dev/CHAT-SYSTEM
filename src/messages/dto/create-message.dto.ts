import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ValidId } from 'src/common/validations/valid-id.decorator';

export class CreateMessageDto {
  @ValidId()
  chatId!: string;

  @IsString()
  @IsNotEmpty()
  content!: string;

  @IsOptional()
  @ValidId()
  clientMessageId?: string;
}
