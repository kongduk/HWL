'use client';

import { useState } from 'react';
import { useInitProfile } from '@/app/hooks/useUser';
import LoginBtn from '@/app/util/LoginBtn';
import { InitProfileContainer, AuthSection } from './InitProfile.styles';
import { Session } from 'next-auth'; // Import Session type

export default function InitProfile({ session }: { session: Session | null }) {
  const [grade, setGrade] = useState(1);
  const [className, setClassName] = useState(1);
  const { mutate, isPending } = useInitProfile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({ grade, class: className });
  };

  return (
    <InitProfileContainer>
      <AuthSection>
        <LoginBtn />
      </AuthSection>
      <h2>환영합니다!</h2>
      <p>서비스를 이용하기 전에 학년과 반을 입력해주세요.</p>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="grade">학년: </label>
          <input
            id="grade"
            type="number"
            value={grade}
            onChange={(e) => setGrade(parseInt(e.target.value, 10))}
            min="1"
            required
          />
        </div>
        <div>
          <label htmlFor="class">반: </label>
          <input
            id="class"
            type="number"
            value={className}
            onChange={(e) => setClassName(parseInt(e.target.value, 10))}
            min="1"
            required
          />
        </div>
        <button type="submit" disabled={isPending}>
          {isPending ? '저장 중...' : '저장하기'}
        </button>
      </form>
    </InitProfileContainer>
  );
}
