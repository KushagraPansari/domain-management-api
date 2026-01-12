import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/user.model.js";

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to DB");

    const existing = await User.findOne({ email: "admin2@domain.com" });
    if (existing) {
      console.log("Admin already exists.");
      return;
    }

    const admin = await User.create({
      name: "Admin User",
      email: "admin2@domain.com",
      password: "123456",
      role: "admin",
    });

    console.log("Admin created:", admin.email);
    mongoose.disconnect();
  } catch (err) {
    console.error("Error creating admin:", err);
    mongoose.disconnect();
  }
};

createAdmin();
