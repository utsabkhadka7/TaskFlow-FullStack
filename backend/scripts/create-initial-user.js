require("dotenv").config();

const bcrypt = require("bcryptjs");
const { input, password } = require("@inquirer/prompts");
const { connectDB } = require("../config/db");
const {
    countUsers,
    findUserByEmail,
    createUser
} = require("../models/userModel");

const normalizeEmail = (email) => email.trim().toLowerCase();

const createInitialUser = async () => {
    await connectDB();

    if (await countUsers() > 0) {
        throw new Error(
            "An account already exists. Initial user creation is one-time only."
        );
    }

    const name = (await input({
        message: "Initial user name:",
        validate: (value) => value.trim().length > 0 || "Name is required."
    })).trim();

    const email = normalizeEmail(await input({
        message: "Initial user email:",
        validate: (value) => (
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
                ? true
                : "Enter a valid email address."
        )
    }));

    const plainPassword = await password({
        message: "Initial user password:",
        mask: "*",
        validate: (value) => (
            value.length >= 8
                ? true
                : "Password must be at least 8 characters."
        )
    });

    if (await findUserByEmail(email)) {
        throw new Error("An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(plainPassword, 12);

    await createUser({
        name,
        email,
        passwordHash,
        createdAt: new Date()
    });

    console.log(`Initial account created for ${email}.`);
};

createInitialUser()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(`Initial account creation failed: ${error.message}`);
        process.exit(1);
    });
