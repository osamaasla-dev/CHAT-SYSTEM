export declare const EMAIL_RATE_LIMITS: {
    readonly CHANGE_EMAIL: {
        readonly keyPrefix: "rate:change-email";
        readonly limit: 3;
        readonly windowSeconds: number;
    };
    readonly VERIFY_EMAIL: {
        readonly keyPrefix: "rate:verify-email";
        readonly limit: 3;
        readonly windowSeconds: number;
    };
};
