import styled from '@emotion/styled';

export const DashboardContainer = styled.div`
  padding: 0;
  background: transparent;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  max-width: 1100px; /* Or a suitable max-width */
  margin: 0 auto; /* Center horizontally */

  h2 {
    color: #333;
    font-size: 1.8rem;
    margin-bottom: 0.5rem;
    font-weight: 600;
  }

  h3 {
    color: #333;
    font-size: 1.4rem;
    margin-bottom: 1rem;
    font-weight: 600;
  }

  p {
    color: #666;
    line-height: 1.6;
  }

  hr {
    border: none;
    border-top: 2px solid #e1e5e9;
    margin: 2rem 0;
  }
`;

export const AuthSection = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1rem;
`;

export const HomeworkFormContainer = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;

  textarea {
    padding: 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--border-radius);
    background-color: var(--input-background);
    color: var(--foreground);
    min-height: 80px;
    resize: vertical;
  }

  button {
    padding: 0.75rem 1.5rem;
    background-color: var(--primary);
    color: var(--primary-foreground);
    border: none;
    border-radius: var(--border-radius);
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover {
      background-color: color-mix(in srgb, var(--primary) 90%, black);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
`;

export const FilterSection = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  border: 1px solid var(--border);

  span {
    font-weight: 600;
    color: #333;
    font-size: 1rem;
  }

  input[type="number"] {
    padding: 0.75rem;
    border: 1px solid var(--border);
    border-radius: 8px;
    background-color: #fff;
    color: #333;
    width: 100px;
    font-size: 0.9rem;
    transition: border-color 0.3s ease;

    &:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 50%, transparent);
    }
  }

  button {
    padding: 0.75rem 1.5rem;
    background-color: var(--primary);
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-weight: 500;
    transition: transform 0.2s ease, box-shadow 0.2s ease;

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px color-mix(in srgb, var(--primary) 50%, transparent);
    }
  }
`;

export const HomeworkListContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const HomeworkCard = styled.div`
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0,0,0,0.15);
  }
`;
