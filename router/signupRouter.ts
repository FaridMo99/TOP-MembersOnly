import { Router, Request, Response, NextFunction } from "express";
import passport from "passport";
import { body, validationResult } from "express-validator";

const signupRouter = Router();

signupRouter.get("/", (req: Request, res: Response) => {
  if (req.isAuthenticated()) {
    return res.redirect("/");
  }

  res.render("signup", {
    errors: res.locals.errors,
    oldInput: req.session.oldInput || {},
  });

  req.session.oldInput = {};
});

signupRouter.post(
  "/",
  [
    body("username").notEmpty().withMessage("Username is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match");
      }
      return true;
    }),
    body("firstname").notEmpty().withMessage("First name is required"),
    body("lastname").notEmpty().withMessage("Last name is required"),
  ],
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.session.messages = errors.array().map((err) => err.msg);
      req.session.oldInput = req.body;
      return res.redirect("/signup");
    }
    next();
  },
  passport.authenticate("local-signup", {
    successRedirect: "/message",
    failureRedirect: "/signup",
    failureMessage: true,
  })
);

export default signupRouter;
