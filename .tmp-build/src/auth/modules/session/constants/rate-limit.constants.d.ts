export declare const SESSION_RATE_LIMITS: {
    readonly REFRESH: {
        readonly keyPrefix: "rate:refresh-tokens";
        readonly limit: 10;
        readonly windowSeconds: number;
    };
    readonly INTROSPECTION: {
        readonly keyPrefix: "rate:token-introspection";
        readonly limit: 30;
        readonly windowSeconds: number;
    };
};
