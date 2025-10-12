'use client';

import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import InitProfile from './InitProfile';
import HomeworkDashboard from './HomeworkDashboard';
import LoginBtn from '../util/LoginBtn';
import { Session } from 'next-auth';
import { useUserStore } from '@/app/store/user';

import { useRouter, usePathname } from 'next/navigation';

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const setSession = useUserStore((state) => state.setSession);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setSession(session);
  }, [session, setSession]);

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (status === 'authenticated') {
    const user = session.user as Session['user'];

    if (pathname === '/user-settings') {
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
      padding: '4rem 2rem',
      backgroundColor: 'var(--background)'
    }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          margin: '0 0 2rem 0',
          fontWeight: 'bold',
          color: 'var(--primary)'
        }}>
          서비스 소개
        </h1>
        <p style={{ 
          fontSize: '1.1rem', 
          margin: '0 0 3rem 0',
          color: 'blcak',
          opacity: 0.8,
          lineHeight: '1.6'
        }}>
          학생들을 위한 숙제 관리 서비스입니다.<br/>
          숙제의 마감기한을 놓치지 않고 효율적으로 관리할 수 있도록 도와줍니다.<br/>
          지금 로그인하여 시작해보세요!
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
