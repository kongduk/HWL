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
  const { data: session } = useSession();

  if (session) {
    return (
      <AuthButton onClick={() => signOut()}>
        로그아웃
      </AuthButton>
    );
  }
  return (
    <AuthButton onClick={() => signIn()}>
      로그인
    </AuthButton>
  );
}