export interface UploadImageParams {
    stream: NodeJS.ReadableStream | undefined;
    folder?: string;
}
export interface UploadImageResult {
    publicId: string;
    url: string;
}
export interface DeleteImageResult {
    publicId: string;
    result: string;
}
export interface ModeratedUploadResult {
    mediaId: string;
    publicId: string;
}
export interface UseMediaForAvatarParams {
    userId: string;
    newMediaId: string;
    previousAvatarMediaId?: string;
}
export interface UseMediaForAvatarResult {
    mediaId: string;
    publicId: string;
}
