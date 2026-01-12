import connectDB from "./config/db.js";
import { app } from "./app.js";
import "./cron/alertCron.js";

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.on("error", (err) => {
      console.error("Server startup error:", err);
      process.exit(1);
    });

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
  });
