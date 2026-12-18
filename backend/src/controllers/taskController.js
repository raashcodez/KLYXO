import prisma from "../config/prisma.js"
import { emitToProject } from "../socket/socketManager.js"

// Create a new task
export const createTask = async (req, res) => {
  try {
    const { title, description, priority, projectId } = req.body

    if (!title || typeof title !== "string" || title.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Task title must contain at least 2 characters",
      })
    }

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: "Project ID is required",
      })
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
    })

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      })
    }

    const membership = await prisma.membership.findFirst({
      where: {
        userId: req.user.userId,
        organizationId: project.organizationId,
      },
    })

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Access denied to this organization",
      })
    }

    const allowedPriorities = ["LOW", "MEDIUM", "HIGH"]

    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task priority",
      })
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        priority: priority || "MEDIUM",
        projectId,
      },
    })

    emitToProject(projectId, "task-created", task)

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    })
  } catch (error) {
    console.error("Create task error:", error)

    return res.status(500).json({
      success: false,
      message: "Task creation failed",
    })
  }
}

// Get all tasks of a project
export const getTasks = async (req, res) => {
  try {
    const { projectId } = req.query

    if (!projectId) {
      return res.status(400).json({
        success: false,
        message: "Project ID is required",
      })
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
    })

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      })
    }

    const membership = await prisma.membership.findFirst({
      where: {
        userId: req.user.userId,
        organizationId: project.organizationId,
      },
    })

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Access denied to this organization",
      })
    }

    const tasks = await prisma.task.findMany({
      where: { projectId },
      orderBy: { createdAt: "desc" },
    })

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    })
  } catch (error) {
    console.error("Get tasks error:", error)

    return res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
    })
  }
}

// Update an existing task
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params
    const { title, description, status, priority } = req.body

    const task = await prisma.task.findUnique({
      where: { id },
      include: { project: true },
    })

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      })
    }

    const membership = await prisma.membership.findFirst({
      where: {
        userId: req.user.userId,
        organizationId: task.project.organizationId,
      },
    })

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      })
    }

    const allowedStatuses = ["TODO", "IN_PROGRESS", "DONE"]
    const allowedPriorities = ["LOW", "MEDIUM", "HIGH"]

    if (title !== undefined &&
      (typeof title !== "string" || title.trim().length < 2)) {
      return res.status(400).json({
        success: false,
        message: "Task title must contain at least 2 characters",
      })
    }

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status",
      })
    }

    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task priority",
      })
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description }),
        ...(status && { status }),
        ...(priority && { priority }),
      },
    })

    emitToProject(task.projectId, "task-updated", updatedTask)

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: updatedTask,
    })
  } catch (error) {
    console.error("Update task error:", error)

    return res.status(500).json({
      success: false,
      message: "Task update failed",
    })
  }
}

// Delete an existing task
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params

    const task = await prisma.task.findUnique({
      where: { id },
      include: { project: true },
    })

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      })
    }

    const membership = await prisma.membership.findFirst({
      where: {
        userId: req.user.userId,
        organizationId: task.project.organizationId,
      },
    })

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      })
    }

    await prisma.task.delete({
      where: { id },
    })

    emitToProject(task.projectId, "task-deleted", id)

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    })
  } catch (error) {
    console.error("Delete task error:", error)

    return res.status(500).json({
      success: false,
      message: "Task deletion failed",
    })
  }
}

// Move task between Kanban columns
export const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    const allowedStatuses = ["TODO", "IN_PROGRESS", "DONE"]

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status",
      })
    }

    const task = await prisma.task.findUnique({
      where: { id },
      include: { project: true },
    })

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      })
    }

    const membership = await prisma.membership.findFirst({
      where: {
        userId: req.user.userId,
        organizationId: task.project.organizationId,
      },
    })

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      })
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: { status },
    })

    emitToProject(task.projectId, "task-status-updated", updatedTask)

    console.log("Task status saved:", updatedTask.status)

    return res.status(200).json({
      success: true,
      message: "Task moved successfully",
      task: updatedTask,
    })
  } catch (error) {
    console.error("Update task status error:", error)

    return res.status(500).json({
      success: false,
      message: "Task status update failed",
    })
  }
}