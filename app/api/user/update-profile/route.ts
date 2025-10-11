import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getDb } from '@/app/util/database';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { ObjectId } from 'mongodb'; // Import ObjectId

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
    const db = await getDb('user');
    const usersCollection = db.collection('users');

    const result = await usersCollection.updateOne(
      { _id: new ObjectId(session.user.id) }, // Convert session.user.id to ObjectId
      { $set: { name: nickname, grade, class: userClass, isInitialized: true } },
      { upsert: true } // Create if not exists (though user should exist after login)
    );

    if (result.modifiedCount === 1 || result.upsertedCount === 1) {
      return NextResponse.json({ message: 'Profile updated successfully' }, { status: 200 });
    } else {
      // It's possible the document wasn't found or no changes were made if values are identical
      // For debugging, you might want to log result here
      console.log('Update result:', result);
      return NextResponse.json({ message: 'Profile not updated or no changes made' }, { status: 200 }); // Changed to 200 for no-op update
    }
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
