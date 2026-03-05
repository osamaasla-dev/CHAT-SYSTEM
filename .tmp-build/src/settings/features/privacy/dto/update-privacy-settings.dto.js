"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdatePrivacySettingsDto = void 0;
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class UpdatePrivacySettingsDto {
    presenceVisibility;
    readReceiptsVisibility;
    avatarVisibility;
    usernameSearch;
    allowDirectMessages;
}
exports.UpdatePrivacySettingsDto = UpdatePrivacySettingsDto;
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdatePrivacySettingsDto.prototype, "presenceVisibility", void 0);
__decorate([
    (0, class_validator_1.IsBoolean)(),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdatePrivacySettingsDto.prototype, "readReceiptsVisibility", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(client_1.PrivacyLevel),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdatePrivacySettingsDto.prototype, "avatarVisibility", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(client_1.PrivacyLevel),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdatePrivacySettingsDto.prototype, "usernameSearch", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(client_1.PrivacyLevel),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], UpdatePrivacySettingsDto.prototype, "allowDirectMessages", void 0);
//# sourceMappingURL=update-privacy-settings.dto.js.map