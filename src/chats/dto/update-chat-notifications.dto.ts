import { IsBoolean, IsISO8601, IsOptional } from 'class-validator';

export class UpdateMuteChatNotificationsDto {
  @IsBoolean()
  mute!: boolean;

  @IsOptional()
  @IsISO8601()
  muteUntil?: string | null;

  @IsOptional()
  @IsBoolean()
  muteForever?: boolean;
}
