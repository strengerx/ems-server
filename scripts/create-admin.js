import mongoose from "mongoose";
import { env } from "../src/config/env.js";
import Employee from "../src/models/employee.model.js";
import { hashPassword } from "../src/utils/hash.js";

const email = process.env.EMS_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.EMS_ADMIN_PASSWORD;
const name = process.env.EMS_ADMIN_NAME?.trim() || "EMS Administrator";
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password
        || password.length < 12 || Buffer.byteLength(password) > 72) {
    console.error("Set EMS_ADMIN_EMAIL and EMS_ADMIN_PASSWORD (12–72 bytes) securely before running.");
    process.exit(1);
}
try {
    await mongoose.connect(env.MONGODB_URI);
    if (await Employee.findOne({ email })) {
        throw new Error("An account already exists with that email. No account was modified.");
    }
    await Employee.create({ name, email, password: await hashPassword(password), role: "admin", active: true });
    console.log("Admin account created.");
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
