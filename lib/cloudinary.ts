import { v2 as cloudinary } from "cloudinary";

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured inside .env.local"
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
}

export interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  resource_type: string;
  bytes: number;
}

export async function uploadToCloudinary(
  fileBase64: string,
  folder = "flavours_of_mahadev"
): Promise<CloudinaryUploadResponse> {
  try {
    const client = getCloudinaryConfig();
    const res = await client.uploader.upload(fileBase64, {
      folder,
      resource_type: "auto", // handles both images and videos
    });
    return {
      secure_url: res.secure_url,
      public_id: res.public_id,
      resource_type: res.resource_type,
      bytes: res.bytes,
    };
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to upload asset to Cloudinary");
  }
}

export async function deleteFromCloudinary(publicId: string): Promise<boolean> {
  try {
    const client = getCloudinaryConfig();
    const res = await client.uploader.destroy(publicId);
    return res.result === "ok";
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to delete asset from Cloudinary");
  }
}

export default cloudinary;
