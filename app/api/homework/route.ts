// app/api/homeworks/route.ts

import { MongoClient } from "mongodb";
import { NextResponse } from "next/server";

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri!);

export async function GET() {
  try {
    await client.connect();

    const db = client.db("homework_db");
    const collection = db.collection("homeworks");

    const homeworks = await collection.find().toArray();

    return NextResponse.json(homeworks);
  } catch (error) {
    console.error("Error fetching homeworks:", error);
    return NextResponse.json({ error: "Failed to fetch homeworks." }, { status: 500 });
  } finally {
    await client.close();
  }
}
