"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidName = ValidName;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
function ValidName(minLength = 2) {
    return (0, common_1.applyDecorators)((0, class_validator_1.IsNotEmpty)({ message: 'Name cannot be empty' }), (0, class_validator_1.IsString)({ message: 'Name must be a string' }), (0, class_validator_1.MinLength)(minLength, {
        message: `Name must be at least ${minLength} characters long`,
    }), (0, class_validator_1.Matches)(/^[\p{L}\s'-]+$/u, {
        message: 'Name contains invalid characters',
    }));
}
//# sourceMappingURL=valid-name.decorator.js.map