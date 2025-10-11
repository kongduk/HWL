'use client';

import { useState, useEffect } from 'react';
import { useGetHomework, useCreateHomework, useUpdateHomework, useDeleteHomework } from '@/app/hooks/useHomework'; // Re-enabled
import LoginBtn from '@/app/util/LoginBtn';
import {
  DashboardContainer,
  AuthSection,
  HomeworkFormContainer,
  FilterSection,
  HomeworkListContainer,
  HomeworkCard,
} from './HomeworkDashboard.styles';
import { Session } from 'next-auth'; // Import Session type
import { useUserStore } from '@/app/store/user'; // Import Zustand store

// HomeworkForm component
const HomeworkForm = () => {
    const [content, setContent] = useState('');
    const { mutate: createHomework, isPending } = useCreateHomework();
    const session = useUserStore((state) => state.session); // Get session from Zustand

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) return;
        createHomework(content, {
            onSuccess: () => {
                setContent('');
            }
        });
    };

    return (
        <HomeworkFormContainer onSubmit={handleSubmit}>
            <textarea 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="새 숙제를 등록하세요..."
                disabled={isPending}
            />
            <button type="submit" disabled={isPending}>{isPending ? '등록 중...' : '숙제 등록'}</button>
        </HomeworkFormContainer>
    );
};

// HomeworkItem component
const HomeworkItem = ({ homework, currentUserId }: { homework: any, currentUserId: string }) => {
    const { mutate: deleteHomework } = useDeleteHomework();
    // State for editing would go here

    const isAuthor = homework.authorId === currentUserId;

    return (
        <HomeworkCard>
            <p>{homework.content}</p>
            <small>{homework.authorName} - {homework.grade}학년 {homework.class}반</small>
            <small>{new Date(homework.createdAt).toLocaleString()}</small>
            {isAuthor && (
                <div>
                    <button>수정</button>
                    <button onClick={() => deleteHomework(homework._id)}>삭제</button>
                </div>
            )}
        </HomeworkCard>
    );
};


// Main Dashboard Component
export default function HomeworkDashboard({ session }: { session: Session | null }) { // Accept session as prop
  const [filterGrade, setFilterGrade] = useState<number | null>(null);
  const [filterClass, setFilterClass] = useState<number | null>(null);

  // Set initial filter to user's own class
  useEffect(() => {
    if (session?.user) {
      setFilterGrade(session.user.grade ?? null);
      setFilterClass(session.user.class ?? null);
    }
  }, [session]);

  const { data: homeworks, isLoading, error } = useGetHomework({ grade: filterGrade, class: filterClass }); // Re-enabled

  const handleFilterReset = () => {
    setFilterGrade(null);
    setFilterClass(null);
  }

  return (
    <DashboardContainer>
      <AuthSection>
        <LoginBtn />
      </AuthSection>
      <h2>숙제 대시보드</h2>
      <p>환영합니다, {session?.user?.name}님! ({session?.user?.grade}학년 {session?.user?.class}반)</p>
      
      <HomeworkForm /> {/* Re-enabled */}

      <hr />

      <h3>숙제 목록</h3>
      <FilterSection> {/* Re-enabled */}
        <span>필터: </span>
        <input 
            type="number" 
            placeholder="학년"
            value={filterGrade ?? ''}
            onChange={(e) => setFilterGrade(e.target.value ? parseInt(e.target.value) : null)}
        />
        <input 
            type="number" 
            placeholder="반"
            value={filterClass ?? ''}
            onChange={(e) => setFilterClass(e.target.value ? parseInt(e.target.value) : null)}
        />
        <button onClick={handleFilterReset}>전체 보기</button>
      </FilterSection>

      {isLoading && <p>숙제를 불러오는 중...</p>} {/* Re-enabled */}
      {error && <p>에러가 발생했습니다: {error.message}</p>} {/* Re-enabled */}
      <HomeworkListContainer> {/* Re-enabled */}
        {homeworks && homeworks.map(hw => (
          <HomeworkItem key={hw._id} homework={hw} currentUserId={session?.user?.id ?? ''} />
        ))}
        {homeworks && homeworks.length === 0 && <p>표시할 숙제가 없습니다.</p>}
      </HomeworkListContainer>
    </DashboardContainer>
  );
}