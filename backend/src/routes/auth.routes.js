import { Router } from "express";

import {
    register,
    login,
    refresh
} from "../controllers/auth.controller.js";

import {
    registerSchema,
    loginSchema,
    refreshSchema
} from "../validators/auth.validator.js";

import {
    validate
} from "../middlewares/validate.middleware.js";

import {
    authLimiter
} from "../middlewares/rateLimit.middleware.js";


const router = Router();


router.post(

    "/register",

    authLimiter,

    validate(registerSchema),

    register

);


router.post(

    "/login",

    authLimiter,

    validate(loginSchema),

    login

);

router.post(
    "/refresh",
    authLimiter,
    validate(refreshSchema),
    refresh
);

export default router;
