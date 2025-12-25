import express from "express";
import cookieParser from "cookie-parser";

import {
  authRouter,
  companyRouter,
  healthRouter,
} from "./routes";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(healthRouter);
app.use("/auth", authRouter);
app.use("/company", companyRouter);

export default app;
