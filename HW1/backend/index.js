// dotenv mora da bide prv
require("dotenv").config();

const express = require("express");
const { expressjwt } = require("express-jwt");

const { connectToDB } = require("./pkg/db");
const { handleChatRequest } = require("./handlers/aiController");
const { signup, login } = require("./handlers/authHandler");
const { getUsers } = require("./handlers/userController");

const app = express();

app.use(express.json());

// JWT Middleware
app.use(
    expressjwt({
        secret: process.env.JWT_SECRET,
        algorithms: ["HS256"],
    }).unless({
        path: [
            "/",
            "/api/auth/signup",
            "/api/auth/login",
            "/api/chat"
        ]
    })
);

// Routes
app.get("/", (req, res) => {
    return res.send("AI backend-ot raboti!");
});

app.post("/api/auth/signup", signup);
app.post("/api/auth/login", login);

app.get("/api/users", getUsers);
app.post("/api/chat", handleChatRequest);

// Error Handling Middleware
app.use((err, req, res, next) => {
    if (err.name === "UnauthorizedError") {
        return res.status(401).json({
            error: "Nevaliden ili izostaven JWT token!"
        });
    }

    console.error(err);

    return res.status(err.status || 500).json({
        error: "Request failed!"
    });
});

const PORT = process.env.PORT || 10000;

// MongoDB + Server
const connect = async () => {
    try {
        await connectToDB();

        app.listen(PORT, () => {
            console.log(`Server is running at http://localhost:${PORT}`);
        });

    } catch (err) {
        console.error("Failed to connect to MongoDB", err);
        process.exit(1);
    }
};

connect();