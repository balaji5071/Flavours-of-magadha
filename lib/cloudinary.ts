import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "",
  api_key: process.env.CLOUDINARY_API_KEY || "",
  api_secret: process.env.CLOUDINARY_API_SECRET || "",
  secure: true,
});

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
    const res = await cloudinary.uploader.upload(fileBase64, {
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
    throw new Error("Failed to upload asset to Cloudinary");
  }
}

export async function deleteFromCloudinary(publicId: string): Promise<boolean> {
  try {
    const res = await cloudinary.uploader.destroy(publicId);
    return res.result === "ok";
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    throw new Error("Failed to delete asset from Cloudinary");
  }
}

export default cloudinary;
