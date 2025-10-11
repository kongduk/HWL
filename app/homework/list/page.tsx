'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import styled from '@emotion/styled';
import { useGetHomework, useDeleteHomework } from '@/app/hooks/useHomework';
import { useRouter } from 'next/navigation';

const ListContainer = styled.div`
  max-width: 1000px;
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

const FilterSection = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  align-items: center;

  label {
    font-weight: bold;
  }

  select,
  input[type="number"] {
    padding: 0.5rem;
    border: 1px solid #ccc;
    border-radius: 4px;
  }

  button {
    padding: 0.5rem 1rem;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    &:hover {
      background-color: #0056b3;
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
    <ListContainer>
      <Title>숙제 확인</Title>

      <FilterSection>
        <label htmlFor="grade-filter">학년:</label>
        <select
          id="grade-filter"
          value={filterGrade ?? ''}
          onChange={(e) => setFilterGrade(e.target.value ? parseInt(e.target.value) : null)}
        >
          <option value="">전체</option>
          <option value="1">1학년</option>
          <option value="2">2학년</option>
          <option value="3">3학년</option>
        </select>

        <label htmlFor="class-filter">반:</label>
        <input
          id="class-filter"
          type="number"
          value={filterClass ?? ''}
          onChange={(e) => setFilterClass(e.target.value ? parseInt(e.target.value) : null)}
          min="1"
          max="4"
          placeholder="반"
        />
        <button onClick={() => { setFilterGrade(null); setFilterClass(null); }}>필터 초기화</button>
      </FilterSection>

      {isLoading && <p>숙제를 불러오는 중...</p>}
      {error && <p>에러가 발생했습니다: {error.message}</p>}

      <HomeworkGrid>
        {homeworks?.map((homework) => (
          <HomeworkCard key={homework._id}>
            <h3>{homework.title}</h3>
            <p>{homework.description}</p>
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
  );
}
