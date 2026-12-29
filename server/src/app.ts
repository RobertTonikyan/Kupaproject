import { randomUUID } from "node:crypto";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { config } from "./config";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import authRoutes from "./routes/auth.routes";
import expenseRoutes from "./routes/expense.routes";
import healthRoutes from "./routes/health.routes";
import householdRoutes from "./routes/household.routes";
import householdExpenseRoutes from "./routes/householdExpense.routes";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  app.use(
    pinoHttp({
      level: config.nodeEnv === "test" ? "silent" : "info",
      genReqId: (req, res) => {
        const existing = req.headers["x-request-id"];
        const id = typeof existing === "string" ? existing : randomUUID();
        res.setHeader("X-Request-ID", id);
        return id;
      },
      serializers: {
        req: (req) => ({ id: req.id, method: req.method, url: req.url }),
        res: (res) => ({ statusCode: res.statusCode }),
      },
    })
  );

  app.use("/api/health", healthRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/households/:id/expenses", householdExpenseRoutes);
  app.use("/api/households", householdRoutes);
  app.use("/api/expenses", expenseRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
