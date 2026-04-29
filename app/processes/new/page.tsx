"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ProcessWizard from "@/components/ProcessWizard";
import { SAMPLE_ORGANIZATION } from "@/lib/mockData";

export default function NewProcessPage() {
  return (
    <>
      <PageHeader
        eyebrow={`${SAMPLE_ORGANIZATION.name} · New process`}
        title="Build a new process"
        subtitle="Goals, KPIs, policies, knowledge, workers — added progressively. Simulate before publishing."
        right={
          <Link
            href="/processes"
            className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border text-ink-muted hover:text-ink hover:border-accent/40"
          >
            <ArrowLeft className="w-3 h-3" />
            All processes
          </Link>
        }
      />
      <div className="p-6 max-w-[1400px]">
        <ProcessWizard />
      </div>
    </>
  );
}
