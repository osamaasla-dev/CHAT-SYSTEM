import { ValidId } from 'src/common/validations/valid-id.decorator';

export class ContactIdParamDto {
  @ValidId()
  contactId!: string;
}
