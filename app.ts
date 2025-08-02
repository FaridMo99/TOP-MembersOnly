import path from "path";
import url from "url";
import express from "express";
import dotenv from "dotenv";
import "colors";
import initialize from "./passport-config";
import indexRouter from "./router/indexRouter";
import loginRouter from "./router/loginRouter";
import logoutRouter from "./router/logoutRouter";
import membershipRouter from "./router/membershipsRouter";
import messageRouter from "./router/messageRouter";
import signupRouter from "./router/signupRouter";
import passport from "passport";
import session from "express-session";
import prisma from "./db/prismaClient";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import "express-session";

dotenv.config();

declare module "express-session" {
  interface SessionData {
    messages?: string[];
  }
}

const PORT = process.env.PORT || 3030;
const __filename = url.fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
initialize(passport);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET_KEY!,
    store: new PrismaSessionStore(prisma, {
      dbRecordIdIsSessionId: false,
      dbRecordIdFunction: (sid) => sid,
    }),
    resave: false,
    saveUninitialized: false,
    rolling: true,
  }),
);
app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
  res.locals.errors = req.session.messages || [];
  res.locals.user = req.user || null;
  req.session.messages = [];
  next();
});

app.use("/", indexRouter);
app.use("/login", loginRouter);
app.use("/logout", logoutRouter);
app.use("/membership", membershipRouter);
app.use("/message", messageRouter);
app.use("/signup", signupRouter);

app.listen(PORT, () => {
  console.log(`Server running on Port: ${PORT}`.green);
});
