import jwt from "jsonwebtoken";
import { jwtConfig } from "../config/jwt.js";
import { unauthorized } from "../errors/httpErrors.js";

const getTokenConfig = (type) => {
    const config = jwtConfig[type];

    if (!config) {
        throw unauthorized(`Invalid token type: ${type}`);
    }

    return config;
};

export const signToken = ({ payload, type = "access" }) => {
    const config = getTokenConfig(type);
    return jwt.sign(payload, config.secret, { expiresIn: config.expiresIn, });
};

export const generateTokens = (user, sessionId = null) => {
    const payload = {
        id: user._id,
        email: user.email,
    };

    if (sessionId) {
        payload.sid = sessionId;
    }

    return {
        access: signToken({ payload }),
    };
};

export const verifyToken = ({ token, type = "access" }) => {
    const config = getTokenConfig(type);
    return jwt.verify(token, config.secret);
}
