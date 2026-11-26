const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  const token = req.cookies.loginToken;
  if (!token) {
    return res.status(401).json({ message: "Something went wrong" });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Something went wrong" });
  }
}

module.exports = requireAuth;
