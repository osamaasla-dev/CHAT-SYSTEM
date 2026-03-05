export interface UploadImageParams {
  /** Raw binary data for the image. */
  stream: NodeJS.ReadableStream | undefined;
  /** Optional Cloudinary folder to organize assets. */
  folder?: string;
}

export interface UploadImageResult {
  publicId: string;
  /** Direct URL to the uploaded image (as returned by Cloudinary). */
  url: string;
}

export interface DeleteImageResult {
  publicId: string;
  result: string;
}

// Minimal response for moderated media uploads, returned to the frontend.
// Frontend only needs identifiers; URL is generated on demand from publicId.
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
