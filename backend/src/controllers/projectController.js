import prisma from "../config/prisma.js"

// Create a new project
export const createProject = async (req, res) => {
  try {
    const { name, description, organizationId } = req.body

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Project name must contain at least 2 characters",
      })
    }

    if (!organizationId) {
      return res.status(400).json({
        success: false,
        message: "Organization ID is required",
      })
    }

    // Check whether the logged-in user belongs to this organization
    const membership = await prisma.membership.findFirst({
      where: {
        userId: req.user.userId,
        organizationId,
      },
    })

    if (!membership || membership.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Only organization owners can create projects",
      })
    }

    const project = await prisma.project.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        organizationId,
      },
    })

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    })
  } catch (error) {
    console.error("Project creation error:", error)

    return res.status(500).json({
      success: false,
      message: "Project creation failed",
    })
  }
}
// Get all projects of an organization
export const getProjects = async (req, res) => {
  try {
    const { organizationId } = req.query

    if (!organizationId) {
      return res.status(400).json({
        success: false,
        message: "Organization ID is required",
      })
    }

    // Check organization membership
    const membership = await prisma.membership.findFirst({
      where: {
        userId: req.user.userId,
        organizationId,
      },
    })

    if (!membership) {
      return res.status(403).json({
        success: false,
        message: "Access denied to this organization",
      })
    }

    const projects = await prisma.project.findMany({
      where: {
        organizationId,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    })
  } catch (error) {
    console.error("Get projects error:", error)

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    })
  }
}
// Update an existing project
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params
    const { name, description, status } = req.body

    const project = await prisma.project.findUnique({
      where: { id },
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

    if (!membership || membership.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Only organization owners can update projects",
      })
    }

    if (name !== undefined &&
        (typeof name !== "string" || name.trim().length < 2)) {
      return res.status(400).json({
        success: false,
        message: "Project name must contain at least 2 characters",
      })
    }

    if (status !== undefined &&
        !["ACTIVE", "COMPLETED", "ARCHIVED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project status",
      })
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(description !== undefined && {
          description: description?.trim() || null,
        }),
        ...(status !== undefined && { status }),
      },
    })

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project: updatedProject,
    })
  } catch (error) {
    console.error("Update project error:", error)

    return res.status(500).json({
      success: false,
      message: "Project update failed",
    })
  }
}
// Delete an existing project
export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params

    const project = await prisma.project.findUnique({
      where: { id },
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

    if (!membership || membership.role !== "OWNER") {
      return res.status(403).json({
        success: false,
        message: "Only organization owners can delete projects",
      })
    }

    await prisma.project.delete({
      where: { id },
    })

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    })
  } catch (error) {
    console.error("Delete project error:", error)

    return res.status(500).json({
      success: false,
      message: "Project deletion failed",
    })
  }
}