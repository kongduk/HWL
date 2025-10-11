'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import styled from '@emotion/styled';
import axios from 'axios';

const RegisterContainer = styled.div`
  max-width: 800px;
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

const Textarea = styled.textarea`
  padding: 0.8rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
  min-height: 100px;
  &:focus {
    border-color: #007bff;
    outline: none;
  }
`;

const CheckboxContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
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

export default function HomeworkRegisterPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [grade, setGrade] = useState(session?.user?.grade || 1);
  const [className, setClassName] = useState(session?.user?.class || 1);
  const [isPublic, setIsPublic] = useState(false);
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: string } | null>(null);

  if (status === 'loading') {
    return <RegisterContainer><Title>로딩 중...</Title></RegisterContainer>;
  }

  if (!session) {
    router.push('/'); // Redirect to home if not logged in
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    console.log('Client-side: handleSubmit triggered!'); // Added basic logging
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const homeworkData = {
      title,
      description,
      grade: isPublic ? grade : session.user?.grade,
      class: isPublic ? className : session.user?.class,
      isPublic,
      deadline: deadline ? new Date(deadline).toISOString() : undefined,
    };

    console.log('Client-side: Sending homework data:', homeworkData); // Added client-side logging

    try {
      const response = await axios.post('/api/homework', homeworkData);

      if (response.status === 200) {
        setMessage({ text: '숙제가 성공적으로 등록되었습니다!', type: 'success' });
        setTitle('');
        setDescription('');
        setDeadline('');
        setIsPublic(false);
      } else {
        setMessage({ text: '숙제 등록에 실패했습니다.', type: 'error' });
      }
    } catch (error) {
      console.error('Failed to register homework:', error);
      setMessage({ text: '숙제 등록 중 오류가 발생했습니다.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <RegisterContainer>
      <Title>숙제 등록</Title>
      <Form onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="title">제목:</Label>
          <Input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="description">설명:</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
        <CheckboxContainer>
          <Input
            id="isPublic"
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
          />
          <Label htmlFor="isPublic">전체 공개 (체크 해제 시 자신의 반에만 등록)</Label>
        </CheckboxContainer>
        {isPublic && (
          <>
            <div>
              <Label htmlFor="grade">학년:</Label>
              <Input
                id="grade"
                type="number"
                value={grade}
                onChange={(e) => setGrade(parseInt(e.target.value, 10))}
                min="1"
                max="6"
                required
              />
            </div>
            <div>
              <Label htmlFor="class">반:</Label>
              <Input
                id="class"
                type="number"
                value={className}
                onChange={(e) => setClassName(parseInt(e.target.value, 10))}
                min="1"
                max="4"
                required
              />
            </div>
          </>
        )}
        <div>
          <Label htmlFor="deadline">마감일:</Label>
          <Input
            id="deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? '등록 중...' : '숙제 등록'}
        </Button>
      </Form>
      {message && <Message type={message.type}>{message.text}</Message>}
    </RegisterContainer>
  );
}
