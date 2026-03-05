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
exports.ChangeNameDto = void 0;
const valid_name_decorator_1 = require("src/common/validations/valid-name.decorator");
class ChangeNameDto {
    name;
}
exports.ChangeNameDto = ChangeNameDto;
__decorate([
    (0, valid_name_decorator_1.ValidName)(),
    __metadata("design:type", String)
], ChangeNameDto.prototype, "name", void 0);
//# sourceMappingURL=change-name.dto.js.map