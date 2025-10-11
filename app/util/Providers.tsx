'use client';

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { SessionProvider } from "next-auth/react";
// import { RecoilRoot } from "recoil"; // Removed
import React from "react";

type Props = {
  children?: React.ReactNode;
};

export default function Providers({ children }: Props) {
  const [queryClient] = React.useState(() => new QueryClient());

  return (
    <SessionProvider>
      {/* <RecoilRoot> */}
        <QueryClientProvider client={queryClient}>
          {children}
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
      {/* </RecoilRoot> */}
    </SessionProvider>
  );
}
