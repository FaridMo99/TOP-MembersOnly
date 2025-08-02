import { Router } from "express";
import prisma from "../db/prismaClient";

const messageRouter = Router();

messageRouter.get("/", (req, res, next) => {
  if (req.isUnauthenticated()) {
    return res.redirect("/");
  }
  res.render("message");
});

messageRouter.post("/", async (req, res, next) => {
  try {
    await prisma.message.create({
      data: {
        title: req.body.title,
        text: req.body.message,
        userId: req.user.id,
      },
    });
    res.redirect("/");
  } catch (error) {
    next(error);
  }
});

export default messageRouter;
