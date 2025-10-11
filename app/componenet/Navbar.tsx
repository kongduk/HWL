'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import LoginBtn from '@/app/util/LoginBtn';
import styled from '@emotion/styled';
import { useRouter } from 'next/navigation';

const NavContainer = styled.nav`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background-color: white;
  border-bottom: 1px solid #e5e7eb;
  position: sticky;
  top: 0;
  z-index: 1000;
`;

const Logo = styled.div`
  font-size: 1.5rem;
  font-weight: bold;
  color: #1f2937;
`;

const NavLinks = styled.div`
  display: flex;
  gap: 2rem;
  align-items: center;
`;

const NavLink = styled(Link)`
  color: #374151;
  text-decoration: none;
  font-weight: 500;
  padding: 0.5rem 0;
  transition: color 0.2s ease;
  
  &:hover {
    color: #3b82f6;
  }
`;

const AuthSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const UserInfo = styled.div`
  color: #374151;
  font-weight: 500;
  cursor: pointer;
`;

export default function Navbar() {
  const { data: session } = useSession();
  const router = useRouter();

  return (
    <NavContainer>
      <Logo>
        HWLInk
      </Logo>
      
      <NavLinks>
        {session && (
          <>
            <NavLink href="/homework/register">숙제 만들기</NavLink>
            <NavLink href="/homework/list">숙제 확인하기</NavLink>
            <NavLink href="/">서비스 소개</NavLink>
          </>
        )}
      </NavLinks>
      
      <AuthSection>
        {session ? (
          <>
            <UserInfo onClick={() => router.push('/userSetting')}>{session.user?.name}님</UserInfo>
            <LoginBtn />
          </>
        ) : (
          <LoginBtn />
        )}
      </AuthSection>
    </NavContainer>
  );
}
