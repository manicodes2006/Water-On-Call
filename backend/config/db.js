const mongoose = require("mongoose");

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error(
      "\n FATAL: MONGO_URI is not set.\n" +
        "This is the #1 cause of crashes on Render/Railway/Heroku.\n" +
        "Fix: Go to your hosting dashboard -> Environment Variables -> add MONGO_URI.\n"
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
