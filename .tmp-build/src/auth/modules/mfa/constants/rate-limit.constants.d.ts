export declare const MFA_RATE_LIMITS: {
    readonly MFA_RESEND: {
        readonly keyPrefix: "rate:mfa-resend";
        readonly limit: 5;
        readonly windowSeconds: number;
    };
    readonly MFA_VERIFY: {
        readonly keyPrefix: "rate:mfa-verify";
        readonly limit: 5;
        readonly windowSeconds: number;
    };
};
