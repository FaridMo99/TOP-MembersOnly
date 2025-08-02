import { Router } from "express";
import prisma from "../db/prismaClient";

const indexRouter = Router();

indexRouter.get("/", async (req, res, next) => {
  try {
    const messages = await prisma.message.findMany({ include: { user: true } });
    res.render("index", { messages });
  } catch (e) {
    next(e);
  }
});

export default indexRouter;
