import { ValidId } from 'src/common/validations/valid-id.decorator';

export class SessionIdParamDto {
  @ValidId()
  sessionId!: string;
}
