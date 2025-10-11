import styled from '@emotion/styled';

export const InitProfileContainer = styled.div`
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
    margin-bottom: 1rem;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  div {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  label {
    font-weight: bold;
    color: var(--foreground);
  }

  input[type="number"] {
    padding: 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--border-radius);
    background-color: var(--input-background);
    color: var(--foreground);
    width: 100%;
  }

  button[type="submit"] {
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
      background-color: var(--border);
      cursor: not-allowed;
    }
  }
`;

export const AuthSection = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1rem;
`;
