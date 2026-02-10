import express from "express";
import { healthRouter } from "./routes/health";
import { authRouter } from "./routes/auth";
import { aaaRouter } from "./routes/aaa";
import { adminRouter } from "./routes/admin";

export const app = express();
app.use(express.json());
app.use(healthRouter);
app.use(authRouter);
app.use(aaaRouter);
app.use(adminRouter);
