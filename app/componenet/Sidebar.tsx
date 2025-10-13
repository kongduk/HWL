'use client';

import { useState, useRef } from 'react';
import styled from '@emotion/styled';

const SidebarContainer = styled.div`
  position: fixed;
  left: 0;
  top: 80px;
  width: 200px;
  height: calc(100vh - 80px);
  background-color: var(--card-background);
  border-right: 1px solid var(--border);
  padding: 1rem;
  z-index: 100;
`;

const GradeSection = styled.div`
  margin-bottom: 2rem;
`;

const GradeTitle = styled.h3`
  color: var(--primary);
  margin-bottom: 1rem;
  font-size: 1.1rem;
  font-weight: 600;
`;

const GradeItem = styled.div`
  position: relative;
  margin-bottom: 0.5rem;
  padding-bottom: 0.5rem;
`;

const GradeButton = styled.button`
  width: 100%;
  padding: 0.75rem;
  background-color: var(--input-background);
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  color: var(--foreground);
  cursor: pointer;
  text-align: left;
  font-weight: 500;
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--primary);
    color: var(--primary-foreground);
  }

  &.active {
    background-color: var(--primary);
    color: var(--primary-foreground);
  }
`;

const ClassDropdown = styled.div<{ isOpen: boolean }>`
  position: absolute;
  left: calc(100% + 5px);
  top: 0;
  background-color: var(--card-background);
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  min-width: 120px;
  display: ${props => props.isOpen ? 'block' : 'none'};
  z-index: 200;
`;

const ClassItem = styled.button`
  width: 100%;
  padding: 0.5rem 0.75rem;
  background-color: transparent;
  border: none;
  color: var(--foreground);
  cursor: pointer;
  text-align: left;
  font-size: 0.9rem;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: var(--primary);
    color: var(--primary-foreground);
  }

  &:first-of-type {
    border-top-left-radius: var(--border-radius);
    border-top-right-radius: var(--border-radius);
  }

  &:last-of-type {
    border-bottom-left-radius: var(--border-radius);
    border-bottom-right-radius: var(--border-radius);
  }
`;

interface SidebarProps {
  onGradeClassSelect: (grade: number, classNum: number) => void;
  selectedGrade?: number | null;
  selectedClass?: number | null;
}

export default function Sidebar({ onGradeClassSelect, selectedGrade, selectedClass }: SidebarProps) {
  const [openGrade, setOpenGrade] = useState<number | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const grades = [1, 2, 3];
  const classes = [1, 2, 3, 4];

  const handleGradeHover = (grade: number) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setOpenGrade(grade);
  };

  const handleGradeLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setOpenGrade(null);
    }, 200);
  };

  const handleClassDropdownEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  const handleClassDropdownLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setOpenGrade(null);
    }, 200);
  };

  const handleClassClick = (grade: number, classNum: number) => {
    onGradeClassSelect(grade, classNum);
    setOpenGrade(null);
  };

  const handleAllPublicClick = () => {
    onGradeClassSelect(0, 0);
    setOpenGrade(null);
  };

  return (
    <SidebarContainer>
      <GradeSection>
        <GradeTitle>학년/반 선택</GradeTitle>
        <GradeItem>
          <GradeButton
            onClick={handleAllPublicClick}
            className={selectedGrade === 0 && selectedClass === 0 ? 'active' : ''}
          >
            전체
          </GradeButton>
        </GradeItem>

        {grades.map((grade) => (
          <GradeItem
            key={grade}
            onMouseEnter={() => handleGradeHover(grade)}
            onMouseLeave={handleGradeLeave}
          >
            <GradeButton
              className={selectedGrade === grade && selectedClass !== 0 ? 'active' : ''} // Adjust active state
            >
              {grade}학년
            </GradeButton>
            <ClassDropdown
              isOpen={openGrade === grade}
              onMouseEnter={handleClassDropdownEnter}
              onMouseLeave={handleClassDropdownLeave}
            >
              {classes.map((classNum) => (
                <ClassItem
                  key={classNum}
                  onClick={() => handleClassClick(grade, classNum)}
                >
                  {classNum}반
                </ClassItem>
              ))}
            </ClassDropdown>
          </GradeItem>
        ))}
      </GradeSection>
    </SidebarContainer>
  );
}
