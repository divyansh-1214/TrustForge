import express from "express";
import bcrypt from "bcrypt";
import prisma from "../../config/prisma.js";
import { isNonEmptyString, sendDatabaseError } from "../api.helpers.js";

const authRouter = express.Router();

const publicUserSelect = {
  id: true,
  email: true,
  name: true,
  created_at: true,
  updated_at: true,
} as const;

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    return res.status(400).json({
      success: false,
      error: "email and password are required",
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, error: "email is invalid" });
  }

  try {
    const user = await prisma.users.findUnique({
      where: { email: email.trim().toLowerCase() },
      select: {
        ...publicUserSelect,
        password_hash: true,
      },
    });

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({
        success: false,
        error: "invalid email or password",
      });
    }

    const { password_hash: _passwordHash, ...publicUser } = user;
    return res.json({ success: true, user: publicUser });
  } catch (error) {
    return sendDatabaseError(res, error, "failed to authenticate user");
  }
});

export default authRouter;
