const Measurement = require("../models/Measurement");

const ALLOWED_FIELDS = ["field1", "field2", "field3"];
const isValidField = (f) => ALLOWED_FIELDS.includes(f);

function parseDateOrNull(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

// GET /api/measurements?field=field1&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD&page=1&limit=200
exports.getMeasurements = async (req, res) => {
  try {
    const { field, start_date, end_date, page = "1", limit = "200" } = req.query;

    if (!field || !isValidField(field)) {
      return res.status(400).json({ error: "Invalid or missing field. Use field1/field2/field3." });
    }

    const start = parseDateOrNull(start_date);
    const end = parseDateOrNull(end_date);

    if ((start_date && !start) || (end_date && !end)) {
      return res.status(400).json({ error: "Invalid date format. Use YYYY-MM-DD." });
    }

    const filter = {};
    if (start || end) {
      filter.timestamp = {};
      if (start) filter.timestamp.$gte = start;
      if (end) filter.timestamp.$lte = end;
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 200, 1), 1000);

    const data = await Measurement.find(filter)
      .sort({ timestamp: 1 })
      .select({ timestamp: 1, [field]: 1, _id: 0 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    if (!data.length) {
      return res.status(404).json({ error: "No data found in the specified range." });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};

// GET /api/measurements/metrics?field=field1&start_date=...&end_date=...
exports.getMetrics = async (req, res) => {
  try {
    const { field, start_date, end_date } = req.query;

    if (!field || !isValidField(field)) {
      return res.status(400).json({ error: "Invalid or missing field. Use field1/field2/field3." });
    }

    const start = parseDateOrNull(start_date);
    const end = parseDateOrNull(end_date);

    if ((start_date && !start) || (end_date && !end)) {
      return res.status(400).json({ error: "Invalid date format. Use YYYY-MM-DD." });
    }

    const match = {};
    if (start || end) {
      match.timestamp = {};
      if (start) match.timestamp.$gte = start;
      if (end) match.timestamp.$lte = end;
    }

    const result = await Measurement.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          avg: { $avg: `$${field}` },
          min: { $min: `$${field}` },
          max: { $max: `$${field}` },
          stdDev: { $stdDevPop: `$${field}` },
          count: { $sum: 1 },
        },
      },
      { $project: { _id: 0 } },
    ]);

    if (!result.length || result[0].count === 0) {
      return res.status(404).json({ error: "No data found to calculate metrics." });
    }

    res.json({
      avg: Number(result[0].avg.toFixed(3)),
      min: Number(result[0].min.toFixed(3)),
      max: Number(result[0].max.toFixed(3)),
      stdDev: Number(result[0].stdDev.toFixed(3)),
      count: result[0].count,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error", details: err.message });
  }
};