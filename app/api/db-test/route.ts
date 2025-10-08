import { NextResponse } from 'next/server';
import { MongoClient, ServerApiVersion } from 'mongodb';

export async function GET() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    return NextResponse.json({ error: 'MONGODB_URI not found in environment variables.' }, { status: 500 });
  }

  const client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    }
  });

  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    return NextResponse.json({ message: 'Pinged your deployment. You successfully connected to MongoDB!' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to connect to MongoDB.', details: error }, { status: 500 });
  } finally {
    await client.close();
  }
}
