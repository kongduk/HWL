'use client';

import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import InitProfile from './InitProfile';
import HomeworkDashboard from './HomeworkDashboard';
import LoginBtn from '../util/LoginBtn';
import { Session } from 'next-auth';
import { useUserStore } from '@/app/store/user'; // Import Zustand store

import { useRouter } from 'next/navigation';

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const setSession = useUserStore((state) => state.setSession); // Get setSession from Zustand
  const router = useRouter();
  const currentPath = router.pathname;

  useEffect(() => {
    setSession(session);
  }, [session, setSession]);

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (status === 'authenticated') {
    const user = session.user as Session['user'];

    // If the user is trying to access the userSetting page, allow it regardless of initialization status
    if (currentPath === '/userSetting') {
      return <>{children}</>;
    }

    if (user?.isInitialized) {
      return <HomeworkDashboard session={session} />;
    } else {
      return <InitProfile session={session} />;
    }
  }

  return (
    <div style={{ 
      textAlign: 'center',
      padding: '4rem 2rem'
    }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          margin: '0 0 2rem 0',
          fontWeight: 'bold',
          color: '#1f2937'
        }}>
          서비스 소개
        </h1>
        <p style={{ 
          fontSize: '1.1rem', 
          margin: '0 0 3rem 0',
          color: '#6b7280',
          lineHeight: '1.6'
        }}>
          학생들을 위한 스마트한 숙제 관리 플랫폼입니다.<br/>
          체계적으로 숙제를 관리하고 동료들과 소통하세요.
        </p>
        
        <div style={{ 
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          alignItems: 'center'
        }}>
          <LoginBtn />
        </div>
      </div>
    </div>
  );
}
