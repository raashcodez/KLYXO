import express from "express"
import { registerUser, loginUser } from "../controllers/authController.js"
import { protect } from "../middleware/authMiddleware.js"

const router = express.Router()

// User registration
router.post("/register", registerUser)

// User login
router.post("/login", loginUser)

// Protected user profile
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication successful",
    userId: req.user.userId,
  })
})

export default router