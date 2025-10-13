'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import styled from '@emotion/styled';
import { useGetHomework, useDeleteHomework, Homework } from '@/app/hooks/useHomework';
import { useRouter } from 'next/navigation';
import Sidebar from '@/app/componenet/Sidebar';

const ListContainer = styled.div`
  max-width: 1000px;
  margin: 2rem auto;
  padding: 2rem;
  background-color: var(--card-background);
  border-radius: var(--border-radius);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h1`
  text-align: center;
  color: var(--primary);
  margin-bottom: 2rem;
  font-size: 2.5rem;
  font-weight: bold;
`;

const FilterInfo = styled.div`
  background-color: var(--card-background);
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  padding: 1rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  
  p {
    margin: 0;
    color: var(--foreground);
    font-weight: 500;
    
    &.selected {
      color: var(--primary);
      font-weight: 600;
    }
  }
`;

const HomeworkGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
`;

const HomeworkCard = styled.div`
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.08);
  background-color: var(--card-background);
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  h3 {
    margin-top: 0;
    color: var(--primary);
    font-size: 1.25rem;
    margin-bottom: 0.5rem;
  }

  p {
    font-size: 0.95rem;
    color: var(--foreground);
    opacity: 0.8;
    flex-grow: 1;
  }

  small {
    display: block;
    color: var(--foreground);
    opacity: 0.6;
    margin-top: 0.25rem;
    font-size: 0.85rem;
  }

  div {
    margin-top: 1rem;
    display: flex;
    gap: 0.5rem;
    justify-content: flex-end; /* Align buttons to the right */
  }

  button {
    padding: 0.6rem 1rem;
    border: none;
    border-radius: var(--border-radius);
    cursor: pointer;
    font-size: 0.85rem;
    font-weight: 500;
    transition: background-color 0.2s ease, opacity 0.2s ease;

    &.edit {
      background-color: #6c757d; /* Grey for edit */
      color: white;
      &:hover {
        background-color: #5a6268;
      }
    }

    &.delete {
      background-color: #dc3545; /* Red for delete */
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

  const handleGradeClassSelect = (grade: number, classNum: number) => {
    setFilterGrade(grade);
    setFilterClass(classNum);
  };

  const { data: homeworks, isLoading, error, refetch } = useGetHomework({ grade: filterGrade, class: filterClass });
  const { mutate: deleteHomework } = useDeleteHomework();

  if (status === 'loading') {
    return (
      <>
        <Sidebar 
          onGradeClassSelect={handleGradeClassSelect}
          selectedGrade={filterGrade}
          selectedClass={filterClass}
        />
        <ListContainer><Title>로딩 중...</Title></ListContainer>
      </>
    );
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

  const handleEditClick = (id: string) => {
    router.push(`/homework/edit/${id}`);
  };

  return (
    <>
      <Sidebar 
        onGradeClassSelect={handleGradeClassSelect}
        selectedGrade={filterGrade}
        selectedClass={filterClass}
      />
      <ListContainer>
        <Title>숙제 확인하기</Title>

        <FilterInfo>
          {filterGrade && filterClass ? (
            <p className="selected">
              현재 선택: {filterGrade}학년 {filterClass}반
            </p>
          ) : (
            <p>사이드바에서 학년과 반을 선택해주세요</p>
          )}
        </FilterInfo>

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
                <button onClick={() => handleEditClick(homework._id)} className="edit">수정</button>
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
