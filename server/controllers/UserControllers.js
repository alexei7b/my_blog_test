import UserModel from '../models/User.js';
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';






export const login = async (req, res) => {
    try {
        const user = await UserModel.findOne({ email: req.body.email })

        if (!user) {
            return res.status(404).json({
                message: 'There was no found user'
            })
        }

        const isValidPass = await bcrypt.compare(req.body.password, user._doc.passwordHash);

        if (!isValidPass) {
            return res.status(404).json({
                message: 'Wrong login or password'
            })
        }

        const token = jwt.sign(
            {
                _id: user._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '30d'
            }
        )

        const { passwordHash, ...userData } = user._doc;

        res.json({
            ...userData,
            token
        })
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: `Something went wrong. Can't login`
        })
    }
}



export const register = async (req, res) => {
    console.log('🔥 REGISTER CONTROLLER CALLED!');

    try {
        console.log(req.body);
        console.log('REGISTRATION DATA:', req.body);

        const password = req.body.password;
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        const doc = new UserModel({
            email: req.body.email,
            fullName: req.body.fullName,
            avatarUrl: req.body.avatarUrl,
            passwordHash: hash
        })
        const user = await doc.save();
        console.log('SAVED USER:', user.toObject());


        const token = jwt.sign({
            _id: user._id
        }, process.env.JWT_SECRET, {
            expiresIn: '30d'
        });

        const { passwordHash, ...userData } = user._doc
        res.json({
            ...userData,
            token
        });
    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Something went wrong. Can't registered"
        })
    }
}

export const updateAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Image is required'
            });
        }
        const user = await UserModel.findByIdAndUpdate(
            req.userId,
            {
                avatarUrl: req.file.path
            },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        const { passwordHash, ...userData } = user._doc;
        res.json(userData);
    } catch (err) {
        console.log(err);

        res.status(500).json({
            message: 'Failed to update avatar'
        })
    }
}

export const getMe = async (req, res) => {
    try {
        const user = await UserModel.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        const { passwordHash, ...userData } = user._doc;

        res.json(userData)
    } catch (err) {
        console.log(err)
        res.status(500).json({
            message: "Something went wrong. Can't found User with this token"
        })
    }
}