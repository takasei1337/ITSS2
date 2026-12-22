import { Modal, projectTypeLabel } from "../components/UI";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  Clock3,
  Code2,
  ExternalLink,
  Eye,
  Filter,
  FolderOpen,
  GitCompareArrows,
  Globe,
  Lock,
  Search,
  ShieldCheck,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { DropdownSelect, EmptyState, PageHeading } from "../components/UI";
import { useApp } from "../store/AppContext";
import type { Project, ProjectStatus } from "../types";
import { getProjectDisplayStatus, getProjectProgress, isGitHubRepo, searchText } from "../utils/project";

const statusLabels: Record<ProjectStatus, string> = {
  setup: "Đang thiết lập",
  in_progress: "Đang thực hiện",
  blocked: "Có vướng mắc",
  review: "Cần kiểm tra",
  completed: "Hoàn thành",
};

const routeByScreen = {
  S02: "setup",
  S03: "requirements",
  S04: "technology",
  S05: "planning",
  S06: "progress",
  S07: "review",
  S08: "result",
} as const;

const stepLabels = {
  S02: "Khởi tạo dự án",
  S03: "Xác định yêu cầu",
  S04: "Chọn công nghệ",
  S05: "Kế hoạch và phân công",
  S06: "Tiến độ dự án",
  S07: "Kiểm tra hoàn thiện",
  S08: "Kết quả dự án",
} as const;

function ProjectCard({
  project,
  onOpen,
  onDelete,
  onTogglePublic,
}: {
  project: Project;
  onOpen: () => void;
  onDelete: () => void;
  onTogglePublic: () => void;
}) {
  const progress = getProjectProgress(project);
  const displayStatus = getProjectDisplayStatus(project);
  const technologies = [
    ...new Set([project.technologies.frontend, project.technologies.backend, project.technologies.database].filter(Boolean)),
  ].join(" + ");

  return (
    <article className="project-card">
      <div className="project-card-top">
        <span className={`status-badge status-${displayStatus}`}>
          {displayStatus === "completed" ? <CheckCircle2 size={14} /> : <CircleDashed size={14} />}
          {statusLabels[displayStatus]}
        </span>
        <div className="card-top-actions">
          <button
            className={`visibility-pill ${project.isPublic ? "public" : "private"}`}
            type="button"
            onClick={onTogglePublic}
            title={project.isPublic ? "Đang công khai - bấm để chuyển về riêng tư" : "Đang riêng tư - bấm để công khai"}
          >
            {project.isPublic ? <Globe size={13} /> : <Lock size={13} />}
            {project.isPublic ? "Công khai" : "Riêng tư"}
          </button>
          <button
            className="card-delete"
            type="button"
            aria-label={`Xóa ${project.name}`}
            title="Xóa dự án"
            onClick={onDelete}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
      <button className="project-card-main" type="button" onClick={onOpen}>
        <span className="project-icon">
          <FolderOpen />
        </span>
        <h2>{project.name}</h2>
        <p>{project.description}</p>
        {technologies && (
          <span className="project-technologies">
            <Code2 size={14} /> {technologies}
          </span>
        )}
      </button>
      {isGitHubRepo(project.githubUrl) && (
        <a
          className="project-github-link"
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={13} /> Mã nguồn GitHub
        </a>
      )}
      <div className="project-progress">
        <div>
          <span>Tiến độ</span>
          <strong>{progress}%</strong>
        </div>
        <div className="progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="project-meta">
        <span>
          <Clock3 size={14} /> {project.updatedAt}
        </span>
        <span>
          <UsersRound size={14} /> {[...new Set(project.tasks.map(task => task.assigneeName).filter(Boolean))].join(", ") || "Chưa phân công"}
        </span>
      </div>
      <button className="card-continue" type="button" onClick={onOpen}>
        Tiếp tục tại {stepLabels[project.currentScreen]} <ArrowRight size={16} />
      </button>
    </article>
  );
}

function PublicProjectCard({
  project,
  onView,
  onCompare,
}: {
  project: Project;
  onView: () => void;
  onCompare: () => void;
}) {
  const progress = getProjectProgress(project);
  const displayStatus = getProjectDisplayStatus(project);
  const technologies = [
    ...new Set(
      [
        project.technologies.frontend,
        project.technologies.backend,
        project.technologies.database,
        project.technologies.hosting,
      ].filter(Boolean)
    ),
  ].join(" + ");

  return (
    <article className="project-card public-project-card">
      <div className="project-card-top">
        <span className="public-badge">
          <Eye size={13} /> Chỉ xem
        </span>
        {project.verified ? (
          <span className="verified-badge">
            <ShieldCheck size={13} /> Đã kiểm duyệt
          </span>
        ) : (
          <span className={`status-badge status-${displayStatus}`}>{statusLabels[displayStatus]}</span>
        )}
      </div>
      <button className="project-card-main" type="button" onClick={onView}>
        <span className="project-icon public-icon">
          <Globe size={20} />
        </span>
        <h2>{project.name}</h2>
        <p>{project.description}</p>
        {project.courseName && (
          <span className="public-course-meta">Môn học: {project.courseName}</span>
        )}
        {technologies && (
          <span className="project-technologies">
            <Code2 size={14} /> {technologies}
          </span>
        )}
      </button>
      {isGitHubRepo(project.githubUrl) && (
        <a
          className="project-github-link"
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={13} /> Mã nguồn GitHub
        </a>
      )}
      <div className="project-progress">
        <div>
          <span>Tiến độ tham khảo</span>
          <strong>{progress}%</strong>
        </div>
        <div className="progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="project-meta">
        <span>
          <UsersRound size={14} /> {project.authorGroup || "Nhóm khác"}
        </span>
        <span>
          <Clock3 size={14} /> {project.expectedDuration}
        </span>
      </div>
      <div className="public-card-actions">
        <button className="button secondary small-btn" type="button" onClick={onView}>
          <Eye size={15} /> Xem chi tiết
        </button>
        {(project.status === "completed" || project.verified) && (
          <button className="button primary small-btn" type="button" onClick={onCompare}>
            <GitCompareArrows size={15} /> Đối chiếu
          </button>
        )}
      </div>
    </article>
  );
}

function useProjectSearch(source: Project[]) {
  const { selectProject } = useApp();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | ProjectStatus>("all");

  useEffect(() => {
    selectProject(null);
  }, []);

  const projects = useMemo(() => {
    const term = searchText(query);
    return source.filter(project => {
      if (filter !== "all" && getProjectDisplayStatus(project) !== filter) return false;
      const { frontend, backend, database, hosting } = project.technologies;
      return searchText([project.name, project.description, project.field, frontend, backend, database, hosting]
        .join(" ")).includes(term);
    });
  }, [source, query, filter]);

  const toolbar = (
    <section className="list-toolbar" aria-label="Tìm và lọc dự án">
      <label className="search-field">
        <Search size={18} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm theo tên, mô tả hoặc công nghệ..."
        />
      </label>
      <DropdownSelect
        value={filter}
        onChange={setFilter}
        ariaLabel="Lọc theo trạng thái"
        icon={<Filter size={17} />}
        options={[
          { value: "all", label: "Tất cả trạng thái" },
          ...Object.entries(statusLabels).map(([value, label]) => ({
            value: value as ProjectStatus,
            label,
          })),
        ]}
      />
    </section>
  );
  return { projects, toolbar };
}

export function ProjectListPage() {
  const { state, selectProject, updateProject, deleteProject } = useApp();
  const { projects, toolbar } = useProjectSearch(state.projects);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  if (location.hash === "#public") return <Navigate replace to="/projects/public" />;

  const openProject = (project: Project) => {
    selectProject(project.id);
    navigate(`/projects/${project.id}/${routeByScreen[project.currentScreen]}`);
  };

  return (
    <main className="list-page page-container wide">
      <PageHeading
        title="Dự án của tôi"
        actions={
          <div className="heading-actions">
            <button className="button primary" type="button" onClick={() => navigate("/projects/new")}>
              + Tạo dự án mới
            </button>
          </div>
        }
      />

      {toolbar}

      {projects.length ? (
        <section className="project-grid" aria-label="Danh sách dự án của tôi">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={() => openProject(project)}
              onDelete={() => setDeletingProject(project)}
              onTogglePublic={() => updateProject(project.id, { isPublic: !project.isPublic })}
            />
          ))}
        </section>
      ) : (
        <EmptyState
          icon={<FolderOpen />}
          title="Chưa có dự án phù hợp trong mục Dự án của tôi"
          description="Bạn có thể tạo dự án mới hoặc tham khảo các dự án công khai."
          action={
            <Link className="button secondary" to="/projects/public">
              <Globe size={16} /> Xem dự án công khai
            </Link>
          }
        />
      )}

      {deletingProject && (
        <Modal labelledBy="delete-project-title" onDismiss={() => setDeletingProject(null)}>
            <button
              className="dialog-close"
              type="button"
              aria-label="Đóng"
              onClick={() => setDeletingProject(null)}
            >
              <X />
            </button>
            <span className="dialog-icon warning">
              <Trash2 />
            </span>
            <h2 id="delete-project-title">Xóa dự án?</h2>
            <p>Dự án “{deletingProject.name}” sẽ bị xóa khỏi danh sách Dự án của tôi.</p>
            <div className="dialog-actions">
              <button className="button secondary" type="button" onClick={() => setDeletingProject(null)}>
                Hủy
              </button>
              <button
                className="button danger"
                type="button"
                onClick={() => {
                  deleteProject(deletingProject.id);
                  setDeletingProject(null);
                }}
              >
                Xóa dự án
              </button>
            </div>
        </Modal>
      )}

    </main>
  );
}

export function PublicProjectListPage() {
  const { state, publicProjects, selectProject, updateProject } = useApp();
  const { projects, toolbar } = useProjectSearch(publicProjects);
  const [comparingPublic, setComparingPublic] = useState<Project | null>(null);
  const navigate = useNavigate();

  const startCompareWith = (publicProject: Project) => {
    const targets = state.projects.filter(item => item.id !== publicProject.id);
    if (targets.length === 0) {
      navigate(`/projects/new?ref=${publicProject.id}`);
      return;
    }
    if (targets.length === 1) {
      const target = targets[0];
      updateProject(target.id, { referenceProjectId: publicProject.id });
      selectProject(target.id);
      navigate(`/projects/${target.id}/requirements`);
      return;
    }
    setComparingPublic(publicProject);
  };

  const applyCompareTarget = (target: Project, step: "requirements" | "technology") => {
    if (!comparingPublic) return;
    updateProject(target.id, { referenceProjectId: comparingPublic.id });
    selectProject(target.id);
    setComparingPublic(null);
    navigate(`/projects/${target.id}/${step}`);
  };

  return (
    <main className="list-page page-container wide">
      <PageHeading
        title="Dự án công khai"
      />
      {toolbar}

      {projects.length ? (
        <section className="project-grid" aria-label="Danh sách dự án công khai">
          {projects.map((project) => (
            <PublicProjectCard
              key={project.id}
              project={project}
              onView={() => navigate(`/projects/public/${project.id}`)}
              onCompare={() => startCompareWith(project)}
            />
          ))}
        </section>
      ) : (
        <p className="public-empty-note">Không có dự án công khai nào khớp bộ lọc hiện tại.</p>
      )}

      {comparingPublic && (
        <Modal labelledBy="compare-modal-title" onDismiss={() => setComparingPublic(null)} className="compare-pick-dialog">
            <button
              className="dialog-close"
              type="button"
              aria-label="Đóng"
              onClick={() => setComparingPublic(null)}
            >
              <X />
            </button>
            <h2 id="compare-modal-title">Đối chiếu “{comparingPublic.name}” với dự án nào?</h2>
            <p>Chọn dự án của bạn và màn hình muốn mở để so sánh trực tiếp.</p>
            <div className="compare-pick-list">
              {state.projects.filter(item => item.id !== comparingPublic.id).map((target) => (
                <div className="compare-pick-row" key={target.id}>
                  <div>
                    <strong>{target.name}</strong>
                    <span>{[projectTypeLabel(target.projectType), target.field].filter(Boolean).join(", ")}</span>
                  </div>
                  <div className="compare-pick-btns">
                    <button
                      type="button"
                      className="button secondary small-btn"
                      onClick={() => applyCompareTarget(target, "requirements")}
                    >
                      So sánh Yêu cầu
                    </button>
                    <button
                      type="button"
                      className="button primary small-btn"
                      onClick={() => applyCompareTarget(target, "technology")}
                    >
                      So sánh Công nghệ
                    </button>
                  </div>
                </div>
              ))}
            </div>
        </Modal>
      )}
    </main>
  );
}
