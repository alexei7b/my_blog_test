import dns from 'node:dns';

import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import 'dotenv/config';
import cors from 'cors';


import { avatarStorage, postStorage } from './cloudinary.js';


import { regesterValidation, loginValidation, postCreateValidation } from './validations.js';



import { checkAuth, handleValidationErrors } from './utils/index.js'
import { PostControllers, UserControllers, CommentController } from './controllers/index.js';

dns.setServers(['8.8.8.8']);


const app = express();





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
        cb(new Error('Only JPEG, PNG, WEBP and AVIF images are allowed'));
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


app.get('/', (req, res) => {
    res.json({
        message: 'My Blog API is running',
        status: 'OK'
    })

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
        url: req.file.path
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

const PORT = process.env.PORT || 4444;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server OK on port ${PORT}`);
});