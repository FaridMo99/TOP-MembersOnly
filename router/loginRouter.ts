import { Request, Response, NextFunction, Router } from "express";
import passport from "passport";
import { body, validationResult } from "express-validator";

const loginRouter = Router();

loginRouter.get("/", (req, res) => {
  if (req.isAuthenticated()) {
    return res.redirect("/");
  }
  res.render("login", {
    errors: res.locals.errors,
    oldInput: req.session.oldInput || {},
  });
  req.session.oldInput = {};
});

loginRouter.post(
  "/",
  [
    body("username", "Username is required").trim().notEmpty(),
    body("password", "Password is required").notEmpty(),
  ],
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render("login", {
        errors: errors.array().map((err) => err.msg),
        oldInput: req.body,
      });
    }
    next();
  },
  passport.authenticate("local", {
    successRedirect: "/message",
    failureRedirect: "/login",
    failureMessage: true,
  })
);

export default loginRouter;
