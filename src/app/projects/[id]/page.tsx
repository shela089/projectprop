import { SEED_PROJECTS } from "@/lib/seed";
import { ProjectWorkspaceClient } from "@/components/workspace/ProjectWorkspaceClient";

export function generateStaticParams() {
  return SEED_PROJECTS.map((project) => ({
    id: project.id,
  }));
}

export default async function ProjectWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectWorkspaceClient id={id} />;
}
