export declare const ACCOUNT_RATE_LIMITS: {
    readonly deleteAccount: {
        readonly keyPrefix: "account:delete";
        readonly limit: 10;
        readonly windowSeconds: number;
    };
    readonly cancelDelete: {
        readonly keyPrefix: "account:delete:cancel";
        readonly limit: 10;
        readonly windowSeconds: number;
    };
    readonly deactivateAccount: {
        readonly keyPrefix: "account:deactivate";
        readonly limit: 10;
        readonly windowSeconds: number;
    };
    readonly reactivateAccount: {
        readonly keyPrefix: "account:reactivate";
        readonly limit: 10;
        readonly windowSeconds: number;
    };
};
