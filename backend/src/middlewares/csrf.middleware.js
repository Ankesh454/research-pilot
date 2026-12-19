
import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";


export const csrfProtection = (req, res, next) => {

    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    if (safeMethods.includes(req.method)) {
        return next();
    }

    const origin = req.get("Origin");

    const trustedOrigin = new URL(env.CLIENT_URL).origin;

    if (origin !== trustedOrigin) {

        return next(
            new ApiError(403, "Untrusted request origin")
        );

    }

    next();

};
