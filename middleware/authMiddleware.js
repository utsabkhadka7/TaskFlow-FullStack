const jwt = require("jsonwebtoken");
const { ObjectId } = require("mongodb");

const COOKIE_NAME = "taskflow_token";

const parseCookies = (req) => {
    const cookies = {};

    (req.headers.cookie || "").split(";").forEach((entry) => {
        const separator = entry.indexOf("=");

        if (separator > -1) {
            const name = entry.slice(0, separator).trim();
            const value = entry.slice(separator + 1).trim();
            cookies[name] = decodeURIComponent(value);
        }
    });

    return cookies;
};

const authenticateRequest = (req) => {
    const authorization = req.headers.authorization || "";
    const bearerToken = authorization.startsWith("Bearer ")
        ? authorization.slice(7)
        : "";
    const cookieToken = parseCookies(req)[COOKIE_NAME];
    const token = bearerToken || cookieToken;

    if (!token) {
        throw Object.assign(new Error("Authentication required"), {
            statusCode: 401
        });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        if (!ObjectId.isValid(payload.userId)) {
            throw new Error("Invalid user ID");
        }

        return {
            token,
            userId: payload.userId
        };
    } catch (error) {
        throw Object.assign(new Error("Invalid or expired authentication token"), {
            statusCode: 401
        });
    }
};

module.exports = {
    COOKIE_NAME,
    authenticateRequest
};
