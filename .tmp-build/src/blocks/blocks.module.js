"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlocksModule = void 0;
const common_1 = require("@nestjs/common");
const blocks_controller_1 = require("./blocks.controller");
const delete_block_service_1 = require("./services/delete-block.service");
const create_block_service_1 = require("./services/create-block.service");
const prisma_module_1 = require("src/prisma/prisma.module");
const get_blocked_users_service_1 = require("./services/get-blocked-users.service");
const get_blocked_users_count_service_1 = require("./services/get-blocked-users-count.service");
const block_repository_1 = require("./repositories/block.repository");
const sessions_module_1 = require("src/sessions/sessions.module");
const common_module_1 = require("src/common/common.module");
const blocks_service_1 = require("./blocks.service");
let BlocksModule = class BlocksModule {
};
exports.BlocksModule = BlocksModule;
exports.BlocksModule = BlocksModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, sessions_module_1.SessionsModule, common_module_1.CommonModule],
        controllers: [blocks_controller_1.BlocksController],
        providers: [
            block_repository_1.BlockRepository,
            get_blocked_users_service_1.GetBlockedUsersService,
            get_blocked_users_count_service_1.GetBlockedUsersCountService,
            delete_block_service_1.DeleteBlockService,
            create_block_service_1.CreateBlockService,
            blocks_service_1.BlocksService,
        ],
        exports: [blocks_service_1.BlocksService],
    })
], BlocksModule);
//# sourceMappingURL=blocks.module.js.map