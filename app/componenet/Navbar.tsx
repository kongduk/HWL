'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import LoginBtn from '@/app/util/LoginBtn';
import styled from '@emotion/styled';

const NavContainer = styled.nav`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background-color: #282c34;
  color: white;
`;

const NavLinks = styled.div`
  display: flex;
  gap: 1.5rem;
`;

const NavLink = styled(Link)`
  color: white;
  text-decoration: none;
  font-weight: bold;
  &:hover {
    text-decoration: underline;
  }
`;

const AuthSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <NavContainer>
      <NavLink href="/">Home</NavLink>
      <NavLinks>
        <NavLink href="/homework/register">숙제등록</NavLink>
        <NavLink href="/homework/list">숙제확인</NavLink>
        {session && <NavLink href="/user/settings">유저 설정</NavLink>}
      </NavLinks>
      <AuthSection>
        {session && <p>환영합니다, {session.user?.name}님!</p>}
        <LoginBtn />
      </AuthSection>
    </NavContainer>
  );
}
