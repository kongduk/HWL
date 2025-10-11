import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getDb } from "@/app/util/database"; // Changed import
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  // console.log("API /api/user/init: Session received:", session); // Removed logging
  // console.log("API /api/user/init: Session User ID:", session?.user?.id); // Removed logging

  if (!session || !session.user?.id) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }

  try {
    const { grade, class: className } = await req.json();

    // Basic validation
    if (typeof grade !== 'number' || typeof className !== 'number' || grade < 1 || className < 1) {
        return NextResponse.json({ message: "Invalid grade or class" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("user");
    const usersCollection = db.collection("users");

    const userId = new ObjectId(session.user.id);
    console.log("API /api/user/init: User ID for update:", userId);

    const result = await usersCollection.updateOne(
      { _id: userId },
      { $set: { grade: grade, class: className, isInitialized: true } }
    );

    if (result.modifiedCount === 0) {
        return NextResponse.json({ message: "User not found or data is the same" }, { status: 404 });
    }

    return NextResponse.json({ message: "Profile initialized successfully" }, { status: 200 });

  } catch (error) {
    console.error("Failed to initialize profile:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
