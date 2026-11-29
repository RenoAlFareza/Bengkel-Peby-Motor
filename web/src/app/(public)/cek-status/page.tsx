import React from "react";
import { CekStatusClient } from "@/components/public/CekStatusClient";

export const dynamic = "force-dynamic";

export default async function CekStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  return <CekStatusClient initialQuery={sp.q || "PM-DPK-20261129-004"} />;
}
