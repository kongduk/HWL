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
  background-color: var(--card-background);
  border-bottom: 1px solid var(--border);
  position: fixed;
  width: 100%;
  top: 0;
  z-index: 1000;
`;

const Logo = styled.div`
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--primary);
`;

const NavLinks = styled.div`
  display: flex;
  gap: 2rem;
  align-items: center;
`;

const NavLink = styled(Link)`
  color: var(--foreground);
  text-decoration: none;
  font-weight: 500;
  padding: 0.5rem 0;
  transition: color 0.2s ease;
  
  &:hover {
    color: var(--primary);
  }
`;


const NavInner = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: var(--max-width);
  margin: 0 auto;
  width: 100%;
`;

const AuthSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const UserInfo = styled.div`
  color: var(--foreground);
  font-weight: 500;
  cursor: pointer;
`;

export default function Navbar() {
  const { data: session } = useSession();
  const router = useRouter();

  return (
    <NavContainer>
      <NavInner>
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
      </NavInner>
    </NavContainer>
  );
}
