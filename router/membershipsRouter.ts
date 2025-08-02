import { Router } from "express";
import prisma from "../db/prismaClient";

const membershipRouter = Router();

membershipRouter.get("/", (req, res, next) => {
  if (req.isUnauthenticated() || req.user.membership === "PRO") {
    return res.redirect("/");
  }
  res.render("membership");
});

membershipRouter.post("/", async (req, res, next) => {
  try {
    const secretKeyRecord = await prisma.secretKey.findFirst({
      select: { id: true },
    });
    if (!secretKeyRecord) {
      return res.status(400).send("No secret key configured");
    }

    if (req.body.key === secretKeyRecord.id) {
      if (!req.user) {
        return res.status(401).send("Unauthorized");
      }

      const user = await prisma.user.update({
        where: { id: req.user.id },
        data: { membership: "PRO" },
      });

      return res.redirect("/");
    } else {
      return res.status(400).send("Invalid secret key");
    }
  } catch (error) {
    next(error);
  }
});

export default membershipRouter;
