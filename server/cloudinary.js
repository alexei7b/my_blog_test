
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const createStorage = (folder) => new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => ({
        folder: `saptefrati-blog/${folder}`,
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'avif']
    })
});

export const avatarStorage = createStorage('avatars');
export const postStorage = createStorage('posts');

export default cloudinary;
