import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcryptjs";
import prisma from "./db/prismaClient";
import passport from "passport";
import type { User } from "./generated/prisma/client";

function initialize(passport: passport.PassportStatic) {
  async function authenticateUser(
    username: string,
    password: string,
    done: (err: any, user?: any, info?: any) => void,
  ) {
    try {
      const user: User | null = await prisma.user.findFirst({
        where: { username },
      });

      if (!user) {
        return done(null, false, {
          message: "No user with that username",
        });
      }

      const passwordsMatch = await bcrypt.compare(password, user.password);

      if (passwordsMatch) {
        return done(null, user);
      } else {
        return done(null, false, { message: "Password incorrect" });
      }
    } catch (err) {
      return done(err);
    }
  }

  passport.use(
    "local",
    new LocalStrategy(
      { usernameField: "username", passwordField: "password" },
      authenticateUser,
    ),
  );

  passport.use(
    "local-signup",
    new LocalStrategy(
      {
        usernameField: "username",
        passwordField: "password",
        passReqToCallback: true,
      },
      async (req, username, password, done) => {
        try {
          if (req.body.password !== req.body.confirmPassword) {
            return done(null, false, { message: "Passwords do not match." });
          }

          const existingUser = await prisma.user.findFirst({
            where: { username },
          });
          if (existingUser) {
            return done(null, false, { message: "Username already taken" });
          }

          const hashedPassword = await bcrypt.hash(password, 10);

          const newUser = await prisma.user.create({
            data: {
              username,
              password: hashedPassword,
              firstname: req.body.firstname,
              lastname: req.body.lastname,
            },
          });

          return done(null, newUser);
        } catch (err) {
          return done(err);
        }
      },
    ),
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await prisma.user.findUnique({ where: { id } });
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  });
}

export default initialize;
