'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import styled from '@emotion/styled';
import { useGetHomework, useDeleteHomework } from '@/app/hooks/useHomework';
import { useRouter } from 'next/navigation';

const ListContainer = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem;
  background-color: #fff;
`;

const Title = styled.h1`
  text-align: center;
  color: #1f2937;
  margin-bottom: 2rem;
  font-size: 2rem;
  font-weight: bold;
`;

const SearchContainer = styled.div`
  background-color: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const FilterSection = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;

  input[type="number"] {
    padding: 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 4px;
    width: 120px;
    font-size: 1rem;
    
    &:focus {
      outline: none;
      border-color: #3b82f6;
    }
    
    &::placeholder {
      color: #9ca3af;
    }
  }

  button {
    padding: 0.75rem 1.5rem;
    background-color: #3b82f6;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    
    &:hover {
      background-color: #2563eb;
    }
  }
`;

const HomeworkGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const HomeworkCard = styled.div`
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  background-color: #f9f9f9;

  h3 {
    margin-top: 0;
    color: #007bff;
  }

  p {
    font-size: 0.9rem;
    color: #555;
  }

  small {
    display: block;
    color: #888;
    margin-top: 0.5rem;
  }

  div {
    margin-top: 1rem;
    display: flex;
    gap: 0.5rem;
  }

  button {
    padding: 0.4rem 0.8rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 0.8rem;

    &.edit {
      background-color: #ffc107;
      color: white;
      &:hover {
        background-color: #e0a800;
      }
    }

    &.delete {
      background-color: #dc3545;
      color: white;
      &:hover {
        background-color: #c82333;
      }
    }
  }
`;

export default function HomeworkListPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [filterGrade, setFilterGrade] = useState<number | null>(null);
  const [filterClass, setFilterClass] = useState<number | null>(null);

  useEffect(() => {
    if (session?.user) {
      setFilterGrade(session.user.grade ?? null);
      setFilterClass(session.user.class ?? null);
    }
  }, [session]);

  const { data: homeworks, isLoading, error, refetch } = useGetHomework({ grade: filterGrade, class: filterClass });
  const { mutate: deleteHomework } = useDeleteHomework();

  if (status === 'loading') {
    return <ListContainer><Title>로딩 중...</Title></ListContainer>;
  }

  if (!session) {
    router.push('/');
    return null;
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('정말로 이 숙제를 삭제하시겠습니까?')) {
      deleteHomework(id, {
        onSuccess: () => {
          refetch(); // Refetch homeworks after successful deletion
        },
      });
    }
  };

  return (
    <>
      <ListContainer>
        <Title>숙제 확인하기</Title>

      <SearchContainer>
        <FilterSection>
          <input
            type="number"
            placeholder="학년을 입력해주세요"
            value={filterGrade ?? ''}
            onChange={(e) => setFilterGrade(e.target.value ? parseInt(e.target.value) : null)}
            min="1"
            max="3"
          />
          <input
            type="number"
            placeholder="반을 입력해주세요"
            value={filterClass ?? ''}
            onChange={(e) => setFilterClass(e.target.value ? parseInt(e.target.value) : null)}
            min="1"
            max="4"
          />
          <button onClick={() => { setFilterGrade(null); setFilterClass(null); }}>
            🔍 숙제 확인하기
          </button>
        </FilterSection>
      </SearchContainer>

      {isLoading && <p>숙제를 불러오는 중...</p>}
      {error && <p>에러가 발생했습니다: {error.message}</p>}

      <HomeworkGrid>
        {homeworks?.map((homework) => (
          <HomeworkCard key={homework._id}>
            <h3>{homework.title || homework.content}</h3>
            <p>{homework.description || homework.content}</p>
            <small>등록자: {homework.authorName}</small>
            <small>학년: {homework.grade}반: {homework.class}</small>
            <small>마감일: {homework.deadline ? new Date(homework.deadline).toLocaleDateString() : '없음'}</small>
            <small>등록일: {new Date(homework.createdAt).toLocaleDateString()}</small>
            {session?.user?.id === homework.authorId && (
              <div>
                <button className="edit">수정</button>
                <button className="delete" onClick={() => handleDelete(homework._id)}>삭제</button>
              </div>
            )}
          </HomeworkCard>
        ))}
        {homeworks?.length === 0 && !isLoading && <p>표시할 숙제가 없습니다.</p>}
      </HomeworkGrid>
      </ListContainer>
    </>
  );
}
