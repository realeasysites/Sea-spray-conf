const express = require('express');
const { publicStatus } = require('../lib/status');

const router = express.Router();
router.get('/', (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(publicStatus());
});
module.exports = router;
