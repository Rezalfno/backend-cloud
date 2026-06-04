const pool = require('../config/db');

exports.insertAlarm = async (req, res) => {

  try {

    const {
      alarm_code,
      alarm_message,
      status
    } = req.body;

    await pool.query(
      `
      INSERT INTO alarm_history
      (
        alarm_code,
        alarm_message,
        status
      )
      VALUES
      (
        $1,$2,$3
      )
      `,
      [
        alarm_code,
        alarm_message,
        status
      ]
    );

    res.json({
      status: 'OK'
    });

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

};

exports.getAlarmHistory = async (req, res) => {

  try {

    const result = await pool.query(`
      SELECT *
      FROM alarm_history
      ORDER BY timestamp DESC
    `);

    res.json(result.rows);

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

};