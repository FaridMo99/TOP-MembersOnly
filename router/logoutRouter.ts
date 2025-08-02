import { Router } from "express";

const logoutRouter = Router();

logoutRouter.get("/", (req, res, next) => {
  if (req.isUnauthenticated()) {
    res.redirect("/");
  }
  res.render("logout");
});

logoutRouter.post("/", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect("/login");
  });
});

export default logoutRouter;
