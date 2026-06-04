const pool = require('../config/db');

exports.insertData = async (req, res) => {
  try {

    const {
      loading_time,
      operating_time,
      downtime,
      cycle_time,
      total_product,
      good_product,
      bad_product,
      counter_distribusi,
      session_finished
    } = req.body;

    if (
      loading_time == null ||
      operating_time == null ||
      downtime == null ||
      cycle_time == null ||
      total_product == null ||
      good_product == null ||
      bad_product == null
    ) {
      return res.status(400).json({ error: "Incomplete data" });
    }

    // ===== PERHITUNGAN DASAR (DESIMAL 0-1) =====
    const availabilityRaw = loading_time > 0
      ? operating_time / loading_time
      : 0;

    const performanceRaw = operating_time > 0
      ? (cycle_time * total_product) / operating_time
      : 0;

    const qualityRaw = total_product > 0
      ? good_product / total_product
      : 0;

    // ===== LIMIT MAKSIMAL 100% =====
    const availabilityDecimal = Math.min(availabilityRaw, 1);
    const performanceDecimal = Math.min(performanceRaw, 1);
    const qualityDecimal = Math.min(qualityRaw, 1);

    // ===== KONVERSI KE PERSEN UNTUK DISIMPAN DI DB =====
    const availability = +(availabilityDecimal * 100).toFixed(2);
    const performance = +(performanceDecimal * 100).toFixed(2);
    const quality = +(qualityDecimal * 100).toFixed(2);

    // ===== HITUNG OEE (PAKAI DESIMAL, SIMPAN DALAM %) =====
    const oee = +(
      availabilityDecimal *
      performanceDecimal *
      qualityDecimal *
      100
    ).toFixed(2);

    await pool.query(
      `INSERT INTO data_mps (
        loading_time,
        operating_time,
        downtime,
        cycle_time,
        total_product,
        good_product,
        bad_product,
        counter_distribusi,
        availability,
        performance,
        quality,
        oee,
        session_finished
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        loading_time,
        operating_time,
        downtime,
        cycle_time,
        total_product,
        good_product,
        bad_product,
        counter_distribusi,
        availability,
        performance,
        quality,
        oee,
        session_finished || false
      ]
    );

        // =========================
    // SAVE DATA LOGGER
    // SETIAP 5 MENIT
    // =========================

    const now = Date.now();

    if (
      now - lastLoggerSave >= 300000 &&
      total_product > 0
    ) {

      await pool.query(
        `
        INSERT INTO production_logs (
          timestamp,
          machine_status,

          good_product,
          bad_product,
          total_product,

          availability,
          performance,
          quality,
          oee
        )

        VALUES (
          NOW(),
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8
        )
        `,
        [
          latestMonitorData.machine_status || 'RUNNING',

          good_product,
          bad_product,
          total_product,

          availability,
          performance,
          quality,
          oee
        ]
      );

      lastLoggerSave = now;
    }

    res.json({
      status: "OK",
      availability,
      performance,
      quality,
      oee
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

let lastLoggerSave = Date.now();
let latestMonitorData = {};

exports.monitorData = async (req, res) => {
  latestMonitorData = req.body;
  res.json({ status: "OK" });
};

exports.getMonitorData = async (req, res) => {
  res.json(latestMonitorData);
};

exports.getDashboard = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM data_mps ORDER BY created_at DESC LIMIT 1'
    );

    const data = result.rows[0];

    if (!data) {
      return res.json({ oee_data: null, monitoring: latestMonitorData });
    }

    res.json({
      oee_data: {
        ...data,
        availability_percent: +data.availability,
        performance_percent: +data.performance,
        quality_percent: +data.quality,
        oee_percent: +data.oee
      },
      monitoring: latestMonitorData
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getLatestData = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM data_mps ORDER BY created_at DESC LIMIT 1'
    );

    const data = result.rows[0];

    if (!data) return res.json({});

    res.json({
      ...data,
      availability_percent: +data.availability,
      performance_percent: +data.performance,
      quality_percent: +data.quality,
      oee_percent: +data.oee
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getHistoryOEE = async (req, res) => {

  try {

    const result = await pool.query(`
      SELECT *
      FROM data_mps
      WHERE session_finished = true
      ORDER BY created_at DESC
      LIMIT 10
    `);

    res.json(result.rows);

  } catch (err) {

    res.status(500).json({
      error: err.message
    });
  }
};

exports.getProductionLogs = async (
  req,
  res
) => {

  try {

    const result = await pool.query(`
      SELECT *
      FROM production_logs
      ORDER BY timestamp DESC
    `);

    res.json(result.rows);

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }
};