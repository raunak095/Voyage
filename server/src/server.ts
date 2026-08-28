import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { app } from './app.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Start DB and Express Server
const startServer = async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error('CRITICAL: Database connection failed. Persistent backend requires an active MongoDB database.');
    process.exit(1);
  }
  
  app.listen(PORT, () => {
    console.log(`🛡️  SojournShield backend running on port ${PORT}`);
  });
};

startServer();
