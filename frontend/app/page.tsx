"use client";

import { Providers } from "./providers";
import { IncomeCertificationDemo } from "@/components/IncomeCertificationDemo";

export default function Home() {
  return (
    <Providers>
      <main className="min-h-screen bg-slate-50">
        <IncomeCertificationDemo />
      </main>
    </Providers>
  );
}

