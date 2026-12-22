import type { ReactNode } from "react";
import { useEffect } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useApp } from "../store/AppContext";
import type { ScreenId } from "../types";
import { canViewResult } from "../utils/project";
import { ProjectStepper } from "./ProjectStepper";

export function ProjectPage({ screen, children }: { screen: ScreenId; children: (projectId: string) => ReactNode }) {
  const { projectId } = useParams();
  const { state, selectProject } = useApp();
  const project = state.projects.find((item) => item.id === projectId);

  useEffect(() => {
    if (projectId && project && (screen !== "S08" || canViewResult(project))) {
      selectProject(projectId, screen);
    }
  }, [projectId, screen]);

  if (!projectId || !project) return <Navigate to="/projects" replace />;

  if (screen === "S08" && !canViewResult(project)) return <Navigate to={"/projects/" + project.id + "/review"} replace />;

  return (
    <main className="project-main">
      <ProjectStepper project={project} current={screen} />
      <div className="page-container">{children(projectId)}</div>
    </main>
  );
}
