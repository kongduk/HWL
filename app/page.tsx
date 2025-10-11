'use client';

import AuthWrapper from "./componenet/AuthWrapper";
import Layout from "./componenet/Layout";

export default function Home() {
  return (
    <main>
      <Layout>
        <AuthWrapper />
      </Layout>
    </main>
  );
}
