"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var FrontendRedirectService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FrontendRedirectService = void 0;
const common_1 = require("@nestjs/common");
let FrontendRedirectService = FrontendRedirectService_1 = class FrontendRedirectService {
    logger = new common_1.Logger(FrontendRedirectService_1.name);
    redirect(response, baseUrl, status) {
        if (!baseUrl || response.sent) {
            return;
        }
        try {
            const target = new URL(baseUrl);
            if (status) {
                target.searchParams.set('status', status);
            }
            const targetUrl = target.toString();
            const escapedUrl = targetUrl.replace(/"/g, '&quot;');
            const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Redirecting...</title>
    <meta http-equiv="refresh" content="0;url=${escapedUrl}" />
    <script>
      try {
        window.location.href = ${JSON.stringify(targetUrl)};
      } catch (err) {
        console.error('Failed to redirect automatically', err);
      }
    </script>
    <style>
      body { font-family: sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
      .card { text-align: center; }
      .url { word-break: break-all; color: #555; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Redirecting...</h1>
      <p>If you are not redirected automatically, <a href="${escapedUrl}">click here</a>.</p>
      <p class="url">${escapedUrl}</p>
    </div>
  </body>
</html>`;
            response
                .status(200)
                .header('Cache-Control', 'no-store')
                .type('text/html')
                .send(html);
            this.logger.log('redirected to frontend via HTML bridge', targetUrl);
        }
        catch (error) {
            const err = error instanceof Error ? error : new Error(String(error));
            this.logger.warn('Invalid FRONTEND_REDIRECT_URL, skipping redirect', err);
        }
    }
};
exports.FrontendRedirectService = FrontendRedirectService;
exports.FrontendRedirectService = FrontendRedirectService = FrontendRedirectService_1 = __decorate([
    (0, common_1.Injectable)()
], FrontendRedirectService);
//# sourceMappingURL=frontend-redirect.service.js.map