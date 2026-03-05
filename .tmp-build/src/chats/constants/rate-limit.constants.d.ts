export declare const CHAT_RATE_LIMITS: {
    readonly deleteChat: {
        readonly keyPrefix: "chats:delete";
        readonly limit: 30;
        readonly windowSeconds: 60;
    };
    readonly clearChat: {
        readonly keyPrefix: "chats:clear";
        readonly limit: 30;
        readonly windowSeconds: 60;
    };
    readonly muteChat: {
        readonly keyPrefix: "chats:mute";
        readonly limit: 60;
        readonly windowSeconds: 60;
    };
};
