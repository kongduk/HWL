'use client';

import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import InitProfile from './InitProfile';
import HomeworkDashboard from './HomeworkDashboard';
import LoginBtn from '../util/LoginBtn';
import { Session } from 'next-auth';
import { useUserStore } from '@/app/store/user'; // Import Zustand store

export default function AuthWrapper() {
  const { data: session, status } = useSession();
  const setSession = useUserStore((state) => state.setSession); // Get setSession from Zustand

  useEffect(() => {
    setSession(session);
  }, [session, setSession]);

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (status === 'authenticated') {
    const user = session.user as Session['user'];

    if (user?.isInitialized) {
      return <HomeworkDashboard session={session} />;
    } else {
      return <InitProfile session={session} />;
    }
  }

  return (
    <div>
      <h1>Please sign in to continue</h1>
      <LoginBtn />
    </div>
  );
}
