export declare const CONTACTS_RATE_LIMITS: {
    readonly createContact: {
        readonly keyPrefix: "contacts:create";
        readonly limit: 60;
        readonly windowSeconds: 60;
    };
    readonly deleteContact: {
        readonly keyPrefix: "contacts:delete";
        readonly limit: 60;
        readonly windowSeconds: 60;
    };
};
