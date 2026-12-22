import { t, taskGuide, generated, taskName, projectText, requirementName, technology } from "../i18n";
import { Modal, projectTypeLabel } from "../components/UI";
import { isGitHubRepo, statusLabels } from "../utils/project";
import {
  CheckCircle2,
  Clock3,
  Code2,
  ExternalLink,
  Eye,
  GitBranch,
  GitCompareArrows,
  Layers,
  ListChecks,
  Plus,
  Target,
  UsersRound,
} from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { PageHeading } from "../components/UI";
import { useApp } from "../store/AppContext";
import type { Project, RequirementPriority } from "../types";
import { getProjectProgress } from "../utils/project";

const priorityLabels: Record<RequirementPriority, string> = {
  must: "Phải có",
  should: "Nên có",
  could: "Có thể có",
  wont: "Chưa làm",
};

export function PublicProjectDetailPage() {
  const { projectId } = useParams();
  const { state, publicProjects, updateProject, selectProject } = useApp();
  const navigate = useNavigate();
  const [pickTargetOpen, setPickTargetOpen] = useState(false);

  const project = publicProjects.find((item) => item.id === projectId);
  if (!project) return <Navigate to="/projects/public" replace />;

  const progress = getProjectProgress(project);

  const compareWithProject = (targetProject: Project, destination: "requirements" | "technology" = "requirements") => {
    updateProject(targetProject.id, { referenceProjectId: project.id });
    selectProject(targetProject.id);
    navigate(`/projects/${targetProject.id}/${destination}`);
  };

  const handleCompareClick = () => {
    const targets = state.projects.filter(item => item.id !== project.id);
    if (targets.length === 0) {
      navigate(`/projects/new?ref=${project.id}`);
      return;
    }
    if (targets.length === 1) {
      compareWithProject(targets[0], "requirements");
      return;
    }
    setPickTargetOpen(true);
  };

  return (
    <main className="standalone-page page-container">
      <div className="public-readonly-banner" role="status">
        <Eye size={18} />
        <strong>{t("Dự án công khai")}</strong>
      </div>

      <PageHeading
        title={projectText(project, project.name)}
        actions={
          <div className="heading-actions">
            <button
              className="button secondary small-btn"
              type="button"
              onClick={() => navigate(`/projects/new?ref=${project.id}`)}
            >
              <Plus size={16} /> {t("Tạo dự án mới từ mẫu này")}
            </button>
            {(project.status === "completed" || project.verified) && <button className="button primary small-btn" type="button" onClick={handleCompareClick}>
              <GitCompareArrows size={16} /> {t("Đối chiếu với dự án của tôi")}
            </button>}
          </div>
        }
      />

      <section className="result-metrics">
        <div>
          <UsersRound />
          <strong>{generated(project.memberCount)}</strong>
          <span>{t("Quy mô nhóm")}</span>
        </div>
        <div>
          <Clock3 />
          <strong>{generated(project.expectedDuration)}</strong>
          <span>{t("Thời gian thực hiện")}</span>
        </div>
        <div>
          <CheckCircle2 />
          <strong>{progress}%</strong>
          <span>{t("Tiến độ đạt được")}</span>
        </div>
      </section>

      <div className="result-grid">
        <section className="result-card">
          <header>
            <Layers />
            <h2>{t("Bài toán & Kết quả")}</h2>
          </header>
          <h3>{t("Vấn đề giải quyết")}</h3>
          <p>{projectText(project, project.problemStatement)}</p>
          <h3>{t("Mục tiêu")}</h3>
          <p>{projectText(project, project.objective)}</p>
          {project.outcomeSummary && (
            <>
              <h3>{t("Kết quả tham khảo")}</h3>
              <p>{projectText(project, project.outcomeSummary)}</p>
            </>
          )}
          {project.knownSkills.length > 0 && (
            <>
              <h3>{t("Kiến thức ban đầu của nhóm")}</h3>
              <div className="readonly-chip-row">
                {project.knownSkills.map((skill) => (
                  <span className="readonly-chip" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="result-card">
          <header>
            <Code2 />
            <h2>{t("Công nghệ đã chọn")}</h2>
          </header>
          <dl className="technology-summary">
            <div>
              <dt>{t("Frontend")}</dt>
              <dd>{technology(project.technologies.frontend) || t("Không dùng")}</dd>
            </div>
            <div>
              <dt>{t("Backend")}</dt>
              <dd>{technology(project.technologies.backend) || t("Không dùng")}</dd>
            </div>
            <div>
              <dt>{t("Database")}</dt>
              <dd>{technology(project.technologies.database) || t("Không dùng")}</dd>
            </div>
            <div>
              <dt>{t("Hosting")}</dt>
              <dd>{technology(project.technologies.hosting) || t("Không dùng")}</dd>
            </div>
          </dl>
          {project.technologies.note && (
            <p className="public-tech-note">
              <strong>{t("Lý do lựa chọn:")}</strong> {projectText(project, project.technologies.note)}
            </p>
          )}
        </section>

        {(project.githubUrl || project.sourceSummary) && (
          <section className="result-card full source-code-card">
            <header>
              <GitBranch />
              <h2>{t("Mã nguồn dự án")}</h2>
            </header>
            {project.sourceSummary && <p>{projectText(project, project.sourceSummary)}</p>}
            {isGitHubRepo(project.githubUrl) ? (
              <a
                className="button secondary small-btn source-github-btn"
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={15} /> {t("Mở repository trên GitHub")}
              </a>
            ) : (
              <p className="muted-note">
                {t("Dự án mẫu minh họa chưa đính kèm link GitHub ngoài (bạn có thể gắn link GitHub thật khi tạo hoặc chỉnh sửa dự án của mình).")}
              </p>
            )}
          </section>
        )}

        {project.starterRoadmap && project.starterRoadmap.length > 0 && (
          <section className="result-card full">
            <header>
              <GitCompareArrows />
              <h2>{t("Lộ trình & Các bước bắt đầu")}</h2>
            </header>
            <ol className="roadmap-list">
              {project.starterRoadmap.map((step) => (
                <li key={step}>{generated(step)}</li>
              ))}
            </ol>
          </section>
        )}

        <section className="result-card full">
          <header>
            <ListChecks />
            <h2>{t("Yêu cầu cốt lõi & ưu tiên (")}{project.requirements.length})</h2>
          </header>
          <div className="result-list">
            {project.requirements.map((req) => (
              <div key={req.id}>
                <span className="done">
                  <CheckCircle2 />
                </span>
                <div>
                  <strong>
                    {requirementName(req)} <em className={`priority-tag tag-${req.priority}`}>{t(priorityLabels[req.priority])}</em>
                  </strong>
                  {req.description && <p>{projectText(project, req.description)}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="result-card full">
          <header>
            <ListChecks />
            <h2>{t("Công việc mẫu")}</h2>
            <span className="preview-count">{project.tasks.length} {t("việc")}</span>
          </header>
          {!project.tasks.length && <p>{t("Dự án này chưa có công việc mẫu.")}</p>}
          <div className="public-task-list">
            {project.tasks.map((task) => (
              <article className="public-task-item" key={task.id}>
                <div className="public-task-head">
                  <h3>{taskName(task)}</h3>
                  <span className={"public-status " + task.status}>
                    {task.status === "done" ? <CheckCircle2 size={14} /> : <Clock3 size={14} />}
                    {t(statusLabels[task.status])}
                  </span>
                </div>
                {task.howToSteps && task.howToSteps.length > 0 && (
                  <div className="task-guide-block">
                    <strong>{t("Cách thực hiện")}</strong>
                    <ol>
                      {task.howToSteps.map((step) => (
                        <li key={step}>{taskGuide(task, "howToSteps", step)}</li>
                      ))}
                    </ol>
                  </div>
                )}
                {task.acceptanceCriteria && (
                  <p className="task-criteria-line">
                    <strong><Target size={16} /> {t("Tiêu chí hoàn thành")}</strong>{taskGuide(task, "acceptanceCriteria", task.acceptanceCriteria)}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>

      {pickTargetOpen && (
        <Modal labelledBy="compare-pick-title" onDismiss={() => setPickTargetOpen(false)} className="compare-pick-dialog">
            <h2 id="compare-pick-title">{t("Chọn dự án của bạn để đối chiếu")}</h2>
            <p>{t("Dự án công khai “")}{projectText(project, project.name)}{t("” sẽ được mở ở phần Xác định yêu cầu và Chọn công nghệ.")}</p>
            <div className="compare-pick-list">
              {state.projects.filter(item => item.id !== project.id).map((target) => (
                <button
                  key={target.id}
                  type="button"
                  className="compare-pick-item"
                  onClick={() => compareWithProject(target, "requirements")}
                >
                  <strong>{projectText(target, target.name)}</strong>
                  <span>{[t(projectTypeLabel(target.projectType)), projectText(target, target.field)].filter(Boolean).join(", ")}</span>
                </button>
              ))}
            </div>
            <div className="dialog-actions">
              <button className="button secondary" type="button" onClick={() => setPickTargetOpen(false)}>
                {t("Hủy")}
              </button>
            </div>
        </Modal>
      )}
    </main>
  );
}
