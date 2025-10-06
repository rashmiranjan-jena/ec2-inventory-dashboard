# EC2 Inventory Admin Dashboard

A web application to fetch, store, and visualize AWS EC2 instance metadata using a React (Vite) frontend, Express.js backend, and PostgreSQL database.

## Features
- **Backend**: Node.js/Express with AWS SDK v3 to fetch EC2 instances and store them in PostgreSQL.
- **Frontend**: React with Vite, featuring a paginated table (search by ID/type, filter by state/region) and a pie chart for instances by state.
- **Database**: PostgreSQL with a single `ec2_instances` table.

## Prerequisites
- **Node.js** (v18+): Install from [nodejs.org](https://nodejs.org/).
- **PostgreSQL**: Install locally or via Docker [](https://www.postgresql.org/download/).
- **AWS Account**: IAM user with `AmazonEC2ReadOnlyAccess` permissions.
- **npm**: For package management.

## Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/ec2-inventory-dashboard.git
cd ec2-inventory