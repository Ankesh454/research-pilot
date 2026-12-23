import { Router } from "express";

import {
    register,
    login,
    refresh,
    getMe,
    logout
} from "../controllers/auth.controller.js";
import {
    authLimiter
} from "../middlewares/rateLimit.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";


const router = Router();


router.post(

    "/register",

    authLimiter,

    register

);


router.post(

    "/login",

    authLimiter,

    login

);

router.get("/me", authenticate, getMe);
router.post("/refresh", authLimiter, refresh);
router.post("/logout", logout);

export default router;
