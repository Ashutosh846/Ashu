import app from './app.js';
import { env, validateEnv } from './config/env.js';
import { connectDB } from './config/db.js';

const startServer = async () => {
  try {
    validateEnv();
    await connectDB();

    app.listen(env.port, () => {
      console.log(`Portfolio backend API listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();
