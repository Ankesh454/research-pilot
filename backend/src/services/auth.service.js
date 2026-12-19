import User from "../models/user.model.js";

import ApiError from "../utils/ApiError.js";
import { generateAccessToken } from "../utils/token.js";
import { createSession } from "./session.service.js";
import {
    hashPassword,
    comparePassword
} from "../utils/password.js";

import { randomBytes } from "node:crypto";


const dummyPasswordHash = await hashPassword(
    randomBytes(32).toString("hex")
);


const sanitizeUser = (user) => {

    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt
    };

};


export const registerUser = async ({
    name,
    email,
    password
}) => {

    const existingUser = await User.exists({
        email
    });

    if (existingUser) {

        throw new ApiError(
            409,
            "Unable to register with this email"
        );

    }

    const passwordHash = await hashPassword(
        password
    );

    try {

        const user = await User.create({

            name,
            email,
            passwordHash

        });

        return sanitizeUser(user);

    } catch (error) {

        if (error.code === 11000) {

            throw new ApiError(
                409,
                "Unable to register with this email"
            );

        }

        throw error;

    }

};


export const verifyCredentials = async ({
    email,
    password
}) => {

    const user = await User.findOne({
        email
    }).select("+passwordHash");


    const isPasswordValid = await comparePassword(

        password,

        user?.passwordHash || dummyPasswordHash

    );


    if (
        !user ||
        !isPasswordValid ||
        user.status !== "active"
    ) {

        throw new ApiError(
            401,
            "Invalid email or password"
        );

    }

    return sanitizeUser(user);

};



export const loginUser = async (credentials) => {

    const user = await verifyCredentials(credentials);

    const accessToken = generateAccessToken(user);

    await User.updateOne(
        { _id: user.id },
        {
            $set: {
                lastLoginAt: new Date()
            }
        }
    );

    return {
        user,
        accessToken
    };
};