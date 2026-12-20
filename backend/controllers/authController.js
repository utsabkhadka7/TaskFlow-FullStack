const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
    findUserByEmail,
    findUserById
} = require("../models/userModel");

const createToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

const normalizeEmail = (email) =>
    typeof email === "string" ? email.trim().toLowerCase() : "";

const toPublicUser = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email
});

const login = async (data) => {
    if (!data || typeof data !== "object") {
        throw Object.assign(new Error("Invalid request data"), {
            statusCode: 400
        });
    }

    const email = normalizeEmail(data.email);
    const password = typeof data.password === "string" ? data.password : "";

    if (!email || !password) {
        throw Object.assign(new Error("Email and password are required"), {
            statusCode: 400
        });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw Object.assign(new Error("A valid email address is required"), {
            statusCode: 400
        });
    }

    const user = await findUserByEmail(email);

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw Object.assign(new Error("Invalid email or password"), {
            statusCode: 401
        });
    }

    return {
        token: createToken(user._id.toString()),
        user: toPublicUser(user)
    };
};

const getCurrentUser = async (userId) => {
    const user = await findUserById(userId);

    if (!user) {
        throw Object.assign(new Error("User not found"), {
            statusCode: 404
        });
    }

    return toPublicUser(user);
};

module.exports = {
    login,
    getCurrentUser
};
