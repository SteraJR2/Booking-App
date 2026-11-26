const jwt = require("jsonwebtoken");

// takes the cookie and verifies signature, algorithm and expiry, then saves the payload, needed for authentication
function requireAuth(req, res, next) {
  const token = req.cookies.loginToken;
  if (!token) {
    // same generic message for missing and invalid tokens, so the client learns nothing
    return res.status(401).json({ message: "Something went wrong" });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    req.user = payload;
    next();
  } catch (error) {
    // same generic message for missing and invalid tokens, so the client learns nothing
    return res.status(401).json({ message: "Something went wrong" });
  }
}

module.exports = requireAuth;
