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
exports.MfaCodeDto = void 0;
const class_validator_1 = require("class-validator");
const mfa_constants_1 = require("../constants/mfa.constants");
class MfaCodeDto {
    code;
}
exports.MfaCodeDto = MfaCodeDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'MFA code is required' }),
    (0, class_validator_1.MinLength)(mfa_constants_1.MFA_CODE_LENGTH, {
        message: `MFA code must be at least ${mfa_constants_1.MFA_CODE_LENGTH} characters`,
    }),
    (0, class_validator_1.Matches)(/^\d+$/, { message: 'MFA code must contain only numbers' }),
    __metadata("design:type", String)
], MfaCodeDto.prototype, "code", void 0);
//# sourceMappingURL=mfa.code.dto.js.map