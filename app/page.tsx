'use client';

import AuthWrapper from "./componenet/AuthWrapper";
import Layout from "./componenet/Layout";
import Navbar from "./componenet/Navbar";

export default function Home() {
  return (
    <>
      <AuthWrapper>
        <Layout />
      </AuthWrapper>
    </>
  );
}
