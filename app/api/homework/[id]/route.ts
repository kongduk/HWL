import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getDb } from '@/app/util/database';
import { authOptions } from '@/app/util/auth';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest, context: any) {
  const homeworkId = context?.params?.id;

  if (!homeworkId) {
    return NextResponse.json({ message: 'Homework ID is required' }, { status: 400 });
  }

  try {
    const db = await getDb('homework_db');
    const homeworksCollection = db.collection('homeworks');
    const homework = await homeworksCollection.findOne({ _id: new ObjectId(homeworkId) });

    if (!homework) {
      return NextResponse.json({ message: 'Homework not found' }, { status: 404 });
    }

    return NextResponse.json(homework, { status: 200 });
  } catch (error) {
    console.error('Error fetching homework:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, context: any) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const homeworkId = context?.params?.id;
  const { title, description, grade, class: userClass, isPublic, deadline } = await req.json();

  if (!title || !description || !grade || !userClass || typeof isPublic === 'undefined' || !deadline) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  try {
    const db = await getDb('homework_db');
    const homeworksCollection = db.collection('homeworks');
    const existingHomework = await homeworksCollection.findOne({ _id: new ObjectId(homeworkId) });

    if (!existingHomework) {
      return NextResponse.json({ message: 'Homework not found' }, { status: 404 });
    }

    if (existingHomework.authorId.toString() !== session.user.id) {
      return NextResponse.json({ message: 'Forbidden: Not the author' }, { status: 403 });
    }

    const result = await homeworksCollection.updateOne(
      { _id: new ObjectId(homeworkId) },
      { $set: { title, description, grade, class: userClass, isPublic, deadline, updatedAt: new Date() } }
    );

    return NextResponse.json(
      { message: result.modifiedCount ? 'Homework updated successfully' : 'No changes made' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating homework:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: any) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const homeworkId = context?.params?.id;
  if (!homeworkId) {
    return NextResponse.json({ message: 'Homework ID is required' }, { status: 400 });
  }

  try {
    const db = await getDb('homework_db');
    const homeworksCollection = db.collection('homeworks');
    const existingHomework = await homeworksCollection.findOne({ _id: new ObjectId(homeworkId) });

    if (!existingHomework) {
      return NextResponse.json({ message: 'Homework not found' }, { status: 404 });
    }

    if (existingHomework.authorId.toString() !== session.user.id) {
      return NextResponse.json({ message: 'Forbidden: Not the author' }, { status: 403 });
    }

    const result = await homeworksCollection.deleteOne({ _id: new ObjectId(homeworkId) });

    return NextResponse.json(
      { message: result.deletedCount ? 'Homework deleted successfully' : 'Homework not deleted' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting homework:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}