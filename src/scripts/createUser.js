import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/userModel.js";

dotenv.config();

mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {

    const user = await User.create({
      name: "Company User",
      email: "user@jswgroup.com",
      password: "123456",
      role: "user",
      company: "6845a6a0ebbe86dd3c3abd15",
    });

    console.log("User created:", user);
    mongoose.disconnect();
  })
  .catch((err) => console.error("Error creating user:", err));
