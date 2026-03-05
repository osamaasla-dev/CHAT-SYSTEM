export declare const PROFILE_RATE_LIMITS: {
    readonly getMyProfile: {
        readonly keyPrefix: "profile:get";
        readonly limit: 30;
        readonly windowSeconds: 60;
    };
    readonly deleteAvatar: {
        readonly keyPrefix: "profile:avatar:delete";
        readonly limit: 5;
        readonly windowSeconds: number;
    };
    readonly changeName: {
        readonly keyPrefix: "profile:name:change";
        readonly limit: 1;
        readonly windowSeconds: number;
    };
    readonly changeAvatar: {
        readonly keyPrefix: "profile:avatar:change";
        readonly limit: 5;
        readonly windowSeconds: number;
    };
};
