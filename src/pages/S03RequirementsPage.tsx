import { t, matchReason, projectText, requirementName } from "../i18n";
import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  Layers3,
  BadgeCheck,
  GitCompareArrows,
  ListChecks,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DropdownSelect, PageHeading, projectTypeLabel } from "../components/UI";
import { useApp } from "../store/AppContext";
import type { Project, Requirement, RequirementPriority } from "../types";
import { findSimilarPublicProjects, requirementTitleError, suggestedRequirements, titleKey } from "../utils/project";
import { EditableTitle } from "../components/EditableTitle";

const columns: Array<{ id: RequirementPriority; label: string; description: string }> = [
  { id: "must", label: "Phải có", description: "Yêu cầu cốt lõi của dự án" },
  { id: "should", label: "Nên có", description: "Quan trọng nhưng có thể làm sau" },
  { id: "could", label: "Có thể có", description: "Tốt nếu đủ thời gian" },
  { id: "wont", label: "Chưa làm", description: "Chủ động để ngoài phạm vi" },
];

const priorityLabelMap: Record<RequirementPriority, string> = {
  must: "Phải có",
  should: "Nên có",
  could: "Có thể có",
  wont: "Chưa làm",
};

export function RequirementsPage({ projectId }: { projectId: string }) {
  const { state, publicProjects, updateProject } = useApp();
  const project = state.projects.find((item) => item.id === projectId)!;
  const requirements = project.requirements;
  const [draft, setDraft] = useState(project.requirementDraft?.title ?? "");
  const draftInput = useRef<HTMLInputElement>(null);
  const [attemptedAdd, setAttemptedAdd] = useState(false);
  const validateTitle = (title: string) => requirementTitleError(requirements, title, undefined, requirementName);
  const titleError = attemptedAdd ? validateTitle(draft) : "";
  const matchingRequirement = (target: Requirement) => requirements.find(item =>
    titleKey(item.title) === titleKey(target.title) || titleKey(requirementName(item)) === titleKey(requirementName(target)));
  const [draftPriority, setDraftPriority] = useState<RequirementPriority>(project.requirementDraft?.priority ?? "must");
  const navigate = useNavigate();

  const mustCount = useMemo(
    () => requirements.filter((item) => item.priority === "must").length,
    [requirements]
  );

  const { bestMatch, weak, ranked, reasonsById } = useMemo(
    () => findSimilarPublicProjects(project, publicProjects),
    [project, publicProjects]
  );

  const referenceProject: Project | undefined = bestMatch;
  const matchReasons = referenceProject ? reasonsById[referenceProject.id] ?? [] : [];

  const stack = referenceProject ? [
    referenceProject.technologies.frontend,
    referenceProject.technologies.backend,
    referenceProject.technologies.database,
  ].filter(value => value && value !== "Không cần") : [];
  const matchSummary = matchReasons.find(reason => reason.startsWith("Cùng nghiệp vụ")) ?? matchReasons[0];

  const priorityOptions = columns.map((option) => ({ value: option.id, label: t(option.label) }));

  const commitRequirements = (next: Requirement[]) => {
    updateProject(projectId, { requirements: next, deferred: { ...project.deferred, S03: !next.length } });
  };

  const addRequirement = () => {
    const title = draft.trim();
    if (validateTitle(title)) {
      setAttemptedAdd(true);
      draftInput.current?.focus();
      return;
    }
    setAttemptedAdd(false);
    commitRequirements([
      ...requirements,
      { id: `req-${Date.now()}`, title, priority: draftPriority },
    ]);
    setDraft("");
    updateProject(projectId, { requirementDraft: undefined });
  };

  const importRequirement = (req: Requirement) => {
    if (matchingRequirement(req)) return;
    commitRequirements([
      ...requirements,
      {
        id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: req.title, fromTemplate: req.fromTemplate ?? !/^req-\d+$/.test(req.id),
        description: req.description,
        priority: req.priority,
      },
    ]);
  };

  const updateRequirement = (id: string, changes: Partial<Requirement>) =>
    commitRequirements(
      requirements.map((item) => (item.id === id ? { ...item, ...changes } : item))
    );

  const removeRequirement = (id: string) =>
    commitRequirements(requirements.filter((item) => item.id !== id));

  const toggleSuggestion = (suggestion: Requirement) => {
    const selected = matchingRequirement(suggestion);
    if (selected) return removeRequirement(selected.id);
    const id = requirements.some(item => item.id === suggestion.id) ? `req-${Date.now()}` : suggestion.id;
    commitRequirements([...requirements, { ...suggestion, id, fromTemplate: true }]);
  };

  return (
    <>
      <PageHeading title={t("Xác định yêu cầu")} />
      <section className="context-strip">
        <Target size={20} />
        <div>
          <strong>{t("Vấn đề đang giải quyết")}</strong>
          <p>{projectText(project, project.problemStatement)}</p>
        </div>
      </section>

      {referenceProject && (
        <section className="reference-compare-card" aria-label={t("Đối chiếu với dự án tương tự")}>
          <div className="reference-compare-header">
            <div>
              <span className="reference-badge">
                <GitCompareArrows size={15} /> {t("Đối chiếu dự án tương tự")}
              </span>
            </div>
            <div className="reference-compare-controls">
              <DropdownSelect
                value={referenceProject.id}
                onChange={(nextId) => updateProject(projectId, { referenceProjectId: nextId })}
                ariaLabel={t("Chọn dự án công khai để đối chiếu")}
                size="compact"
                searchPlaceholder={t("Tìm dự án công khai...")}
                options={ranked.map((item) => ({
                  value: item.id,
                  label: projectText(item, item.name),
                }))}
              />
              <button
                type="button"
                className="button primary small-btn"
                onClick={() => updateProject(projectId, { referenceProjectId: undefined })}
              >
                <Sparkles size={15} /> {t("Gợi ý dự án khớp nhất")}
              </button>
            </div>
          </div>

          <div className="reference-compare-grid">
            <aside className="reference-col reference-compare-title project-preview">
              <div className="preview-heading">
                <span className="preview-icon"><Layers3 size={21} /></span>
                <div>
                  <h2>{projectText(referenceProject, referenceProject.name)}</h2>
                  <div className="preview-source">
                    {[t(referenceProject.authorGroup), t(referenceProject.courseName)].filter(Boolean).join(", ")}
                  </div>
                </div>
              </div>
              <p className="preview-objective">{projectText(referenceProject, referenceProject.objective || referenceProject.description)}</p>
              <dl className="preview-facts">
                <dt>{t("Loại dự án")}</dt>
                <dd>{t(projectTypeLabel(referenceProject.projectType))}</dd>
                <dt>{t("Công nghệ")}</dt>
                <dd>{stack.length ? stack.map((tech, i) => <span key={i}>{tech}</span>) : t("Chưa chọn")}</dd>
              </dl>
              {referenceProject.starterRoadmap?.length ? (
                <details className="preview-roadmap">
                  <summary>{t("Lộ trình tham khảo")}</summary>
                  <ol className="reference-roadmap-list">
                    {referenceProject.starterRoadmap.map(step => <li key={step}>{t(step)}</li>)}
                  </ol>
                </details>
              ) : null}
              <footer className="preview-footer">
                <span role="status" className={weak ? "preview-weak" : "preview-match"}>
                  {weak ? <AlertTriangle size={16} /> : <BadgeCheck size={16} />}
                  {weak ? t("Mức khớp thấp") : matchReason(matchSummary ?? "") || t("Phù hợp với dự án")}
                </span>
                <button type="button" onClick={() => navigate("/projects/public/" + referenceProject.id)}>
                  {t("Xem chi tiết")} <ArrowUpRight size={16} />
                </button>
              </footer>
            </aside>

            <div className="reference-col">
              <h3>{t("Yêu cầu từ dự án tương tự")} <span className="preview-count">{referenceProject.requirements.length}</span></h3>
              <ul className="reference-req-list">
                {referenceProject.requirements.map((req) => {
                  const alreadyAdded = matchingRequirement(req);
                  return (
                    <li key={req.id}>
                      <div>
                        <strong>{requirementName(req)}</strong>{" "}
                        <small>{t(priorityLabelMap[req.priority])}</small>
                        {req.description && <p>{projectText(referenceProject, req.description)}</p>}
                      </div>
                      {alreadyAdded ? (
                        <span className="added-pill">
                          <CheckCircle2 size={14} /> {t("Đã có")}
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="button secondary small-btn"
                          onClick={() => importRequirement(req)}
                        >
                          <Plus size={14} /> {t("Thêm vào dự án")}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
      )}

      <section className="suggestion-card">
        <h2>{t("Gợi ý để bắt đầu")}</h2>
        <div className="suggestion-options">
          {suggestedRequirements.map((item) => {
            const checked = !!matchingRequirement(item);
            return (
              <label className={checked ? "selected" : ""} key={item.id}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSuggestion(item)}
                />
                <CheckCircle2 />
                <span>{t(item.title)}</span>
              </label>
            );
          })}
        </div>
      </section>

      {mustCount > 5 && (
        <div className="inline-alert warning">
          <AlertTriangle />
          <div>
            <strong>{t("Phạm vi “Phải có” đang khá lớn")}</strong>
            <p>{t("Thử chuyển một số yêu cầu sang “Nên có” để dự án dễ triển khai hơn.")}</p>
          </div>
        </div>
      )}

      <section className="requirement-add">
        <div className="requirement-add-field">
          <span className="requirement-add-label">{t("Thêm một tính năng hoặc nhu cầu")}</span>
          <div className="requirement-add-controls">
            <input
              ref={draftInput}
              aria-invalid={!!titleError}
              aria-describedby={titleError ? "requirement-title-error" : undefined}
              value={draft}
              onChange={event => {
                setDraft(event.target.value);
                updateProject(projectId, { requirementDraft: { title: event.target.value, priority: draftPriority } });
              }}
              onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), addRequirement())}
              placeholder={t("Ví dụ: Xem phòng trống theo giờ")}
              aria-label={t("Tên tính năng hoặc nhu cầu mới")}
            />
            <DropdownSelect
              ariaLabel={t("Mức ưu tiên của yêu cầu mới")}
              value={draftPriority}
              onChange={priority => {
                setDraftPriority(priority);
                updateProject(projectId, { requirementDraft: { title: draft, priority } });
              }}
              options={priorityOptions}
              className="requirement-priority-select"
            />
            <button className="button primary" type="button" onClick={addRequirement}>
              <Plus size={17} /> {t("Thêm")}
            </button>
          </div>
          {titleError && <p id="requirement-title-error" role="alert" className="field-error">{t(titleError)}</p>}
        </div>
      </section>

      <div className="requirements-board">
        {columns.map((column) => (
          <section className={`requirement-column priority-${column.id}`} key={column.id}>
            <header>
              <div>
                <h2>{t(column.label)}</h2>
                <p>{t(column.description)}</p>
              </div>
              <span>{requirements.filter((item) => item.priority === column.id).length}</span>
            </header>
            <div className="requirement-list">
              {requirements
                .filter((item) => item.priority === column.id)
                .map((item) => (
                  <article className="requirement-card" key={item.id}>
                    <EditableTitle id={item.id} title={requirementName(item)} requirements={requirements}
                      onSave={title => updateRequirement(item.id, { title, fromTemplate: false })} />
                    <textarea
                      aria-label={t("Mô tả yêu cầu")}
                      value={item.fromTemplate === false || /^req-\d+$/.test(item.id) ? item.description ?? "" : t(item.description)}
                      onChange={(event) => updateRequirement(item.id, { description: event.target.value })}
                      placeholder={t("Mô tả ngắn...")}
                      rows={2}
                    />
                    <div className="requirement-card-footer">
                      <DropdownSelect
                        ariaLabel={t("Mức ưu tiên")}
                        value={item.priority}
                        onChange={(nextPriority) => updateRequirement(item.id, { priority: nextPriority })}
                        options={priorityOptions}
                        size="compact"
                        fullWidth
                        minMenuWidth={155}
                      />
                      <button
                        className="requirement-delete"
                        type="button"
                        aria-label={`${t("Xóa")} ${requirementName(item)}`}
                        onClick={() => removeRequirement(item.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                ))}
            </div>
          </section>
        ))}
      </div>

      <section className="scope-summary">
        <div>
          <CheckCircle2 />
          <span>
            <strong>{mustCount}</strong> {t("yêu cầu cốt lõi")}
          </span>
        </div>
        <div>
          <ListChecks />
          <span>
            <strong>{requirements.filter((item) => item.priority !== "must").length}</strong> {t("yêu cầu ưu tiên sau")}
          </span>
        </div>
      </section>
    </>
  );
}
