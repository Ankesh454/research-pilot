
import { env } from "../config/env.js";

const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
};


export const setAccessTokenCookie = (res, token) => {

    res.cookie("accessToken", token, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000
    });

};


export const clearAccessTokenCookie = (res) => {

    res.clearCookie("accessToken", cookieOptions);

};
