export declare const BLOCK_RATE_LIMITS: {
    readonly createBlock: {
        readonly keyPrefix: "blocks:create";
        readonly limit: 30;
        readonly windowSeconds: 60;
    };
    readonly deleteBlock: {
        readonly keyPrefix: "blocks:delete";
        readonly limit: 20;
        readonly windowSeconds: 60;
    };
};
