CREATE TABLE IF NOT EXISTS ec2_instances (
    instance_id VARCHAR(255) PRIMARY KEY,
    instance_type VARCHAR(255),
    state VARCHAR(255),
    region VARCHAR(255),
    launch_time TIMESTAMP,
    public_ip VARCHAR(255),
    private_ip VARCHAR(255),
    tags JSONB
);