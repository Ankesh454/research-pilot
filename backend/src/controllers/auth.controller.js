import asyncHandler from "../utils/asyncHandler.js";

import ApiResponse from "../utils/ApiResponse.js";
import {
    registerUser,
    loginUser,
} from "../services/auth.service.js";
import {
    rotateSession
} from "../services/session.service.js";

import {
    setAccessTokenCookie,
    clearAccessTokenCookie
} from "../utils/cookie.js";

export const register = asyncHandler(

    async (req, res) => {

        const user = await registerUser(
            req.body
        );

        return res.status(201).json(

            new ApiResponse(
                201,
                user,
                "User registered successfully"
            )

        );

    }

);



export const login = asyncHandler(async (req, res) => {

    const { user, accessToken } = await loginUser(req.body);

    setAccessTokenCookie(res, accessToken);

    return res.status(200).json(
        new ApiResponse(
            200,
            user,
            "Login successful"
        )
    );

});

export const getMe = (req, res) => {

    return res.status(200).json(
        new ApiResponse(
            200,
            req.user,
            "User fetched successfully"
        )
    );

};

export const logout = (req, res) => {

    clearAccessTokenCookie(res);

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Logout successful"
        )
    );

};