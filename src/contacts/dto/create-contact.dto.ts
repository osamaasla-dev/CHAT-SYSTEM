import { ValidId } from 'src/common/validations/valid-id.decorator';

export class CreateContactDto {
  @ValidId()
  contactId!: string;
}
