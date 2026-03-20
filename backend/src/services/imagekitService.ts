import ImageKit from 'imagekit';
import dotenv from 'dotenv';

dotenv.config();

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY || '',
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY || '',
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || '',
});

export const imagekitService = {
  async uploadVideo(fileBuffer: Buffer, fileName: string) {
    const res = await imagekit.upload({
      file: fileBuffer,
      fileName,
      folder: '/videos',
      useUniqueFileName: true,
      overwriteFile: false,
      isPrivateFile: false,
    });

    return res.url;
  },
};

