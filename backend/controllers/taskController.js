
const {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require("../models/taskModel");

// Create a task
const addTask = async (data, userId) => {
    if (!data || typeof data !== "object") {
        throw Object.assign(new Error("Invalid request data"), {
            statusCode: 400
        });
    }

    if (!data.title || !data.title.trim()) {
        throw Object.assign(
            new Error("Task title is required"),
            { statusCode: 400 }
        );
    }

    const task = {
        title: data.title.trim(),
        description:
            typeof data.description === "string" ? data.description.trim() : "",
        dueDate: normalizeDueDate(data.dueDate),
        isCompleted: false,
        createdAt: new Date(),
        userId
    };

    return await createTask(task);
};

// Get all tasks
const fetchTasks = async (userId) => {
    return await getAllTasks(userId);
};

// Get one task
const fetchTask = async (id, userId) => {
    return await getTaskById(id, userId);
};

// Update a task
const editTask = async (id, data, userId) => {
    if (!data || typeof data !== "object") {
        throw Object.assign(new Error("Invalid request data"), {
            statusCode: 400
        });
    }

    if (data.isCompleted !== undefined &&
        typeof data.isCompleted !== "boolean") {
        throw Object.assign(
            new Error("isCompleted must be true or false"),
            { statusCode: 400 }
        );
    }

    if (data.title !== undefined &&
        (typeof data.title !== "string" || !data.title.trim())) {
        throw Object.assign(
            new Error("Task title cannot be empty"),
            { statusCode: 400 }
        );
    }

    if (data.description !== undefined &&
        typeof data.description !== "string") {
        throw Object.assign(
            new Error("Description must be a string"),
            { statusCode: 400 }
        );
    }

    if (data.title !== undefined) {
        data.title = data.title.trim();
    }

    if (data.description !== undefined) {
        data.description = data.description.trim();
    }

    if (data.dueDate !== undefined) {
        data.dueDate = normalizeDueDate(data.dueDate);
    }

    return await updateTask(id, data, userId);
};

// Delete a task
const removeTask = async (id, userId) => {
    return await deleteTask(id, userId);
};

const normalizeDueDate = (dueDate) => {
    if (dueDate === undefined || dueDate === null || dueDate === "") {
        return null;
    }

    if (typeof dueDate !== "string") {
        throw Object.assign(new Error("Due date must be a valid date"), {
            statusCode: 400
        });
    }

    const parsedDate = new Date(dueDate);

    if (Number.isNaN(parsedDate.getTime())) {
        throw Object.assign(new Error("Due date must be a valid date"), {
            statusCode: 400
        });
    }

    return parsedDate;
};

module.exports = {
    addTask,
    fetchTasks,
    fetchTask,
    editTask,
    removeTask
};
