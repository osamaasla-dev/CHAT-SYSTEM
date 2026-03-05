export declare function cryptoHash(token: string): string;
export declare function generateToken(): {
    rawToken: string;
    digest: string;
    expiresAt: Date;
};
