'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import styled from '@emotion/styled';

const AuthButton = styled.button`
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  border-radius: 4px;
  border: none;
  background-color: #3b82f6;
  color: white;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #2563eb;
  }

  &:disabled {
    background-color: #9ca3af;
    cursor: not-allowed;
  }
`;

const AuthContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

export default function LoginBtn() {
  const { data: session, status } = useSession();

  const handleSignOut = async () => {
    try {
      // Clear all cookies and local storage
      if (typeof window !== 'undefined') {
        // Clear all cookies
        document.cookie.split(";").forEach((c) => {
          const eqPos = c.indexOf("=");
          const name = eqPos > -1 ? c.substr(0, eqPos) : c;
          document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
        });
        
        // Clear local storage
        localStorage.clear();
        sessionStorage.clear();
      }
      
      // Sign out with NextAuth
      await signOut({ 
        callbackUrl: '/',
        redirect: true 
      });
    } catch (error) {
      console.error('Logout error:', error);
      // Force reload if signOut fails
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }
  };

  const handleSignIn = () => {
    signIn('google', { 
      callbackUrl: '/',
      redirect: true 
    });
  };

  if (status === 'loading') {
    return (
      <AuthButton disabled>
        로딩 중...
      </AuthButton>
    );
  }

  if (session) {
    return (
      <AuthButton onClick={handleSignOut}>
        로그아웃
      </AuthButton>
    );
  }
  
  return (
    <AuthButton onClick={handleSignIn}>
      로그인
    </AuthButton>
  );
}