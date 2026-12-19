
import jwt from "jsonwebtoken";
import { randomUUID,randomBytes,createHash} from "node:crypto";

import { env } from "../config/env.js";


export const generateAccessToken = (user) => {

    const payload = {
        role: user.role,
        tokenType: "access"
    };

    const token = jwt.sign(
        payload,
        env.JWT_ACCESS_SECRET,
        {
            algorithm: "HS256",
            expiresIn: env.JWT_ACCESS_EXPIRY,
            issuer: env.JWT_ISSUER,
            audience: env.JWT_AUDIENCE,
            subject: user.id.toString(),
            jwtid: randomUUID()
        }
    );

    return token;
};


export const verifyAccessToken = (token) => {

    const decoded = jwt.verify(
        token,
        env.JWT_ACCESS_SECRET,
        {
            algorithms: ["HS256"],
            issuer: env.JWT_ISSUER,
            audience: env.JWT_AUDIENCE
        }
    );

    if (
        typeof decoded !== "object" ||
        decoded.tokenType !== "access" ||
        typeof decoded.sub !== "string" ||
        typeof decoded.exp !== "number" ||
        !["user", "admin"].includes(decoded.role)
    ) {
        throw new jwt.JsonWebTokenError(
            "Invalid access token payload"
        );
    }

    return decoded;
};


export const generateRefreshToken = () => {

    return randomBytes(64).toString("hex");

};


export const hashRefreshToken = (token) => {

    return createHash("sha256")
        .update(token, "utf8")
        .digest("hex");

};


export const getRefreshTokenExpiry = () => {

    const expiryMs =
        env.REFRESH_TOKEN_EXPIRY_DAYS
        * 24
        * 60
        * 60
        * 1000;

    return new Date(Date.now() + expiryMs);

};
