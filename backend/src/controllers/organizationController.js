import prisma from "../config/prisma.js"

// Create a new organization
export const createOrganization = async (req, res) => {
  try {
    const { name } = req.body

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Organization name must contain at least 2 characters",
      })
    }

    const organization = await prisma.organization.create({
      data: {
        name: name.trim(),
        memberships: {
          create: {
            userId: req.user.userId,
            role: "OWNER",
          },
        },
      },
      include: {
        memberships: true,
      },
    })

    return res.status(201).json({
      success: true,
      message: "Organization created successfully",
      organization,
    })
  } catch (error) {
    console.error("Organization creation error:", error)

    return res.status(500).json({
      success: false,
      message: "Organization creation failed",
    })
  }
}
// Get organizations of the logged-in user
export const getMyOrganizations = async (req, res) => {
  try {
    const memberships = await prisma.membership.findMany({
      where: {
        userId: req.user.userId,
      },
      include: {
        organization: true,
      },
    })

    return res.status(200).json({
      success: true,
      organizations: memberships.map((membership) => ({
        id: membership.organization.id,
        name: membership.organization.name,
        role: membership.role,
        createdAt: membership.organization.createdAt,
      })),
    })
  } catch (error) {
    console.error("Get organizations error:", error)

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organizations",
    })
  }
}
// Get details of a specific organization
export const getOrganizationById = async (req, res) => {
  try {
    const { id } = req.params

    const membership = await prisma.membership.findFirst({
      where: {
        organizationId: id,
        userId: req.user.userId,
      },
      include: {
        organization: true,
      },
    })

    if (!membership) {
      return res.status(404).json({
        success: false,
        message: "Organization not found or access denied",
      })
    }

    return res.status(200).json({
      success: true,
      organization: {
        id: membership.organization.id,
        name: membership.organization.name,
        role: membership.role,
        createdAt: membership.organization.createdAt,
      },
    })
  } catch (error) {
    console.error("Get organization error:", error)

    return res.status(500).json({
      success: false,
      message: "Failed to fetch organization details",
    })
  }
}