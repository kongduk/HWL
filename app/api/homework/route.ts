import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getDb } from '@/app/util/database';
import { authOptions } from '@/app/util/auth';
import { ObjectId } from 'mongodb';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  // console.log('Session in /api/homework POST:', session); // Removed logging

  if (!session || !session.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { title, description, grade, class: homeworkClass, isPublic, deadline } = await req.json();
  // console.log('Request body in /api/homework POST:', { title, description, grade, homeworkClass, isPublic, deadline }); // Removed logging

  if (!title || !description) {
    return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
  }

  try {
    const db = await getDb('homework_db');
    const homeworksCollection = db.collection('homeworks');

    const newHomework = {
      title,
      description,
      grade: isPublic ? grade : session.user.grade,
      class: isPublic ? homeworkClass : session.user.class,
      authorId: session.user.id,
      authorName: session.user.name,
      isPublic,
      createdAt: new Date(),
      deadline: deadline ? new Date(deadline) : null,
      comments: [],
      expireAt: deadline ? new Date(new Date(deadline).getTime() + 24 * 60 * 60 * 1000) : null,
    };

    const result = await homeworksCollection.insertOne(newHomework);

    if (result.acknowledged) {
      return NextResponse.json({ message: 'Homework registered successfully', homeworkId: result.insertedId }, { status: 200 });
    } else {
      return NextResponse.json({ message: 'Failed to register homework' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error registering homework:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  // console.log('Session in /api/homework GET:', session);

  if (!session || !session.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const grade = searchParams.get('grade');
  const homeworkClass = searchParams.get('class');
  const isPublicParam = searchParams.get('isPublic');

  try {
    const db = await getDb('homework_db');
    const homeworksCollection = db.collection('homeworks');

    const query: any = {};

    if (isPublicParam === 'true') {
      query.isPublic = true;
    } else {
      if (grade) {
        query.grade = parseInt(grade as string);
      }
      if (homeworkClass) {
        query.class = parseInt(homeworkClass as string);
      }

      // Only show public homework or homework from the user's class/grade
      // If isPublic is true, show to everyone. If false, show only to the specific grade/class.
      // Also, show all homework authored by the current user.
      query.$or = [
        { isPublic: true },
        { grade: session.user.grade, class: session.user.class, isPublic: false },
        { authorId: session.user.id }
      ];
    }

    const homeworks = await homeworksCollection.find(query).sort({ createdAt: -1 }).toArray();

    return NextResponse.json(homeworks, { status: 200 });
  } catch (error) {
    console.error('Error fetching homework:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
