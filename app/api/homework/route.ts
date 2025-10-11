import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { getDb } from '@/app/util/database'; // Changed import
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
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
    const db = await getDb('homework_db'); // Changed to use getDb
    const homeworksCollection = db.collection('homeworks');

    const newHomework = {
      title,
      description,
      grade: isPublic ? grade : session.user.grade, // Use provided grade if public, else user's grade
      class: isPublic ? homeworkClass : session.user.class, // Use provided class if public, else user's class
      authorId: session.user.id,
      authorName: session.user.name, // Use user's name from session
      isPublic,
      createdAt: new Date(),
      deadline: deadline ? new Date(deadline) : null,
      comments: [],
      expireAt: deadline ? new Date(new Date(deadline).getTime() + 24 * 60 * 60 * 1000) : null, // Expires 24 hours after deadline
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
  // console.log('Session in /api/homework GET:', session); // Removed logging

  if (!session || !session.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const grade = searchParams.get('grade');
  const homeworkClass = searchParams.get('class');

  try {
    // console.log('GET /api/homework: MONGODB_URI from process.env:', process.env.MONGODB_URI); // Removed logging
    const db = await getDb('homework_db'); // Changed to use getDb
    // console.log('GET /api/homework: Resolved client object:', client); // Removed logging
    const homeworksCollection = db.collection('homeworks');

    const query: any = {};

    // Filter by grade and class if provided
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

    const homeworks = await homeworksCollection.find(query).sort({ createdAt: -1 }).toArray();

    return NextResponse.json(homeworks, { status: 200 });
  } catch (error) {
    console.error('Error fetching homework:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
