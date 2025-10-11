'use client';

import styled from '@emotion/styled';

const Container = styled.div`
  max-width: var(--max-width);
  margin: 2rem auto;
  padding: 1.5rem;
`;

type Props = {
    children?: React.ReactNode;
};

export default function Layout({ children }: Props) {
    return <Container>{children}</Container>;
}
