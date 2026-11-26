const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const express = require("express");
const User = require("./User");
const requireAuth = require("./requireAuth");
const requireRole = require("./requireRole");

const router = express.Router();

router.post("/register", async (req, res) => {
  const username = req.body?.username;
  const password = req.body?.password;
  try {
    if (username && password) {
      const passwordHash = await bcrypt.hash(password, 10);
      await User.create({
        username,
        passwordHash,
      });
      res.status(201).json({ message: "user registered." });
    } else {
      res.status(400).json({ message: "username and password required." });
    }
  } catch (error) {
    //in case of duplicate user
    if (error.code === 11000) {
      res.status(409).json({ message: "Username taken." });
    } else {
      res.status(500).json({ message: "Something went wrong." });
    }
    console.error(error);
  }
});

router.post("/login", async (req, res) => {
  // added ? in case body is an empty object
  const username = req.body?.username;
  const password = req.body?.password;
  try {
    // find user and compare given password with hashed password
    if (username && password) {
      const user = await User.findOne({ username: username }).select(
        "+passwordHash",
      );
      if (!user) {
        res.status(401).json({ message: "invalid username or password." });
        return;
      }
      const isValidLogin = await bcrypt.compare(password, user.passwordHash);
      //if the login is valid create a token and store it with a cookie in the browser.
      if (isValidLogin) {
        const token = jwt.sign(
          { userID: user._id, role: user.role },
          process.env.JWT_SECRET,
          {
            algorithm: "HS256",
            expiresIn: "30m",
          },
        );
        res.cookie("loginToken", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          maxAge: 30 * 60 * 1000,
        });
        res.status(200).json({ message: "Logged in successfully." });
      } else {
        res.status(401).json({ message: "invalid username or password." });
      }
    } else {
      res.status(400).json({ message: "invalid username or password." });
    }
  } catch (error) {
    res.status(500).json({ message: "Something went wrong." });
    console.log(error);
  }
});

router.post("/logout", requireAuth, (_, res) => {
  res.clearCookie("loginToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  return res.status(200).json({ message: "Logged out." });
});

module.exports = router;
