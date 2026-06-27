import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import { clerkMiddleware } from "@clerk/express";

import { prisma } from "./db";
import adminRouter from "./routes/admin";
import authRouter from "./routes/auth";
import availabilityRouter from "./routes/availability";
import bookingsRouter from "./routes/bookings";
import servicesRouter from "./routes/services";
import webhooksRouter from "./routes/webhooks";
import { errorHandler } from "./middleware/errorHandler";
import { requestContext } from "./middleware/requestContext";
import { rateLimit } from "./middleware/rateLimit";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3001);
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

app.use(helmet());
app.use(requestContext);
app.use((req, res, next) => {
  const startedAt = Date.now();

  res.on("finish", () => {
    console.info(
      JSON.stringify({
        level: "info",
        message: "request_completed",
        requestId: res.getHeader("x-request-id"),
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs: Date.now() - startedAt,
      })
    );
  });

  next();
});
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use(
  "/api/v1/webhooks",
  express.raw({ type: "application/json" }),
  webhooksRouter
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/api/v1/services", servicesRouter);
app.use(
  "/api/v1/auth",
  rateLimit({ keyPrefix: "auth", limit: 60, windowMs: 60_000 }),
  clerkMiddleware({
    secretKey: process.env.CLERK_SECRET_KEY,
    publishableKey:
      process.env.CLERK_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  }),
  authRouter
);
app.use(
  "/api/v1/bookings",
  rateLimit({ keyPrefix: "bookings", limit: 30, windowMs: 60_000 }),
  clerkMiddleware({
    secretKey: process.env.CLERK_SECRET_KEY,
    publishableKey:
      process.env.CLERK_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  }),
  bookingsRouter
);
app.use(
  "/api/v1/availability",
  rateLimit({ keyPrefix: "availability", limit: 60, windowMs: 60_000 }),
  availabilityRouter
);
app.use(
  "/api/v1/admin",
  rateLimit({ keyPrefix: "admin", limit: 60, windowMs: 60_000 }),
  clerkMiddleware({
    secretKey: process.env.CLERK_SECRET_KEY,
    publishableKey:
      process.env.CLERK_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  }),
  adminRouter
);

app.use("*", (_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: "Route not found",
    },
  });
});

app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Frontend allowed: ${FRONTEND_URL}`);
});

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use. Stop the other process or run backend with a different PORT, for example: PORT=3002 pnpm dev:backend`
    );
    process.exit(1);
  }

  throw error;
});

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
