import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import jwt from "jsonwebtoken"
import { createServer } from "http"
import { Server } from "socket.io"

import prisma from "./config/prisma.js"
import { setSocketIO } from "./socket/socketManager.js"

import authRoutes from "./routes/authRoutes.js"
import organizationRoutes from "./routes/organizationRoutes.js"
import projectRoutes from "./routes/projectRoutes.js"
import taskRoutes from "./routes/taskRoutes.js"

dotenv.config()

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not configured")
}

const app = express()
const httpServer = createServer(app)

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
}))

app.use(express.json())

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
  },
})

setSocketIO(io)

// Authenticate Socket.IO connections
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token

    if (!token) {
      return next(new Error("Authentication token required"))
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    if (!decoded.userId) {
      return next(new Error("Invalid authentication token"))
    }

    socket.user = decoded
    next()
  } catch (error) {
    next(new Error("Invalid or expired authentication token"))
  }
})

// API routes
app.use("/api/auth", authRoutes)
app.use("/api/organizations", organizationRoutes)
app.use("/api/projects", projectRoutes)
app.use("/api/tasks", taskRoutes)

app.get("/", (req, res) => {
  res.send("Quillance Project Backend is Running!")
})

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Quillance API is working successfully",
  })
})

// Socket.IO connection
io.on("connection", (socket) => {
  console.log("Authenticated user connected:", socket.user.userId)

  // Join a project only after checking organization membership
  socket.on("join-project", async (projectId) => {
    try {
      if (typeof projectId !== "string" || !projectId.trim()) {
        return
      }

      const project = await prisma.project.findUnique({
        where: { id: projectId },
        select: { organizationId: true },
      })

      if (!project) {
        console.log("Socket join rejected: project not found")
        return
      }

      const membership = await prisma.membership.findFirst({
        where: {
          userId: socket.user.userId,
          organizationId: project.organizationId,
        },
      })

      if (!membership) {
        console.log("Socket join rejected: unauthorized user")
        return
      }

      socket.join(`project-${projectId}`)

      console.log(
        `User ${socket.user.userId} joined project ${projectId}`
      )
    } catch (error) {
      console.error("Project room authorization error:", error.message)
    }
  })

  socket.on("leave-project", (projectId) => {
    if (typeof projectId !== "string" || !projectId.trim()) {
      return
    }

    socket.leave(`project-${projectId}`)
  })

  socket.on("disconnect", () => {
    console.log("Authenticated user disconnected:", socket.user.userId)
  })
})

const PORT = process.env.PORT || 5000

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  console.log("Secure Quillance Socket.IO server is ready!")
})