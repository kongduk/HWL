import { MongoClient, Db } from 'mongodb'; // Import Db type

// Global type declaration for development
declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

const uri = process.env.MONGODB_URI;
const options = {}; // You can add options here if needed

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (!uri) {
  throw new Error('Please add your MONGODB_URI to .env.local');
}

if (process.env.NODE_ENV === 'development') {
  // In development mode, use a global variable so that the client is not recreated on every hot reload
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  // In production mode, it's best to not use a global variable.
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

// Export a function that returns the database instance
export async function getDb(dbName: string): Promise<Db> {
  const resolvedClient = await clientPromise;
  return resolvedClient.db(dbName);
}

// Export clientPromise for adapter usage if needed
export { clientPromise };
