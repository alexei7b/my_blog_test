
import 'dotenv/config';
import dns from 'node:dns';
import mongoose from 'mongoose';
import path from 'node:path';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';

import UserModel from './models/User.js';
import PostModel from './models/Post.js';

dns.setServers(['8.8.8.8', '1.1.1.1']);

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadsDir = path.resolve('uploads');
const applyChanges = process.argv.includes('--apply');

const stats = {
    READY: 0,
    SUCCESS: 0,
    SKIPPED: 0,
    MISSING: 0,
    FAILED: 0
};

function getLocalFile(url) {
    if (!url || !url.startsWith('/uploads/')) {
        return null;
    }

    const relativePath = url.replace(/^\/uploads\//, '');
    const filePath = path.resolve(uploadsDir, relativePath);

    if (!filePath.startsWith(uploadsDir + path.sep)) {
        return null;
    }

    return filePath;
}

function getErrorDetails(error) {
    return {
        message:
            error?.error?.message ||
            error?.message ||
            String(error),

        httpCode:
            error?.error?.http_code ||
            error?.http_code ||
            error?.statusCode,

        name: error?.name
    };
}

function getPublicId(filePath, collection, folder) {
    const relativePath = path.relative(uploadsDir, filePath);

    const hash = createHash('sha256')
        .update(`${collection}:${relativePath}`)
        .digest('hex')
        .slice(0, 16);

    const originalName = path.basename(
        filePath,
        path.extname(filePath)
    ).replace(/[^a-zA-Z0-9_-]/g, '-');

    return `saptefrati-blog/${folder}/${hash}-${originalName}`;
}

async function findCloudinaryResource(publicId) {
    try {
        return await cloudinary.api.resource(publicId, {
            resource_type: 'image',
            type: 'upload'
        });
    } catch (error) {
        const details = getErrorDetails(error);

        if (Number(details.httpCode) === 404) {
            return null;
        }

        throw error;
    }
}

async function migrateImage(document, field, folder, collection) {
    const oldUrl = document[field];

    if (!oldUrl || !oldUrl.startsWith('/uploads/')) {
        return 'SKIPPED';
    }

    const filePath = getLocalFile(oldUrl);

    if (!filePath || !fs.existsSync(filePath)) {
        console.log(`MISSING: ${oldUrl}`);
        return 'MISSING';
    }

    const publicId = getPublicId(
        filePath,
        collection,
        folder
    );

    console.log(`\nProcessing: ${oldUrl}`);
    console.log(`Public ID: ${publicId}`);

    if (!applyChanges) {
        console.log('[DRY RUN] Ready for migration');
        return 'READY';
    }

    try {
        let result = await findCloudinaryResource(publicId);

        if (result) {
            console.log('Cloudinary resource already exists');
        } else {
            console.log('Uploading to Cloudinary...');

            result = await cloudinary.uploader.upload(filePath, {
                public_id: publicId,
                resource_type: 'image',
                overwrite: false,
                unique_filename: false
            });

            console.log('Upload successful');
        }

        if (!result?.secure_url) {
            throw new Error('Cloudinary secure_url is missing');
        }

        const updateResult = await document.constructor.updateOne(
            {
                _id: document._id,
                [field]: oldUrl
            },
            {
                $set: {
                    [field]: result.secure_url
                }
            }
        );

        if (updateResult.modifiedCount === 0) {
            const current = await document.constructor.findById(
                document._id
            );

            if (current?.[field] === result.secure_url) {
                console.log('Already migrated');
                return 'SKIPPED';
            }

            console.log('MongoDB document was not updated');
            return 'FAILED';
        }

        console.log('MIGRATED SUCCESSFULLY');
        console.log(`New URL: ${result.secure_url}`);

        return 'SUCCESS';

    } catch (error) {
        const details = getErrorDetails(error);

        console.error('\n========== MIGRATION ERROR ==========');
        console.error('File:', oldUrl);
        console.error('Message:', details.message);
        console.error('HTTP:', details.httpCode);
        console.error('Name:', details.name);
        console.error('=====================================\n');

        return 'FAILED';
    }
}

async function main() {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is missing');
    }

    if (
        !process.env.CLOUDINARY_CLOUD_NAME ||
        !process.env.CLOUDINARY_API_KEY ||
        !process.env.CLOUDINARY_API_SECRET
    ) {
        throw new Error('Cloudinary credentials are missing');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('MongoDB connected');
    console.log(applyChanges ? 'MODE: APPLY' : 'MODE: DRY RUN');

    try {
        const users = await UserModel.find({
            avatarUrl: { $regex: '^/uploads/' }
        });

        console.log(`\nFound ${users.length} old avatars`);

        for (const user of users) {
            const result = await migrateImage(
                user,
                'avatarUrl',
                'avatars',
                'users'
            );

            stats[result]++;
        }

        const posts = await PostModel.find({
            imageUrl: { $regex: '^/uploads/' }
        });

        console.log(`\nFound ${posts.length} old post images`);

        for (const post of posts) {
            const result = await migrateImage(
                post,
                'imageUrl',
                'posts',
                'posts'
            );

            stats[result]++;
        }

        console.log('\n========== MIGRATION SUMMARY ==========');
        console.table(stats);

        if (stats.FAILED > 0 || stats.MISSING > 0) {
            console.log('WARNING: Some images were not migrated.');
        } else if (applyChanges) {
            console.log('MIGRATION COMPLETED SUCCESSFULLY');
        }

    } finally {
        await mongoose.disconnect();
        console.log('\nMongoDB disconnected');
    }
}

main().catch(error => {
    console.error('MIGRATION ERROR:', getErrorDetails(error));
    process.exitCode = 1;
});
