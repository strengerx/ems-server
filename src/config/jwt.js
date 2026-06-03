import { env } from "./env.js";

export const jwtConfig = {
    access: {
        secret: env.JWT_SECRET,
        expiresIn: "15m",
    },
};