import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getDb } from '@/app/util/database'; // Changed import
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { ObjectId } from 'mongodb';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  // console.log('Session in /api/homework/[id] PUT:', session); // Removed logging

  if (!session || !session.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { id } = params;
  const { title, description, grade, class: homeworkClass, isPublic, deadline } = await req.json();
  // console.log('Request body in /api/homework/[id] PUT:', { id, title, description, grade, homeworkClass, isPublic, deadline }); // Removed logging

  if (!title || !description) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  try {
    const db = await getDb('homework_db'); // Changed to use getDb
    const homeworksCollection = db.collection('homeworks');

    const homework = await homeworksCollection.findOne({ _id: new ObjectId(id) });

    if (!homework) {
      return NextResponse.json({ message: 'Homework not found' }, { status: 404 });
    }

    if (homework.authorId !== session.user.id) {
      return NextResponse.json({ message: 'Forbidden: You can only update your own homework' }, { status: 403 });
    }

    const updatedHomework = {
      title,
      description,
      grade: isPublic ? grade : session.user.grade, // Use provided grade if public, else user's grade
      class: isPublic ? homeworkClass : session.user.class, // Use provided class if public, else user's class
      isPublic,
      deadline: deadline ? new Date(deadline) : null,
    };

    const result = await homeworksCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updatedHomework }
    );

    if (result.modifiedCount === 1) {
      return NextResponse.json({ message: 'Homework updated successfully' }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Homework not updated' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error updating homework:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  // console.log('Session in /api/homework/[id] DELETE:', session); // Removed logging

  if (!session || !session.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { id } = params;
  // console.log('Request params in /api/homework/[id] DELETE:', { id }); // Removed logging

  try {
    const db = await getDb('homework_db'); // Changed to use getDb
    const homeworksCollection = db.collection('homeworks');

    const homework = await homeworksCollection.findOne({ _id: new ObjectId(id) });

    if (!homework) {
      return NextResponse.json({ message: 'Homework not found' }, { status: 404 });
    }

    if (homework.authorId !== session.user.id) {
      return NextResponse.json({ message: 'Forbidden: You can only delete your own homework' }, { status: 403 });
    }

    const result = await homeworksCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 1) {
      return NextResponse.json({ message: 'Homework deleted successfully' }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Homework not deleted' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error deleting homework:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}