import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import dotenv from 'dotenv';

dotenv.config();

const r2 = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT || '',
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  },
});

export const s3Service = {
  // Generate a presigned URL for uploading a file to R2
  async getUploadUrl(bucketName: string, key: string) {
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
    });
    return getSignedUrl(r2, command, { expiresIn: 3600 });
  },

  // Generate a presigned URL for downloading a file from R2
  async getDownloadUrl(bucketName: string, key: string) {
    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: key,
    });
    return getSignedUrl(r2, command, { expiresIn: 3600 });
  },
};
