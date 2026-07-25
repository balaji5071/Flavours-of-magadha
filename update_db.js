const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Load environment variables from .env.local natively
const envPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf8');
  for (const line of envConfig.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const idx = trimmed.indexOf('=');
      if (idx !== -1) {
        const key = trimmed.substring(0, idx).trim();
        const val = trimmed.substring(idx + 1).trim().replace(/^["']|["']$/g, '');
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB;

if (!MONGODB_URI) {
  console.error("Error: MONGODB_URI environment variable is not defined in process environment or .env.local");
  process.exit(1);
}

async function run() {
  console.log("Connecting to database using environment MONGODB_URI...");
  await mongoose.connect(MONGODB_URI, {
    dbName: MONGODB_DB
  });
  console.log("Connected to MongoDB.");

  // Update admin user
  const User = mongoose.model('User', new mongoose.Schema({
    name: String,
    role: String
  }));

  const adminUser = await User.findOne({ role: 'admin' });
  if (adminUser) {
    console.log("Found admin user:", adminUser.name);
    adminUser.name = "मगध Admin";
    await adminUser.save();
    console.log("Updated admin user name to: मगध Admin");
  } else {
    console.log("No admin user found.");
  }

  // Update settings
  const Settings = mongoose.model('Settings', new mongoose.Schema({
    restaurantName: String
  }));

  const settings = await Settings.findOne({});
  if (settings) {
    console.log("Found settings restaurantName:", settings.restaurantName);
    settings.restaurantName = "Flavours of मगध";
    await settings.save();
    console.log("Updated settings restaurantName to: Flavours of मगध");
  } else {
    console.log("No settings document found.");
  }

  await mongoose.disconnect();
  console.log("Done!");
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
