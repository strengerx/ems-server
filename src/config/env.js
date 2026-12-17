import dotenv from "dotenv";
dotenv.config();

export const env = {
    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: process.env.PORT || 3000,
    MONGODB_URI: process.env.MONGODB_URI || "mongodb://localhost:27017/ems",
    JWT_SECRET: process.env.JWT_SECRET || "please-change-this-secret",
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
};

const requiredEnvs = ["MONGODB_URI", "JWT_SECRET"];

const validateEnv = () => {
    const missing = requiredEnvs.filter(key => !process.env[key]);
    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
    }
};

validateEnv();

export default env;

if (env.JWT_SECRET.length < 32 || env.JWT_SECRET.startsWith("replace-with-") || ["please-change-this-secret", "your-jwt-secret"].includes(env.JWT_SECRET)) {
    throw new Error("JWT_SECRET must be a private random value of at least 32 characters");
}
