'use strict';

// GET /healthz (rewritten from vercel.json): simple uptime check.
module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).send('ok');
};
