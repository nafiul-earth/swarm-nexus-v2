"use client";

import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Edit3 } from "lucide-react";
import { useStore } from "@/lib/store";
import PageHeader from "@/components/PageHeader";
import ProcessStudio from "@/components/ProcessStudio";
import VersionHistory from "@/components/VersionHistory";

export default function ProcessStudioPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id as string;
  const process = useStore((s) => s.processes.find((p) => p.id === id));

  if (!process) {
    if (typeof window !== "undefined") notFound();
    return null;
  }

  return (
    <>
      <PageHeader
        eyebrow={`${process.domain} · Studio`}
        title={process.name}
        subtitle="Connect goals, policies, knowledge and KPIs to the workers that act on them. Click any item to focus its connections."
        right={
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <VersionHistory process={process} />
            <Link
              href={`/processes/${process.id}`}
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink hover:border-accent/40"
            >
              <Edit3 className="w-3 h-3" />
              List view
            </Link>
            <Link
              href="/processes"
              className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink hover:border-accent/40"
            >
              <ArrowLeft className="w-3 h-3" />
              All processes
            </Link>
          </div>
        }
      />
      <div className="p-6 max-w-[1500px]">
        <ProcessStudio process={process} />
      </div>
    </>
  );
}
