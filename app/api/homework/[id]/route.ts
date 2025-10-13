import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getDb } from '@/app/util/database';
import { authOptions } from '@/app/util/auth';
import { ObjectId } from 'mongodb';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const homeworkId = params.id;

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

    console.log('Fetched homework:', homework);
    return NextResponse.json(homework, { status: 200 });
  } catch (error) {
    console.error('Error fetching homework:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const homeworkId = params.id;
  const { title, description, grade, class: userClass, isPublic, deadline } = await req.json();

  if (!title || !description || !grade || !userClass || typeof isPublic === 'undefined' || !deadline) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  try {
    const db = await getDb('homework_db');
    const homeworksCollection = db.collection('homeworks');

    // Find the homework to ensure the user is the author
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

    if (result.modifiedCount === 1) {
      return NextResponse.json({ message: 'Homework updated successfully' }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Homework not updated or no changes made' }, { status: 200 });
    }
  } catch (error) {
    console.error('Error updating homework:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const homeworkId = params.id;

  if (!homeworkId) {
    return NextResponse.json({ message: 'Homework ID is required' }, { status: 400 });
  }

  try {
    const db = await getDb('homework_db');
    const homeworksCollection = db.collection('homeworks');

    // Find the homework to ensure the user is the author
    const existingHomework = await homeworksCollection.findOne({ _id: new ObjectId(homeworkId) });

    if (!existingHomework) {
      return NextResponse.json({ message: 'Homework not found' }, { status: 404 });
    }

    if (existingHomework.authorId.toString() !== session.user.id) {
      return NextResponse.json({ message: 'Forbidden: Not the author' }, { status: 403 });
    }

    const result = await homeworksCollection.deleteOne({ _id: new ObjectId(homeworkId) });

    if (result.deletedCount === 1) {
      return NextResponse.json({ message: 'Homework deleted successfully' }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Homework not found or not deleted' }, { status: 404 });
    }
  } catch (error) {
    console.error('Error deleting homework:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
