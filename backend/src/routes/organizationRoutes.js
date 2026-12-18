import express from "express"
import {
  createOrganization,
  getMyOrganizations,
  getOrganizationById
} from "../controllers/organizationController.js"
import { protect } from "../middleware/authMiddleware.js"

const router = express.Router()

// Create organization (protected route)
router.post("/", protect, createOrganization)
router.get("/", protect, getMyOrganizations)
router.get("/:id", protect, getOrganizationById)

export default router