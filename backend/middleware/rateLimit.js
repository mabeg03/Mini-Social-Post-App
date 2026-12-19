const hits = new Map();

function rateLimit(req, res, next) {
  const key = (req.ip || "local") + ":" + req.path;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxHits = 30;
  const current = hits.get(key);

  if (!current || now - current.start > windowMs) {
    hits.set(key, { count: 1, start: now });
    return next();
  }

  current.count += 1;
  if (current.count > maxHits) {
    return res.status(429).json({ message: "Too many attempts, try again later" });
  }

  next();
}

module.exports = { rateLimit };
