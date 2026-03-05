"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpErrorFilter = void 0;
const common_1 = require("@nestjs/common");
let HttpErrorFilter = class HttpErrorFilter {
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const { statusCode, message } = this.normalize(exception);
        const payload = {
            status: 'error',
            statusCode,
            message,
        };
        if ('code' in response && typeof response.code === 'function') {
            response.code(statusCode).send(payload);
            return;
        }
        if ('status' in response && typeof response.status === 'function') {
            response.status(statusCode).send(payload);
            return;
        }
        const rawResponse = response;
        rawResponse.statusCode = statusCode;
        rawResponse.setHeader('Content-Type', 'application/json');
        rawResponse.end(JSON.stringify(payload));
    }
    normalize(exception) {
        if (exception instanceof common_1.HttpException) {
            const status = exception.getStatus();
            const response = exception.getResponse();
            if (typeof response === 'string') {
                return { statusCode: status, message: response };
            }
            if (response &&
                typeof response === 'object' &&
                'message' in response &&
                response.message) {
                return {
                    statusCode: status,
                    message: response.message,
                };
            }
            return { statusCode: status, message: exception.message };
        }
        return {
            statusCode: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
            message: 'Internal server error',
        };
    }
};
exports.HttpErrorFilter = HttpErrorFilter;
exports.HttpErrorFilter = HttpErrorFilter = __decorate([
    (0, common_1.Catch)()
], HttpErrorFilter);
//# sourceMappingURL=http-exception.filter.js.map