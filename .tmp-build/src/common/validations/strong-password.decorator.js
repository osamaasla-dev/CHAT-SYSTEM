"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StrongPassword = StrongPassword;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
function StrongPassword() {
    return (0, common_1.applyDecorators)((0, class_validator_1.IsString)({ message: 'Password is required' }), (0, class_validator_1.MinLength)(8, { message: 'Password must be at least 8 characters' }), (0, class_validator_1.Matches)(/^\S+$/, { message: 'Password must not contain spaces' }), (0, class_validator_1.Matches)(/[A-Z]/, { message: 'Password must contain an uppercase letter' }), (0, class_validator_1.Matches)(/[a-z]/, { message: 'Password must contain a lowercase letter' }), (0, class_validator_1.Matches)(/[0-9]/, { message: 'Password must contain a number' }), (0, class_validator_1.Matches)(/[^A-Za-z0-9]/, {
        message: 'Password must contain a special character',
    }));
}
//# sourceMappingURL=strong-password.decorator.js.map