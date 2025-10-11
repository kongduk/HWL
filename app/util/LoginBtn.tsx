'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import styled from '@emotion/styled';

const AuthButton = styled.button`
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  border-radius: var(--border-radius);
  border: none;
  background-color: var(--primary);
  color: var(--primary-foreground);
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: color-mix(in srgb, var(--primary) 90%, black);
  }

  &:disabled {
    background-color: var(--border);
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
      <AuthContainer>
        <span>Signed in as {session.user?.email}</span>
        <AuthButton onClick={() => signOut()}>Sign out</AuthButton>
      </AuthContainer>
    );
  }
  return (
    <AuthContainer>
      <span>Not signed in</span>
      <AuthButton onClick={() => signIn()}>Sign in</AuthButton>
    </AuthContainer>
  );
}