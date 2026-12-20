const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

const getUsersCollection = () => getDB().collection("users");

const createUser = async (userData) => {
    const result = await getUsersCollection().insertOne(userData);

    return {
        _id: result.insertedId,
        ...userData
    };
};

const findUserByEmail = async (email) => {
    return await getUsersCollection().findOne({ email });
};

const findUserById = async (id) => {
    return await getUsersCollection().findOne({
        _id: new ObjectId(id)
    });
};

const countUsers = async () => {
    return await getUsersCollection().countDocuments({});
};

module.exports = {
    createUser,
    findUserByEmail,
    findUserById,
    countUsers
};
