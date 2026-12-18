
import 'dotenv/config';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'node:fs';
import path from 'node:path';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const filePath = path.resolve(
    'uploads/avatars/f5b397ff-8c0d-41d7-9fb8-663853fffef8.avif'
);

const main = async () => {
    console.log('Cloud:', process.env.CLOUDINARY_CLOUD_NAME);
    console.log('File exists:', fs.existsSync(filePath));

    if (!fs.existsSync(filePath)) {
        throw new Error('Local image not found');
    }

    try {
        const result = await cloudinary.uploader.upload(filePath, {
            folder: 'saptefrati-blog/avatars',
            public_id: 'migration-test-avatar',
            resource_type: 'image',
            overwrite: true
        });

        console.log('\nUPLOAD SUCCESS');
        console.log('Public ID:', result.public_id);
        console.log('Secure URL:', result.secure_url);
        console.log('Format:', result.format);

        const check = await cloudinary.api.resource(
            result.public_id,
            { resource_type: 'image' }
        );

        console.log('\nRESOURCE CHECK SUCCESS');
        console.log('Public ID:', check.public_id);
        console.log('URL:', check.secure_url);

    } catch (error) {
        console.error('\nCLOUDINARY ERROR');
        console.error('Message:', error.message);
        console.error('HTTP:', error.http_code);
        console.error(error);
    }
};

main();
