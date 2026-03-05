export declare const PASSWORD_RATE_LIMITS: {
    readonly PASSWORD_CHANGE: {
        readonly keyPrefix: "rate:password-change";
        readonly limit: 10;
        readonly windowSeconds: number;
    };
    readonly PASSWORD_RESET_REQUEST: {
        readonly keyPrefix: "rate:password-reset-request";
        readonly limit: 10;
        readonly windowSeconds: number;
    };
    readonly PASSWORD_RESET: {
        readonly keyPrefix: "rate:password-reset";
        readonly limit: 10;
        readonly windowSeconds: number;
    };
};
