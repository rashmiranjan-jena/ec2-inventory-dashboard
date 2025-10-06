require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const { EC2Client, DescribeInstancesCommand } = require("@aws-sdk/client-ec2");

const app = express();
app.use(cors());
app.use(express.json());

// Database connection pool
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

// Test database connection
async function testDbConnection() {
  try {
    const client = await pool.connect();
    console.log(
      "Successfully connected to PostgreSQL database:",
      process.env.DB_NAME
    );
    client.release();
  } catch (error) {
    console.error("Failed to connect to PostgreSQL database:", error.message);
    process.exit(1); // Exit process if connection fails
  }
}

// Run connection test on startup
testDbConnection();

const ec2Client = new EC2Client({ region: process.env.AWS_REGION });

// Fetch and upsert EC2 instances
app.get("/api/fetch-ec2", async (req, res) => {
  try {
    const command = new DescribeInstancesCommand({});
    const data = await ec2Client.send(command);

    const instances = [];
    data.Reservations.forEach((reservation) => {
      reservation.Instances.forEach((instance) => {
        instances.push({
          instance_id: instance.InstanceId,
          instance_type: instance.InstanceType,
          state: instance.State.Name,
          region: process.env.AWS_REGION,
          launch_time: instance.LaunchTime,
          public_ip: instance.PublicIpAddress || null,
          private_ip: instance.PrivateIpAddress || null,
          tags: JSON.stringify(instance.Tags || []),
        });
      });
    });

    for (const inst of instances) {
      await pool.query(
        `
        INSERT INTO ec2_instances (instance_id, instance_type, state, region, launch_time, public_ip, private_ip, tags)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (instance_id) DO UPDATE SET
          instance_type = EXCLUDED.instance_type,
          state = EXCLUDED.state,
          region = EXCLUDED.region,
          launch_time = EXCLUDED.launch_time,
          public_ip = EXCLUDED.public_ip,
          private_ip = EXCLUDED.private_ip,
          tags = EXCLUDED.tags;
      `,
        [
          inst.instance_id,
          inst.instance_type,
          inst.state,
          inst.region,
          inst.launch_time,
          inst.public_ip,
          inst.private_ip,
          inst.tags,
        ]
      );
    }

    res.json({
      message: "EC2 instances fetched and upserted",
      count: instances.length,
    });
  } catch (error) {
    console.error("Error fetching EC2 instances:", error.message);
    res.status(500).json({ error: "Failed to fetch/upsert EC2 instances" });
  }
});

// Get instances with search, filter, and pagination
app.get("/api/instances", async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search = "",
    state = "",
    region = "",
  } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = "WHERE 1=1";
  const params = [];

  if (search) {
    whereClause += ` AND (instance_id ILIKE $1 OR instance_type ILIKE $1)`;
    params.push(`%${search}%`);
  }
  if (state) {
    whereClause += ` AND state = $${params.length + 1}`;
    params.push(state);
  }
  if (region) {
    whereClause += ` AND region = $${params.length + 1}`;
    params.push(region);
  }

  // Calculate parameter indices for LIMIT and OFFSET
  const limitIndex = params.length + 1;
  const offsetIndex = params.length + 2;

  try {
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM ec2_instances ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    const dataResult = await pool.query(
      `
      SELECT * FROM ec2_instances ${whereClause}
      ORDER BY launch_time DESC
      LIMIT $${limitIndex} OFFSET $${offsetIndex}
      `,
      [...params, limit, offset]
    );

    res.json({
      data: dataResult.rows,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (error) {
    console.error("Error fetching instances:", error.message);
    res.status(500).json({ error: "Failed to fetch instances" });
  }
});

// Instances by state for chart
app.get("/api/instances-by-state", async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT state, COUNT(*) as count
      FROM ec2_instances
      GROUP BY state
    `
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching instances by state:", error.message);
    res.status(500).json({ error: "Failed to fetch instances by state" });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
