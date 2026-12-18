import prisma from "../config/prisma.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { z } from "zod"

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
})

export const registerUser = async (req, res) => {
  try {
    const validation = registerSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration details",
        errors: validation.error.issues,
      })
    }

    const { name, email, password } = validation.data

    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    })

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    )

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user,
      token,
    })
  } catch (error) {
    console.error("Registration error:", error)

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    })
  }
}

export const loginUser = async (req, res) => {
  try {
    const validation = z.object({
      email: z.string().email(),
      password: z.string().min(1),
    }).safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid login details",
      })
    }

    const { email, password } = validation.data

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      })
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    )

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      })
    }

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    )

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    }

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: safeUser,
      token,
    })
  } catch (error) {
    console.error("Login error:", error)

    return res.status(500).json({
      success: false,
      message: "Login failed",
    })
  }
}