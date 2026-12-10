import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;

const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient;
  _mongoClientPromise?: Promise<MongoClient>;
};

function getClientPromise(): Promise<MongoClient> {
  if (!uri) {
    throw new Error(
      "Missing MONGODB_URI. Add it to .env.local (see .env.example)."
    );
  }

  if (!globalForMongo._mongoClientPromise) {
    const client = new MongoClient(uri);
    globalForMongo._mongoClient = client;
    globalForMongo._mongoClientPromise = client.connect();
  }

  return globalForMongo._mongoClientPromise;
}

/** Shared MongoDB database handle for the CPA app. */
export async function getMongoDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db();
}

export async function pingMongo(): Promise<boolean> {
  const db = await getMongoDb();
  const result = await db.command({ ping: 1 });
  return result.ok === 1;
}
