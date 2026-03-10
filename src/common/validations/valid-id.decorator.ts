import { applyDecorators } from '@nestjs/common';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export function ValidId() {
  return applyDecorators(
    IsString({ message: 'ID must be a string' }),
    IsNotEmpty({ message: 'ID cannot be empty' }),
    MaxLength(64, { message: 'ID must be at most 64 characters long' }),
  );
}
