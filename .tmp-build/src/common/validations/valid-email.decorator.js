"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidEmail = ValidEmail;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
function ValidEmail() {
    return (0, common_1.applyDecorators)((0, class_validator_1.IsNotEmpty)({ message: 'Email cannot be empty' }), (0, class_validator_1.IsEmail)({}, { message: 'Email must be a valid email' }));
}
//# sourceMappingURL=valid-email.decorator.js.map