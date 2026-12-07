import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure MongoMemoryServer local cache path inside project workspace
const localBinariesDir = path.resolve(__dirname, '../../.mongodb-binaries');
if (fs.existsSync(localBinariesDir)) {
  process.env.MONGOMS_DOWNLOAD_DIR = localBinariesDir;
  // Check for local exe
  const files = fs.readdirSync(localBinariesDir);
  const exeFile = files.find(f => f.endsWith('.exe'));
  if (exeFile) {
    process.env.MONGOMS_SYSTEM_BINARY = path.join(localBinariesDir, exeFile);
  }
}

let mongoMemoryServer = null;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (uri && !uri.includes('localhost') && !uri.includes('127.0.0.1')) {
    try {
      console.log(`Connecting to MongoDB at configured URI...`);
      const conn = await mongoose.connect(uri);
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      console.error('Remote MongoDB connection error:', err.message);
    }
  }

  // Try standard local MongoDB first if no custom URI
  try {
    const localUri = uri || 'mongodb://127.0.0.1:27017/queueless';
    console.log(`Attempting connection to local MongoDB (${localUri})...`);
    const conn = await mongoose.connect(localUri, { serverSelectionTimeoutMS: 1500 });
    console.log(`MongoDB Connected locally: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.log('Local MongoDB service not available. Starting embedded MongoMemoryServer...');
    try {
      mongoMemoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: 'queueless'
        }
      });
      const memoryUri = mongoMemoryServer.getUri();
      const conn = await mongoose.connect(memoryUri);
      console.log(`Embedded MongoMemoryServer connected at: ${memoryUri}`);
      return conn;
    } catch (memoryErr) {
      console.error('Failed to initialize MongoMemoryServer:', memoryErr.message);
      throw memoryErr;
    }
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
  }
};
