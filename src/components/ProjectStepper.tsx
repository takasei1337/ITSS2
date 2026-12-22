import { t } from "../i18n";
import { DropdownSelect } from "./UI";
import { Check, Lock } from "lucide-react";
import { canViewResult } from "../utils/project";
import { Link, useNavigate } from "react-router-dom";
import type { Project, ScreenId } from "../types";

const steps: Array<{ id: ScreenId; label: string; path: string }> = [
  { id: "S02", label: "Khởi tạo", path: "setup" },
  { id: "S03", label: "Yêu cầu", path: "requirements" },
  { id: "S04", label: "Công nghệ", path: "technology" },
  { id: "S05", label: "Kế hoạch", path: "planning" },
  { id: "S06", label: "Tiến độ", path: "progress" },
  { id: "S07", label: "Hoàn thiện", path: "review" },
  { id: "S08", label: "Kết quả", path: "result" },
];

export function ProjectStepper({ project, current }: { project?: Project; current: ScreenId }) {
  const navigate = useNavigate();
  const currentIndex = steps.findIndex((step) => step.id === current);
  const ready = project && canViewResult(project);
  const filled = project && {
    S02: true,
    S03: project.requirements.length > 0 && !project.deferred?.S03,
    S04: !!(project.technologies.frontend && project.technologies.hosting) && !project.deferred?.S04,
    S05: project.tasks.length > 0,
    S06: project.tasks.length > 0 && project.tasks.every(task => task.status === "done"),
    S07: ready,
    S08: ready && project.currentScreen === "S08",
  };
  return (
    <nav className="project-stepper" aria-label={t("Tiến trình dự án")}>
      <div className="mobile-step-progress">
        <div><span>{t("Bước")} {currentIndex + 1}/{steps.length}</span>{!project && <strong>{t(steps[currentIndex]?.label)}</strong>}</div>
        <div className="progress-track" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={currentIndex + 1}><span style={{ width: `${((currentIndex + 1) / steps.length) * 100}%` }} /></div>
        {project && (
          <DropdownSelect
            className="step-picker"
            size="compact"
            ariaLabel={t("Chuyển bước")}
            minMenuWidth={220}
            value={current}
            onChange={value => {
              const step = steps.find(item => item.id === value);
              if (step) navigate("/projects/" + project.id + "/" + step.path);
            }}
            options={steps.map((step, index) => ({
              value: step.id,
              label: (index + 1) + ". " + t(step.label) + (step.id === "S08" && !ready ? " " + t("(đã khóa)") : ""),
              disabled: step.id === "S08" && !ready,
            }))}
          />
        )}
      </div>
      <ol>
        {steps.map((step, index) => {
          const completed = filled?.[step.id] && step.id !== current;
          const currentStep = index === currentIndex;
          const available = project && (step.id !== "S08" || ready);
          const locked = !available && !currentStep;
          const content = (
            <>
              <span className="step-dot">{completed ? <Check size={15} /> : index + 1}</span>
              <span>{locked && <Lock size={11} aria-hidden="true" />} {t(step.label)}</span>
            </>
          );
          return (
            <li className={`${completed ? "completed" : ""} ${currentStep ? "current" : ""} ${locked ? "locked" : ""}`} key={step.id}>
              {project && !locked && !currentStep ? (
                <Link to={`/projects/${project.id}/${step.path}`}>{content}</Link>
              ) : (
                <span aria-current={currentStep ? "step" : undefined} aria-disabled={locked || undefined}>{content}</span>
              )}
              {locked && project && step.id === "S08" && current !== "S07" && (
                <Link className="step-conditions" to={"/projects/" + project.id + "/review"}>{t("Xem điều kiện")}</Link>
              )}
            </li>
          );
        })}
      </ol>
      {project && current !== "S02" && (project.deferred?.S03 || project.deferred?.S04) && (
        <div className="deferred-links">{t("Bổ sung sau")}
          {project.deferred.S03 && <Link to={"/projects/" + project.id + "/requirements"}>{t("Yêu cầu")}</Link>}
          {project.deferred.S04 && <Link to={"/projects/" + project.id + "/technology"}>{t("Công nghệ")}</Link>}
        </div>
      )}
    </nav>
  );
}
