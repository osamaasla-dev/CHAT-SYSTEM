export declare const ACCOUNT_RATE_LIMITS: {
    readonly LOGIN: {
        readonly keyPrefix: "rate:login";
        readonly limit: 5;
        readonly windowSeconds: number;
    };
    readonly SIGNUP: {
        readonly keyPrefix: "rate:signup";
        readonly limit: 3;
        readonly windowSeconds: number;
    };
};
