import { unauthorized } from "../errors/httpErrors.js";
import { verifyToken } from "../tokens/jwt.js";

export const requireAuth = (req, res, next) => {
    try {
        const auth = req.headers.authorization;
        if (!auth || !auth.startsWith("Bearer ")) {
            return next(unauthorized());
        }

        const token = auth.split(" ")[1];
        const payload = verifyToken({ token, type: "access" });
        req.user = payload;
        return next();
    } catch (err) {
        return next(unauthorized());
    }
};

export const requireRole = (role) => (req, res, next) => {
    if (!req.user || req.user.role !== role) return next(unauthorized("Forbidden"));
    return next();
};

export default requireAuth;