import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getDb } from '@/app/util/database'; // Changed import
import { authOptions } from '@/app/api/auth/[...nextauth]/route'; // Import authOptions

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  // console.log('Session in /api/user/update-profile:', session); // Removed logging

  if (!session || !session.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { nickname, grade, class: userClass } = await req.json();
  // console.log('Request body in /api/user/update-profile:', { nickname, grade, userClass }); // Removed logging

  if (!nickname || !grade || !userClass) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  try {
    const client = await clientPromise;
    const db = client.db('user'); // Changed from 'homework_db' to 'user'
    const usersCollection = db.collection('users'); // Assuming a 'users' collection

    const result = await usersCollection.updateOne(
      { _id: session.user.id }, // Assuming user ID is stored as _id
      { $set: { name: nickname, grade, class: userClass, isInitialized: true } },
      { upsert: true } // Create if not exists (though user should exist after login)
    );

    if (result.modifiedCount === 1 || result.upsertedCount === 1) {
      return NextResponse.json({ message: 'Profile updated successfully' }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Profile not updated' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
