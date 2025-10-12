import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getDb } from '@/app/util/database';
import { authOptions } from '@/app/util/auth';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { nickname, grade, class: userClass } = await req.json();

  if (!nickname || !grade || !userClass) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  try {
    const db = await getDb('user');
    const usersCollection = db.collection('users');

    const result = await usersCollection.updateOne(
      { _id: new ObjectId(session.user.id) },
      { $set: { name: nickname, grade, class: userClass, isInitialized: true } }
    );

    if (result.modifiedCount === 1 || result.upsertedCount === 1) {
      return NextResponse.json({ message: 'Profile updated successfully' }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Profile not updated or no changes made' }, { status: 200 });
    }
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
