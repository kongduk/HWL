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

// Welcome Section component
const WelcomeSection = ({ session }: { session: Session | null }) => {
    return (
        <div style={{ 
            textAlign: 'center', 
            padding: '2rem 0',
            marginBottom: '3rem'
        }}>
            <h1 style={{ 
                fontSize: '2.5rem', 
                margin: '0 0 1rem 0', 
                fontWeight: 'bold',
                color: '#1f2937'
            }}>
                서비스 소개
            </h1>
            <p style={{ 
                fontSize: '1.1rem', 
                margin: '0',
                color: '#6b7280'
            }}>
                환영합니다, {session?.user?.name}님! ({session?.user?.grade}학년 {session?.user?.class}반)
            </p>
        </div>
    );
};

// HomeworkItem component
const HomeworkItem = ({ homework, currentUserId }: { homework: any, currentUserId: string }) => {
    const { mutate: deleteHomework } = useDeleteHomework();
    const isAuthor = homework.authorId === currentUserId;

    return (
        <HomeworkCard>
            <div style={{ 
                padding: '1.5rem',
                border: '1px solid #e1e5e9',
                borderRadius: '8px',
                backgroundColor: '#fff',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease'
            }}>
                <h3 style={{ 
                    margin: '0 0 1rem 0', 
                    color: '#333',
                    fontSize: '1.1rem',
                    fontWeight: '600'
                }}>
                    📝 {homework.title || '숙제 제목'}
                </h3>
                <p style={{ 
                    margin: '0 0 1rem 0', 
                    color: '#666',
                    lineHeight: '1.6'
                }}>
                    {homework.description || homework.content}
                </p>
                
                <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    fontSize: '0.85rem',
                    color: '#888',
                    borderTop: '1px solid #f0f0f0',
                    paddingTop: '1rem'
                }}>
                    <div>
                        <span>👤 {homework.authorName}</span>
                        <span style={{ margin: '0 0.5rem' }}>•</span>
                        <span>🎓 {homework.grade}학년 {homework.class}반</span>
                    </div>
                    <div>
                        📅 {new Date(homework.createdAt).toLocaleDateString()}
                        {homework.deadline && (
                            <span style={{ 
                                marginLeft: '0.5rem',
                                color: new Date(homework.deadline) > new Date() ? '#28a745' : '#dc3545',
                                fontWeight: '500'
                            }}>
                                (마감: {new Date(homework.deadline).toLocaleDateString()})
                            </span>
                        )}
                    </div>
                </div>

                {isAuthor && (
                    <div style={{ 
                        marginTop: '1rem',
                        paddingTop: '1rem',
                        borderTop: '1px solid #f0f0f0',
                        display: 'flex',
                        gap: '0.5rem',
                        justifyContent: 'flex-end'
                    }}>
                        <button style={{
                            padding: '0.4rem 0.8rem',
                            fontSize: '0.85rem',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            backgroundColor: '#fff',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease'
                        }}>
                            ✏️ 수정
                        </button>
                        <button 
                            onClick={() => deleteHomework(homework._id)}
                            style={{
                                padding: '0.4rem 0.8rem',
                                fontSize: '0.85rem',
                                border: '1px solid #dc3545',
                                borderRadius: '4px',
                                backgroundColor: '#dc3545',
                                color: '#fff',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            🗑️ 삭제
                        </button>
                    </div>
                )}
            </div>
        </HomeworkCard>
    );
};


// Main Dashboard Component
export default function HomeworkDashboard({ session }: { session: Session | null }) {
  const [filterGrade, setFilterGrade] = useState<number | null>(null);
  const [filterClass, setFilterClass] = useState<number | null>(null);
  const [showHomeworks, setShowHomeworks] = useState(false); // New state

  // Set initial filter to user's own class
  useEffect(() => {
    if (session?.user) {
      setFilterGrade(session.user.grade ?? null);
      setFilterClass(session.user.class ?? null);
    }
  }, [session]);

  // Modify useGetHomework to be conditional
  const { data: homeworks, isLoading, error } = useGetHomework({
    grade: filterGrade,
    class: filterClass,
    enabled: showHomeworks, // Only fetch when showHomeworks is true
  });

  const handleFilterReset = () => {
    setFilterGrade(null);
    setFilterClass(null);
  }

  const handleCheckHomeworks = () => {
    setShowHomeworks(true);
  }

  return (
    <DashboardContainer>
      <WelcomeSection session={session} />

      {!showHomeworks && (
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <button
            onClick={handleCheckHomeworks}
            style={{
              padding: '1rem 2rem',
              fontSize: '1.2rem',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
              '&:hover': {
                backgroundColor: '#0056b3',
              },
            }}
          >
            숙제 확인하기
          </button>
        </div>
      )}

      {showHomeworks && (
        <>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem'
          }}>
            <h2 style={{ margin: 0, color: '#333' }}>📚 현재 숙제 목록</h2>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: '#666' }}>
                총 {homeworks?.length || 0}개의 숙제
              </span>
              <LoginBtn />
            </div>
          </div>
          <FilterSection>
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

          {isLoading && <p>숙제를 불러오는 중...</p>}
          {error && <p>에러가 발생했습니다: {error.message}</p>}
          <HomeworkListContainer>
            {homeworks && homeworks.map(hw => (
              <HomeworkItem key={hw._id} homework={hw} currentUserId={session?.user?.id ?? ''} />
            ))}
            {homeworks && homeworks.length === 0 && <p>표시할 숙제가 없습니다.</p>}
          </HomeworkListContainer>
        </>
      )}
    </DashboardContainer>
  );
}