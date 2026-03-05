"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidUsername = ValidUsername;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
function ValidUsername(minLength = 6) {
    return (0, common_1.applyDecorators)((0, class_validator_1.IsNotEmpty)({ message: 'Username cannot be empty' }), (0, class_validator_1.IsString)({ message: 'Username must be a string' }), (0, class_validator_1.MinLength)(minLength, {
        message: `Username must be at least ${minLength} characters long`,
    }), (0, class_validator_1.Matches)(/^[a-zA-Z0-9]+$/, {
        message: 'Username must contain only letters and numbers',
    }));
}
//# sourceMappingURL=valid-username.decorator.js.map