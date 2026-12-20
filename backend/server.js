
require("dotenv").config();

const http = require("http");
const { ObjectId } = require("mongodb");
const { connectDB } = require("./config/db");
const { authenticateRequest, COOKIE_NAME } = require("./middleware/authMiddleware");

const {
    addTask,
    fetchTasks,
    fetchTask,
    editTask,
    removeTask
} = require("./routes/taskRoutes");
const {
    login,
    getCurrentUser
} = require("./routes/authRoutes");

// Send JSON responses
const sendResponse = (res, statusCode, data, cookie) => {
    const headers = {
        "Content-Type": "application/json"
    };

    if (cookie) {
        headers["Set-Cookie"] = cookie;
    }

    res.writeHead(statusCode, headers);

    res.end(JSON.stringify(data));
};

const createAuthCookie = (token) => {
    const secure = process.env.NODE_ENV === "production"
        ? "; Secure"
        : "";

    return `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Strict; Max-Age=604800${secure}`;
};

const clearAuthCookie = () => {
    const secure = process.env.NODE_ENV === "production"
        ? "; Secure"
        : "";

    return `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secure}`;
};

// Read JSON request data
const getRequestBody = (req) => {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch (error) {
                reject(Object.assign(new Error("Invalid JSON data"), {
                    statusCode: 400
                }));
            }
        });
    });
};

// Handle API requests
const server = http.createServer(async (req, res) => {
    try {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const path = url.pathname;
        const method = req.method;

        // POST: Login
        if (method === "POST" && path === "/api/auth/login") {
            const data = await getRequestBody(req);
            const result = await login(data);

            return sendResponse(res, 200, {
                message: "Login successful",
                ...result
            }, createAuthCookie(result.token));
        }

        // GET: Restore the current session
        if (method === "GET" && path === "/api/auth/me") {
            const auth = authenticateRequest(req);
            const user = await getCurrentUser(auth.userId);

            return sendResponse(res, 200, {
                token: auth.token,
                user
            });
        }

        // POST: Logout
        if (method === "POST" && path === "/api/auth/logout") {
            return sendResponse(res, 200, {
                message: "Logout successful"
            }, clearAuthCookie());
        }

        const auth = authenticateRequest(req);

        // POST: Create a task
        if (method === "POST" && path === "/api/tasks") {
            const data = await getRequestBody(req);
            const task = await addTask(data, auth.userId);

            return sendResponse(res, 201, {
                message: "Task created successfully",
                task
            });
        }

        // GET: Retrieve all tasks
        if (method === "GET" && path === "/api/tasks") {
            const tasks = await fetchTasks(auth.userId);

            return sendResponse(res, 200, tasks);
        }

        // GET, PATCH and DELETE: Work with one task
        const match = path.match(/^\/api\/tasks\/([a-fA-F0-9]{24})$/);

        if (match) {
            const id = match[1];

            if (!ObjectId.isValid(id)) {
                return sendResponse(res, 400, {
                    message: "Invalid task ID"
                });
            }

            // GET: Retrieve one task
            if (method === "GET") {
                const task = await fetchTask(id, auth.userId);

                if (!task) {
                    return sendResponse(res, 404, {
                        message: "Task not found"
                    });
                }

                return sendResponse(res, 200, task);
            }

            // PATCH: Update a task
            if (method === "PATCH") {
                const data = await getRequestBody(req);
                const task = await editTask(id, data, auth.userId);

                if (!task) {
                    return sendResponse(res, 404, {
                        message: "Task not found"
                    });
                }

                return sendResponse(res, 200, {
                    message: "Task updated successfully",
                    task
                });
            }

            // DELETE: Remove a task
            if (method === "DELETE") {
                const result = await removeTask(id, auth.userId);

                if (result.deletedCount === 0) {
                    return sendResponse(res, 404, {
                        message: "Task not found"
                    });
                }

                return sendResponse(res, 200, {
                    message: "Task deleted successfully"
                });
            }
        }

        // Route not found
        sendResponse(res, 404, {
            message: "API endpoint not found"
        });

    } catch (error) {
    console.error(error.message);

    const statusCode = error.statusCode || 500;

    sendResponse(res, statusCode, {
        message: error.message || "Internal server error"
    });
}
});

// Start the server
const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is required");
        }

        await connectDB();

        const PORT = process.env.PORT || 5000;

        server.listen(PORT, () => {
            console.log(`TaskFlow API running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
