import { v2 as cloudinary } from 'cloudinary';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadFile(file: File, folder: string): Promise<string> {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // If Cloudinary env vars are present, upload to Cloudinary
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
      try {
        return await new Promise<string>((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: `porto-haikal/${folder}`,
                    resource_type: 'auto',
                },
                (error, result) => {
                    if (error) {
                        console.error("Cloudinary Upload Error:", error);
                        reject(error);
                    } else if (result) {
                        resolve(result.secure_url);
                    }
                }
            );

            uploadStream.end(buffer);
        });
      } catch (err) {
        console.warn("Cloudinary upload failed, falling back to local storage:", err);
      }
    }

    // Fallback: save to public/uploads/${folder}/...
    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
    await mkdir(uploadDir, { recursive: true });
    const filePath = path.join(uploadDir, fileName);
    await writeFile(filePath, buffer);

    return `/uploads/${folder}/${fileName}`;
}

/**
 * If Cloudinary is configured, upload a base64 Data URI and return its CDN URL.
 * Otherwise return the original Data URI unchanged so serverless environments still work.
 */
export async function uploadDataUri(dataUri: string, folder: string): Promise<string> {
    if (!dataUri.startsWith("data:image/")) {
        return dataUri;
    }

    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
        try {
            const result = await cloudinary.uploader.upload(dataUri, {
                folder: `porto-haikal/${folder}`,
                resource_type: "image",
            });
            if (result?.secure_url) {
                return result.secure_url;
            }
        } catch (err) {
            console.warn("Cloudinary Data URI upload failed, keeping Data URI:", err);
        }
    }

    return dataUri;
}


