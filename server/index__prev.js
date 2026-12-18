import dns from 'node:dns';
import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import 'dotenv/config';
import cors from 'cors';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';


import { regesterValidation, loginValidation, postCreateValidation } from './validations.js';


// import checkAuth from './utils/checkAuth.js';
// import handleValidationErrors from './utils/handleValidationErrors.js';
import { checkAuth, handleValidationErrors } from './utils/index.js'
import { PostControllers, UserControllers, CommentController } from './controllers/index.js';

dns.setServers(['8.8.8.8']);

const app = express();

const uploadsPath = path.resolve('uploads');

fs.mkdirSync(path.join(uploadsPath, 'avatars'), { recursive: true });
fs.mkdirSync(path.join(uploadsPath, 'posts'), { recursive: true });


const avatarStorage = multer.diskStorage({
    destination: (_, __, cb) => {
        cb(null, 'uploads/avatars');
    },
    filename: (_, file, cb) => {
        const uniqueName = crypto.randomUUID();
        const extension = path.extname(file.originalname);

        cb(null, `${uniqueName}${extension}`);
    }
});

const postStorage = multer.diskStorage({
    destination: (_, __, cb) => {
        cb(null, 'uploads/posts');
    },
    filename: (_, file, cb) => {
        const uniqueName = crypto.randomUUID();
        const extension = path.extname(file.originalname);

        cb(null, `${uniqueName}${extension}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/avif'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPEG, PNG and WEBP images are allowed'));
    }
};

const uploadAvatar = multer({
    storage: avatarStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter
});

const uploadPost = multer({
    storage: postStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter
});



app.use(express.json());
app.use(cors());

app.use('/uploads', express.static(path.resolve('uploads')));

app.get('/', (req, res) => {
    res.send('hello Vasya!');
})

app.get('/tags', PostControllers.getLastTags);

app.get('/auth/me', checkAuth, UserControllers.getMe);
app.get('/posts', PostControllers.getAll);
app.get('/posts/tags', PostControllers.getLastTags);
app.get('/posts/:id', PostControllers.getOne);
app.get('/tags/:name', PostControllers.getByTag);

app.patch('/posts/:id/views', PostControllers.increaseViews);

app.post('/posts', checkAuth, postCreateValidation, handleValidationErrors, PostControllers.create);


// Loading avatars
app.patch('/users/avatar', checkAuth, uploadAvatar.single('image'), UserControllers.updateAvatar)

// Loading img posts
app.post('/upload', checkAuth, uploadPost.single('image'), (req, res) => {
    res.json({
        url: `/uploads/posts/${req.file.filename}`
    });
});
app.patch('/posts/:id', checkAuth, postCreateValidation, PostControllers.update);
app.delete('/posts/:id', checkAuth, PostControllers.remove);


app.post('/auth/login', loginValidation, handleValidationErrors, UserControllers.login);


app.post('/auth/register', regesterValidation, handleValidationErrors, UserControllers.register)
app.post('/posts/:id/comments', checkAuth, CommentController.create);
app.get('/posts/:id/comments', CommentController.getByPost);
app.get('/comments', CommentController.getAll);


mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('DB OK')
    })
    .catch((err) => console.log('DB error', err));

app.listen(4444, (err) => {
    if (err) {
        return console.log(err);
    }
    console.log('Server OK');
})