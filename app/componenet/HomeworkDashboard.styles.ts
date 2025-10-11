import styled from '@emotion/styled';

export const DashboardContainer = styled.div`
  padding: 2rem;
  background-color: var(--card-background);
  border-radius: var(--border-radius);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  h2 {
    color: var(--primary);
    font-size: 1.8rem;
    margin-bottom: 0.5rem;
  }

  p {
    color: var(--foreground);
  }

  hr {
    border: none;
    border-top: 1px solid var(--border);
    margin: 1.5rem 0;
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
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 1rem;

  span {
    font-weight: bold;
    color: var(--foreground);
  }

  input[type="number"] {
    padding: 0.5rem;
    border: 1px solid var(--border);
    border-radius: var(--border-radius);
    background-color: var(--input-background);
    color: var(--foreground);
    width: 80px;
  }

  button {
    padding: 0.5rem 1rem;
    background-color: var(--primary);
    color: var(--primary-foreground);
    border: none;
    border-radius: var(--border-radius);
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover {
      background-color: color-mix(in srgb, var(--primary) 90%, black);
    }
  }
`;

export const HomeworkListContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const HomeworkCard = styled.div`
  border: 1px solid var(--border);
  border-radius: var(--border-radius);
  padding: 1rem;
  background-color: var(--background);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  p {
    font-size: 1.1rem;
    color: var(--foreground);
  }

  small {
    color: var(--foreground);
    opacity: 0.7;
  }

  div {
    display: flex;
    gap: 0.5rem;
    margin-top: 0.5rem;
  }

  button {
    padding: 0.4rem 0.8rem;
    font-size: 0.9rem;
    background-color: var(--primary);
    color: var(--primary-foreground);
    border: none;
    border-radius: var(--border-radius);
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover {
      background-color: color-mix(in srgb, var(--primary) 90%, black);
    }
  }
`;
