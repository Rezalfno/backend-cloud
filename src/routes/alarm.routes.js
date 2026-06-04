const router = require('express').Router();

const {

  insertAlarm,
  getAlarmHistory

} = require('../controllers/alarm.controller');

router.post(
  '/insert',
  insertAlarm
);

router.get(
  '/history',
  getAlarmHistory
);

module.exports = router;