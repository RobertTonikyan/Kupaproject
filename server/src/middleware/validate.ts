import { NextFunction, Request, Response } from "express";
import { z } from "zod";

type Schemas = {
  body?: z.ZodType;
  params?: z.ZodType;
  query?: z.ZodType;
};

export function validate(schemas: Schemas) {
  return (req: Request, res: Response, next: NextFunction) => {
    const parts = ["body", "params", "query"] as const;

    for (const part of parts) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part]);
      if (!result.success) {
        const issue = result.error.issues[0];
        const field = issue?.path.join(".");
        const message = field ? `${field}: ${issue.message}` : issue?.message;
        return res.status(400).json({ error: message ?? "Invalid input" });
      }

      if (part === "body") {
        req.body = result.data;
      } else {
        res.locals[part] = result.data;
      }
    }

    next();
  };
}
