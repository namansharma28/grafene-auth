import { MongoClient } from "mongodb";

if (!process.env.MONGODB_URI) {
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"');
}

const uri = process.env.MONGODB_URI;
const options = {
  maxPoolSize: 10,
  minPoolSize: 0,
  maxIdleTimeMS: 30000,
  serverSelectionTimeoutMS: 30000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 30000,
  retryWrites: true,
  retryReads: true,
};

const globalWithMongo = global as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
  _mongoClient?: MongoClient;
};

export function getMongoClient(): Promise<MongoClient> {
  if (globalWithMongo._mongoClientPromise) {
    return globalWithMongo._mongoClientPromise;
  }

  const client = globalWithMongo._mongoClient ?? new MongoClient(uri, options);
  globalWithMongo._mongoClient = client;

  const clientPromise = client
    .connect()
    .then(() => client)
    .catch(async (error: unknown) => {
      if (globalWithMongo._mongoClient === client) {
        globalWithMongo._mongoClient = undefined;
        globalWithMongo._mongoClientPromise = undefined;
      }

      console.error("MongoDB connection error:", error);
      try {
        await client.close();
      } catch (closeError) {
        console.error("MongoDB client cleanup error:", closeError);
      }

      throw error;
    });

  globalWithMongo._mongoClientPromise = clientPromise;
  return clientPromise;
}
