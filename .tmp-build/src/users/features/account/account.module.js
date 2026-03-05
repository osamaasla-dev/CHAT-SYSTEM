"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountModule = void 0;
const common_1 = require("@nestjs/common");
const account_controller_1 = require("./account.controller");
const delete_account_service_1 = require("./services/delete-account.service");
const cancel_delete_account_service_1 = require("./services/cancel-delete-account.service");
const deactivate_account_service_1 = require("./services/deactivate-account.service");
const reactivate_account_service_1 = require("./services/reactivate-account.service");
const users_module_1 = require("src/users/users.module");
const common_module_1 = require("src/common/common.module");
const logging_module_1 = require("src/logging/logging.module");
const sessions_module_1 = require("src/sessions/sessions.module");
let AccountModule = class AccountModule {
};
exports.AccountModule = AccountModule;
exports.AccountModule = AccountModule = __decorate([
    (0, common_1.Module)({
        imports: [
            (0, common_1.forwardRef)(() => users_module_1.UsersModule),
            sessions_module_1.SessionsModule,
            common_module_1.CommonModule,
            logging_module_1.LoggingModule,
        ],
        controllers: [account_controller_1.AccountController],
        providers: [
            delete_account_service_1.DeleteAccountService,
            cancel_delete_account_service_1.CancelDeleteAccountService,
            deactivate_account_service_1.DeactivateAccountService,
            reactivate_account_service_1.ReactivateAccountService,
        ],
    })
], AccountModule);
//# sourceMappingURL=account.module.js.map