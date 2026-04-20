import express from "express";
import dotenv from "dotenv-safe";
import cors from 'cors';
import forumRoutes from "./ports/rest/routes/forums";
import userRoutes from "./ports/rest/routes/user";
import adminRoutes from './ports/rest/routes/admin';
const app = express();
app.use(express.urlencoded({extended: false}));
app.use(cors())
app.use(express.json());

dotenv.config(); //allows environment variables to be accessed.

// Mock database connection
console.log('Mock database connected successfully');

// Health check
app.use("/healthcheck", (req, res, next) => {
  res.status(200).json({ message: "Successful" });
});

app.use("/user", userRoutes);
app.use("/forums", forumRoutes);
app.use("/admin", adminRoutes);

const port = 3000;

app.listen(port, () => {
  console.log(`Now listening on port ${port}`);
});
