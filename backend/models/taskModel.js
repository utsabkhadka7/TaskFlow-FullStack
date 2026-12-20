
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

const getTasksCollection = () => {
    return getDB().collection("tasks");
};

// Create a new task
const createTask = async (taskData) => {
    const task = {
        ...taskData,
        userId: new ObjectId(taskData.userId)
    };
    const result = await getTasksCollection().insertOne(task);

    return {
        _id: result.insertedId,
        ...task
    };
};

// Get all tasks
const getAllTasks = async (userId) => {
    return await getTasksCollection()
        .find({ userId: new ObjectId(userId) })
        .sort({ createdAt: -1 })
        .toArray();
};

// Get a task by ID
const getTaskById = async (id, userId) => {
    return await getTasksCollection().findOne({
        _id: new ObjectId(id),
        userId: new ObjectId(userId)
    });
};

// Update a task
const updateTask = async (id, updateData, userId) => {
    const result = await getTasksCollection().findOneAndUpdate(
        {
            _id: new ObjectId(id),
            userId: new ObjectId(userId)
        },
        {
            $set: {
                ...updateData,
                updatedAt: new Date()
            }
        },
        { returnDocument: "after" }
    );

    return result;
};

// Delete a task
const deleteTask = async (id, userId) => {
    return await getTasksCollection().deleteOne({
        _id: new ObjectId(id),
        userId: new ObjectId(userId)
    });
};

module.exports = {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask
};
