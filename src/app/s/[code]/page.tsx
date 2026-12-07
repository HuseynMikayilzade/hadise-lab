import { notFound } from "next/navigation";
import { ProjectorApp } from "@/components/projector/ProjectorApp";
import { isValidSessionCode } from "@/lib/session-code";
import { EXPERIMENT_IDS, type ExperimentId } from "@/experiments/types";

export default async function ScreenPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ code }, query] = await Promise.all([params, searchParams]);
  const normalized = code.toLowerCase();
  if (!isValidSessionCode(normalized)) notFound();

  const exp = typeof query.exp === "string" && (EXPERIMENT_IDS as readonly string[]).includes(query.exp) ? (query.exp as ExperimentId) : null;
  return <ProjectorApp code={normalized} demo={"demo" in query} admin={"admin" in query} initialExp={exp} />;
}
