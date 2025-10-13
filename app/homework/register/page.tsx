'use client';

import styled from '@emotion/styled';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

const RegisterContainer = styled.div`
  max-width: 800px;
  margin: 2rem auto;
  padding: 2rem;
  background-color: var(--card-background);
  border-radius: var(--border-radius);
  margin: 2rem auto 0 auto;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h1`
  text-align: center;
  color: var(--primary);
  margin-bottom: 2rem;
  font-size: 2rem;
  font-weight: bold;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const Label = styled.label`
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: var(--foreground);
  display: block;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  font-size: 1rem;
  width: 100%;
  background-color: var(--input-background);
  color: var(--foreground);
  
  &:focus {
    border-color: var(--primary);
    outline: none;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
  }
  
  &::placeholder {
    color: var(--foreground);
    opacity: 0.7;
  }
`;

const Textarea = styled.textarea`
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  font-size: 1rem;
  min-height: 100px;
  width: 100%;
  resize: vertical;
  background-color: var(--input-background);
  color: var(--foreground);
  
  &:focus {
    border-color: var(--primary);
    outline: none;
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
  }
  
  &::placeholder {
    color: var(--foreground);
    opacity: 0.7;
  }
`;

const CheckboxContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: fit-content;
`;

const CheckboxInput = styled(Input)`
  width: auto;
  margin: 0;
  flex-shrink: 0;
`;

const Button = styled.button`
  padding: 1rem 2rem;
  background-color: var(--primary);
  color: var(--primary-foreground);
  border: none;
  border-radius: var(--border-radius);
  font-size: 1.1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-top: 1rem;
  
  &:hover {
    opacity: 0.8;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const Message = styled.p`
  text-align: center;
  margin-top: 1rem;
  color: ${(props: { type: string }) => (props.type === 'error' ? 'red' : 'green')};
`;

const StyledSelect = styled.select`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  font-size: 1rem;
  width: 100%;
  background-color: white;
  appearance: none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23374151' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 0.65em auto;

  &:focus {
    border-color: #3b82f6;
    outline: none;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.5);
  }
`;

const SelectGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
`;

const PublicOptionsContainer = styled.div`
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
  margin-top: 1rem;
`;

export default function HomeworkRegisterPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [grade, setGrade] = useState(session?.user?.grade || 1);
  const [className, setClassName] = useState(session?.user?.class || 1);
  const [isPublic, setIsPublic] = useState(false);
  const [deadlineMonth, setDeadlineMonth] = useState<number | ''>(new Date().getMonth() + 1);
  const [deadlineDay, setDeadlineDay] = useState<number | ''>(new Date().getDate());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: string } | null>(null);

  if (status === 'loading') {
    return (
      <>
        <RegisterContainer><Title>로딩 중...</Title></RegisterContainer>
      </>
    );
  }

  if (!session) {
    router.push('/');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // --- Deadline Validation ---
    if (!deadlineMonth || !deadlineDay) {
      setMessage({ text: '마감일 (월, 일)을 모두 입력해주세요.', type: 'error' });
      setLoading(false);
      return;
    }

    const currentYear = new Date().getFullYear();
    const inputDeadline = new Date(currentYear, deadlineMonth - 1, deadlineDay);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (inputDeadline < today) {
      setMessage({ text: '마감일은 오늘보다 이전일 수 없습니다.', type: 'error' });
      setLoading(false);
      return;
    }
    // --- End Deadline Validation ---

    const homeworkData = {
      title,
      description,
      grade: isPublic ? grade : session.user?.grade,
      class: isPublic ? className : session.user?.class,
      isPublic,
      deadline: inputDeadline.toISOString(),
    };

    try {
      const response = await axios.post('/api/homework', homeworkData);

      if (response.status === 200) {
        setMessage({ text: '숙제가 성공적으로 등록되었습니다!', type: 'success' });
        setTitle('');
        setDescription('');
        setDeadlineMonth(new Date().getMonth() + 1);
        setDeadlineDay(new Date().getDate());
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
    <>
      <RegisterContainer>
        <Title>숙제 만들기</Title>
      <Form onSubmit={handleSubmit}>
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#374151', marginBottom: '0.5rem' }}>숙제</h2>
          <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>
            숙제를 설정합니다. 숙제를 적어주세요!
          </p>
          <Label htmlFor="title">숙제를 적어주세요</Label>
          <Input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="숙제를 적어주세요"
            required
          />
        </div>
        <div>
          <Label htmlFor="description">숙제의 설명을 적어주세요</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="설명을 입력해주세요"
            required
          />
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <Label htmlFor="deadline-month">월</Label>
            <Input
              id="deadline-month"
              type="number"
              value={deadlineMonth}
              onChange={(e) => setDeadlineMonth(parseInt(e.target.value, 10) || '')}
              placeholder="마감일의 월을 적어주세요."
              min="1"
              max="12"
            />
          </div>
          <div style={{ flex: 1 }}>
            <Label htmlFor="deadline-day">일</Label>
            <Input
              id="deadline-day"
              type="number"
              value={deadlineDay}
              onChange={(e) => setDeadlineDay(parseInt(e.target.value, 10) || '')}
              placeholder="마감일의 일을 적어주세요."
              min="1"
              max="31"
            />
          </div>
        </div>
        <CheckboxContainer>
          <CheckboxInput
            id="isPublic"
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
          />
          <Label htmlFor="isPublic">전체 공개 (체크 해제 시 자신의 반에만 등록)</Label>
        </CheckboxContainer>
        {isPublic && (
          <PublicOptionsContainer>
            <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>
              숙제를 공개할 학년과 반을 선택해주세요.
            </p>
            <SelectGroup>
              <div style={{ flex: 1 }}>
                <Label htmlFor="grade">학년</Label>
                <StyledSelect
                  id="grade"
                  value={grade}
                  onChange={(e) => setGrade(parseInt(e.target.value, 10))}
                >
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </StyledSelect>
              </div>
              <div style={{ flex: 1 }}>
                <Label htmlFor="class">반</Label>
                <StyledSelect
                  id="class"
                  value={className}
                  onChange={(e) => setClassName(parseInt(e.target.value, 10))}
                >
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                </StyledSelect>
              </div>
            </SelectGroup>
          </PublicOptionsContainer>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? '등록 중...' : '만들기'}
        </Button>
      </Form>
      {message && <Message type={message.type}>{message.text}</Message>}
      </RegisterContainer>
    </>
  );
}
