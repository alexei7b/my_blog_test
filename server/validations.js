import { body } from 'express-validator';


export const loginValidation = [
    body("email", "Wrong email format").isEmail(),
    body("password", "Password must be at least 5 simbols").isLength({ min: 5 }),
];

export const regesterValidation = [
    body("email", "Wrong email format").isEmail(),
    body("password", "Password must be at least 5 simbols").isLength({ min: 5 }),
    body("fullName", "Name must be at least 3 simbols").isLength({ min: 3 }),
    body("avatar", "Wrong URL address").optional().isURL()
];

export const postCreateValidation = [
    body("title", "Enter the article title").isLength({ min: 3 }).isString(),
    body("text", "Password must be at least 5 simbols").isLength({ min: 10 }).isString(),
    body("tags", "Tags must be an array").optional().isArray(),
    body("imageUrl", "Please enter a valid image URL").optional().isString()
];