import { PROCESS_IDS } from "@/lib/staticIds";

export function generateStaticParams() {
  return PROCESS_IDS.map((id) => ({ id }));
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
