const express = require('express');
const router = express.Router();
const controller = require('../controllers/data.controller');

// ==========================
// DATABASE + OEE
// ==========================
router.post('/insert', controller.insertData);
router.get('/latest', controller.getLatestData);

// HISTORY OEE
router.get('/history', controller.getHistoryOEE);

// ==========================
// REALTIME MONITORING
// ==========================
router.post('/monitor', controller.monitorData);
router.get('/monitor', controller.getMonitorData);


router.get('/dashboard', controller.getDashboard);

router.get( '/datalogger', controller.getProductionLogs);

module.exports = router;