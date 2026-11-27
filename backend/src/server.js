const app = require('./app');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.DATABASE_URL;

// Atlas can take a long time to open its first connection from some networks.
// Let queued queries wait for the connection instead of failing with a 500.
mongoose.set('bufferTimeoutMS', 60000);

// ---------------------------------------------------------------
// Database: never exit because the database is slow or briefly down.
// The HTTP server keeps running and the connection is retried with backoff.
// ---------------------------------------------------------------
const RETRY_BASE_MS = 2000;
const RETRY_MAX_MS = 60000;
let retryAttempt = 0;

function connectToDatabase() {
  if (!MONGODB_URI) {
    console.error('❌ DATABASE_URL is missing in .env. The API is running, but database routes will fail.');
    return;
  }

  mongoose
    .connect(MONGODB_URI, { serverSelectionTimeoutMS: 60000 })
    .then(() => {
      retryAttempt = 0;
      console.log('✅ Connected to MongoDB');
    })
    .catch((error) => {
      retryAttempt += 1;
      const delay = Math.min(RETRY_BASE_MS * 2 ** (retryAttempt - 1), RETRY_MAX_MS);
      console.error(`❌ MongoDB connection failed (attempt ${retryAttempt}): ${error.message}`);
      console.error(`   Retrying in ${Math.round(delay / 1000)}s...`);
      setTimeout(connectToDatabase, delay);
    });
}

mongoose.connection.on('error', (error) => {
  console.error('MongoDB connection error:', error.message);
});

mongoose.connection.on('disconnected', () => {
  // Mongoose reconnects on its own; this just makes the state visible in the log
  console.log('MongoDB disconnected. Mongoose will try to reconnect.');
});

mongoose.connection.on('reconnected', () => {
  console.log('✅ MongoDB reconnected');
});

connectToDatabase();

// ---------------------------------------------------------------
// Keep the process alive on unexpected errors, and log them clearly.
// Without these, one unhandled rejection kills the server and nodemon waits.
// ---------------------------------------------------------------
process.on('unhandledRejection', (reason) => {
  console.error('⚠️  Unhandled promise rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('⚠️  Uncaught exception:', error);
});

// ---------------------------------------------------------------
// Graceful shutdown (Ctrl+C, nodemon restart, or host stop)
// ---------------------------------------------------------------
let server;

function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down...`);
  const closeDb = mongoose.connection.readyState === 0 ? Promise.resolve() : mongoose.connection.close();
  Promise.resolve(closeDb)
    .catch(() => {})
    .finally(() => {
      if (server) server.close(() => process.exit(0));
      else process.exit(0);
    });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// ---------------------------------------------------------------
// HTTP server. If the port is busy (for example an old instance is still
// running), keep retrying instead of crashing.
// ---------------------------------------------------------------
function startServer() {
  server = app.listen(PORT);

  server.on('listening', () => {
    console.log(`🚀 Digi Wealth API server running on port ${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/health`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Retrying in 3s (stop the other server to free it).`);
      server.close();
      setTimeout(startServer, 3000);
    } else {
      console.error('❌ Server error:', error);
      setTimeout(startServer, 3000);
    }
  });
}

startServer();
