import jwt from "jsonwebtoken";
import logger from "../utils/logger.js";

export const auth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    logger.warn("Unauthorized access attempt: No token provided");
    return res.status(401).json({ message: "No token provided" });
  }

  const token = header.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id: ... }
    logger.debug(`Token verified for user: ${decoded.id}`);
    next();
  } catch (err) {
    logger.warn(`Invalid token attempt: ${err.message}`);
    return res.status(401).json({ message: "Invalid token" });
  }
};
