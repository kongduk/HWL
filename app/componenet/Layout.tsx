'use client';

import styled from '@emotion/styled';

const Container = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  min-height: calc(100vh - 80px);
  background-color: white;
`;

type Props = {
    children?: React.ReactNode;
};

export default function Layout({ children }: Props) {
    return <Container>{children}</Container>;
}
