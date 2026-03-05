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
exports.GoogleService = void 0;
const common_1 = require("@nestjs/common");
const google_init_service_1 = require("./services/google-init.service");
const google_callback_service_1 = require("./services/google-callback.service");
let GoogleService = class GoogleService {
    googleInitService;
    googleCallbackService;
    constructor(googleInitService, googleCallbackService) {
        this.googleInitService = googleInitService;
        this.googleCallbackService = googleCallbackService;
    }
    async initiateGoogleLogin() {
        return this.googleInitService.execute();
    }
    async handleGoogleCallback(code, state, response) {
        return this.googleCallbackService.execute(code, state, response);
    }
};
exports.GoogleService = GoogleService;
exports.GoogleService = GoogleService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [google_init_service_1.GoogleInitService,
        google_callback_service_1.GoogleCallbackService])
], GoogleService);
//# sourceMappingURL=google.service.js.map