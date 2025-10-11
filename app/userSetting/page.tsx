'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import styled from '@emotion/styled';
import axios from 'axios';

const SettingsContainer = styled.div`
  max-width: 600px;
  margin: 2rem auto;
  padding: 2rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  background-color: #fff;
`;

const Title = styled.h2`
  text-align: center;
  color: #333;
  margin-bottom: 1.5rem;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Label = styled.label`
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: #555;
`;

const Input = styled.input`
  padding: 0.8rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
  &:focus {
    border-color: #007bff;
    outline: none;
  }
`;

const Button = styled.button`
  padding: 0.8rem 1.5rem;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.2s;
  &:hover {
    background-color: #0056b3;
  }
  &:disabled {
    background-color: #cccccc;
    cursor: not-allowed;
  }
`;

const Message = styled.p`
  text-align: center;
  margin-top: 1rem;
  color: ${(props: { type: string }) => (props.type === 'error' ? 'red' : 'green')};
`;

export default function UserSettingsPage() {
  const { data: session, update, status } = useSession();
  const router = useRouter();
  const [nickname, setNickname] = useState(session?.user?.name || '');
  const [grade, setGrade] = useState(session?.user?.grade || 1);
  const [className, setClassName] = useState(session?.user?.class || 1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: string } | null>(null);

  useEffect(() => {
    if (status === 'loading') {
      return;
    }

    if (status === 'authenticated' && session) {
      setNickname(session.user?.name || '');
      setGrade(session.user?.grade || 1);
      setClassName(session.user?.class || 1);
    } else if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [session, status, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await axios.post('/api/user/update-profile', {
        nickname,
        grade,
        class: className,
      });

      if (response.status === 200) {
        // Update session in next-auth client-side
        await update({
          ...session,
          user: {
            ...session?.user,
            name: nickname,
            grade,
            class: className,
            isInitialized: true, // Mark as initialized after first setup
          },
        });
        setMessage({ text: '프로필이 성공적으로 업데이트되었습니다!', type: 'success' });
      } else {
        setMessage({ text: '프로필 업데이트에 실패했습니다.', type: 'error' });
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
      setMessage({ text: '프로필 업데이트 중 오류가 발생했습니다.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (!session) {
    return <SettingsContainer><Title>로그인 필요</Title><p>프로필 설정을 보려면 로그인해주세요.</p></SettingsContainer>;
  }

  return (
    <SettingsContainer>
      <Title>유저 설정</Title>
      <Form onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="nickname">닉네임:</Label>
          <Input
            id="nickname"
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="grade">학년:</Label>
          <Input
            id="grade"
            type="number"
            value={grade === null || isNaN(grade) ? '' : grade}
            onChange={(e) => setGrade(e.target.value ? parseInt(e.target.value, 10) : 1)}
            min="1"
            max="6" // Assuming max 6 grades for elementary/middle school
            required
          />
        </div>
        <div>
          <Label htmlFor="class">반:</Label>
          <Input
            id="class"
            type="number"
            value={className === null || isNaN(className) ? '' : className}
            onChange={(e) => setClassName(e.target.value ? parseInt(e.target.value, 10) : 1)}
            min="1"
            max="4" // Assuming max 4 classes
            required
          />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? '저장 중...' : '프로필 업데이트'}
        </Button>
      </Form>
      {message && <Message type={message.type}>{message.text}</Message>}
    </SettingsContainer>
  );
}
