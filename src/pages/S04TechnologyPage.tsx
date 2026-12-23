import { t, generated, language, matchReason, suitability, roadmapStep, taskName, projectText, technology, authorLabel } from "../i18n";
import {
  Check,
  CalendarDays,
  ArrowRight,
  Code2,
  Boxes,
  PanelsTopLeft,
  Workflow,
  Rocket,
  Database,
  ExternalLink,
  GitCompareArrows,
  Layers3,
  BadgeCheck,
  UsersRound,
  Pencil,
  ListChecks,
  Server,
  AlertTriangle,
  Sparkles,
  StickyNote,
  UserRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DropdownSelect, PageHeading, ReferenceProjectInfo } from "../components/UI";
import { ProjectNumberField } from "../components/ProjectNumberField";
import { useApp } from "../store/AppContext";
import type { TechnologyChoices } from "../types";
import {
  findSimilarPublicProjects,
  getAllKnownSkills,
  KNOWN_SKILL_OPTIONS,
  getFirstWeekTaskSuggestions,
  getSuggestedRoadmap,
  getTechnologyRecommendations,
  projectNumbers,
  validProjectNumber,
} from "../utils/project";

const customExamples = {
  frontend: "Angular, Svelte, Next.js",
  backend: "Django, Spring Boot, Laravel",
  database: "MariaDB, Redis, SQLite",
  hosting: "Railway, Fly.io, Cloudflare Pages",
};

const phases = [
  { title: "Thiết lập dự án", icon: Boxes },
  { title: "Tính năng cốt lõi", icon: PanelsTopLeft },
  { title: "Hoàn thiện quy trình", icon: Workflow },
  { title: "Kiểm thử và phát hành", icon: Rocket },
];

const groupIcons = {
  frontend: Code2,
  backend: Server,
  database: Database,
  hosting: ExternalLink,
} as const;

export function TechnologyPage({ projectId }: { projectId: string }) {
  const { state, publicProjects, updateProject } = useApp();
  const project = state.projects.find((item) => item.id === projectId)!;
  const choices = project.technologies;
  const navigate = useNavigate();

  const [editingSkills, setEditingSkills] = useState(false);
  const [numbers, setNumbers] = useState(() => projectNumbers(project));
  const updateNumber = (name: "memberCount" | "expectedDuration", value: string, unit = numbers.durationUnit) => {
    setNumbers({ ...numbers, [name]: value, durationUnit: unit });
    if (!validProjectNumber(value)) return;
    const suffix = name === "memberCount" ? "người" : unit;
    updateProject(projectId, { [name]: value ? Number(value) + " " + suffix : "" });
  };
  const invalidCount = !validProjectNumber(numbers.memberCount);
  const invalidDuration = !validProjectNumber(numbers.expectedDuration);
  const [suggested, setSuggested] = useState(false);
  const skills = getAllKnownSkills({ ...project, knownSkillsNote: "" });
  const { bestMatch: referenceProject, weak, recommendationSource: contextProject, ranked, reasonsById } = useMemo(
    () => findSimilarPublicProjects(project, publicProjects),
    [project, publicProjects]
  );
  const matchReasons = referenceProject ? reasonsById[referenceProject.id] ?? [] : [];

  const recommendedGroups = useMemo(
    () => getTechnologyRecommendations(project, contextProject),
    [project, contextProject]
  );

  const roadmapSteps = useMemo(
    () => getSuggestedRoadmap({ ...project, technologies: choices }, contextProject),
    [project, choices, contextProject]
  );

  const firstWeekTasks = useMemo(
    () => getFirstWeekTaskSuggestions({ ...project, technologies: choices }, contextProject),
    [project, choices, contextProject]
  );

  const saveChoices = (next: TechnologyChoices) => {
    updateProject(projectId, { technologies: next, deferred: { ...project.deferred, S04: !(next.frontend && next.hosting) } });
  };

  const applyReferenceStack = () => {
    if (!referenceProject || weak) return;
    saveChoices({
      ...choices,
      frontend: referenceProject.technologies.frontend,
      backend: referenceProject.technologies.backend,
      database: referenceProject.technologies.database,
      hosting: referenceProject.technologies.hosting,
    });
  };

  const [excluded, setExcluded] = useState<string[]>([]);
  const selectedTasks = firstWeekTasks.filter(task => !excluded.includes(task.title));
  const missingChoices = (["frontend", "hosting"] as const).filter(key => !choices[key]);
  const selectedGroups = recommendedGroups.filter(group => choices[group.key]);

  return (
    <>
      <PageHeading title={t("Chọn công nghệ và lộ trình")} />

      <section className="team-profile">
        <div className="team-profile-head">
          <span className="preview-icon"><UsersRound size={21} /></span>
          <h2>{t("Kỹ năng của nhóm")}</h2>
          <button type="button" className="button secondary small-btn" aria-expanded={editingSkills}
            disabled={editingSkills && (invalidCount || invalidDuration)}
            aria-controls="skills-editor" onClick={() => {
              if (!editingSkills) setNumbers(projectNumbers(project));
              setEditingSkills(!editingSkills);
            }}>
            {editingSkills ? <Check size={15} /> : <Pencil size={15} />}
            {editingSkills ? t("Xong") : t("Chỉnh sửa")}
          </button>
        </div>
        {!editingSkills && (
          <div className="team-profile-body">
            {!!skills.length && <div className="skill-summary">{skills.map(skill => <span key={skill}>{skill}</span>)}</div>}
            {project.knownSkillsNote && <p>{project.knownSkillsNote}</p>}
            {!skills.length && !project.knownSkillsNote && <p>{t("Thêm kỹ năng để nhận gợi ý phù hợp với nhóm.")}</p>}
          </div>
        )}
        <div id="skills-editor" hidden={!editingSkills}>
          <div className="skill-chip-grid" role="group" aria-label={t("Kỹ năng chung")}>
            {KNOWN_SKILL_OPTIONS.map(skill => {
              const active = project.knownSkills.includes(skill);
              return (
                <button key={skill} type="button" aria-pressed={active} className={active ? "skill-chip selected" : "skill-chip"}
                  onClick={() => updateProject(projectId, { knownSkills: active
                    ? project.knownSkills.filter(item => item !== skill) : [...project.knownSkills, skill] })}>
                  {active && <Check size={14} />}{skill}
                </button>
              );
            })}
          </div>
          <label className="form-field">{t("Kiến thức và kỹ năng khác")}
            <input value={project.knownSkillsNote ?? ""} onChange={e => updateProject(projectId, { knownSkillsNote: e.target.value })} />
          </label>
          <div className="form-grid">
            <ProjectNumberField input={{ name: "memberCount", value: numbers.memberCount,
              onChange: e => updateNumber("memberCount", e.target.value) }}
              error={invalidCount ? t("Số thành viên phải là số nguyên dương.") : undefined} />
            <ProjectNumberField input={{ name: "expectedDuration", value: numbers.expectedDuration,
              onChange: e => updateNumber("expectedDuration", e.target.value) }}
              unit={{ value: numbers.durationUnit, onChange: unit => updateNumber("expectedDuration", numbers.expectedDuration, unit) }}
              error={invalidDuration ? t("Thời gian phải là số nguyên dương.") : undefined} />
          </div>
          <label className="form-field">{t("Kỹ năng từng người - mỗi dòng một thành viên")}
            <textarea placeholder="An: Firebase, Vue" value={project.memberSkills ?? ""} onChange={e => updateProject(projectId, { memberSkills: e.target.value })} />
          </label>
          <button className="button secondary small-btn" onClick={() => navigate("/projects/" + projectId + "/requirements")}>{t("Sửa yêu cầu bắt buộc")}</button>
        </div>
      </section>
        <section className="tech-compare-panel" aria-label={t("Đối chiếu công nghệ và lộ trình")}>
          {referenceProject && <>
          <div className="reference-compare-header">
            <span className="reference-badge"><GitCompareArrows size={15} /> {t("Đối chiếu dự án tương tự")}</span>
            <div className="reference-compare-controls">
              <DropdownSelect
                value={referenceProject.id}
                onChange={nextId => { setSuggested(false); updateProject(projectId, { referenceProjectId: nextId }); }}
                ariaLabel={t("Đổi dự án tương tự để đối chiếu")}
                size="compact"
                searchPlaceholder={t("Tìm dự án công khai...")}
                options={ranked.map((item) => ({
                  value: item.id,
                  label: projectText(item, item.name),
                }))}
              />
              <button type="button" className="button primary small-btn"
                onClick={() => {
                  updateProject(projectId, { referenceProjectId: undefined });
                  setSuggested(true);
                }}>
                <Sparkles size={15} /> {t("Gợi ý dự án khớp nhất")}
              </button>
            </div>
          </div>

          <div className="tech-overview">
            <aside className="reference-col reference-compare-title project-preview">
              <div className="preview-heading">
                <span className="preview-icon"><Layers3 size={21} /></span>
                <div>
                  <h2>{projectText(referenceProject, referenceProject.name)}</h2>
                  <div className="preview-source">{[t(referenceProject.authorGroup), t(referenceProject.courseName)].filter(Boolean).join(", ")}</div>
                </div>
              </div>
              <p className="preview-objective">{projectText(referenceProject, referenceProject.objective || referenceProject.description)}</p>
              <ReferenceProjectInfo project={referenceProject} />
              <footer className="preview-footer">
                <span role="status" className={weak ? "preview-weak" : "preview-match"}>
                  {weak ? <AlertTriangle size={16} /> : <BadgeCheck size={16} />}
                  {weak ? t("Mức khớp thấp. Mẫu này chỉ dùng để đối chiếu.") :
                    suggested ? t("Đã chọn dự án khớp nhất") : matchReason(matchReasons[0] ?? "") || t("Phù hợp với dự án")}
                </span>
              </footer>
            </aside>
            <div className="tech-compare-table">
              <div className="tech-compare-head">
                <span>{t("Hạng mục")}</span>
                <span>{t("Lựa chọn hiện tại của bạn")}</span>
                <span>{t("Dự án tương tự")}</span>
              </div>
              {recommendedGroups.map((group) => (
                <div className="tech-compare-row" key={group.key}>
                  <strong>{t(group.label)}</strong>
                  <span>{technology(choices[group.key]) || t("Chưa chọn")}</span>
                  <span>{technology(referenceProject.technologies[group.key]) || t("Không dùng")}
                    {choices[group.key] && choices[group.key] !== referenceProject.technologies[group.key] && <b> {t("(khác lựa chọn)")}</b>}
                  </span>
                </div>
              ))}
              <div className="stack-actions">
                {weak ? <small>{t("Mẫu này không ảnh hưởng đến gợi ý công nghệ và kế hoạch.")}</small> :
                  recommendedGroups.some(group => choices[group.key] && choices[group.key] !== referenceProject.technologies[group.key]) &&
                    <small>{t("Áp dụng sẽ thay các lựa chọn hiện tại.")}</small>}
                <button type="button" className="button secondary small-btn" disabled={weak} onClick={applyReferenceStack}>
                  <Layers3 size={15} /> {t("Dùng bộ công nghệ này")}
                </button>
              </div>
            </div>
          </div>

          {referenceProject.technologies.note && (
            <p className="public-tech-note">
              <strong>{t("Kinh nghiệm từ nhóm thực hiện:")}</strong> {projectText(referenceProject, referenceProject.technologies.note)}
            </p>
          )}

          </>}
          <section className="tech-roadmap" aria-labelledby="roadmap-title">
            <h2 id="roadmap-title">{t("Lộ trình đề xuất")}</h2>
            <ol className="plan-phases">
              {roadmapSteps.map((step, index) => {
                const phase = phases[index];
                const Icon = phase?.icon ?? Layers3;
                return (
                  <li key={index}>
                    <div className="phase-art" aria-hidden="true">
                      <Icon size={26} strokeWidth={1.8} />
                      <span>{String(index + 1).padStart(2, "0")}</span>
                    </div>
                    <h3>{t(phase?.title) || t("Bước") + " " + (index + 1)}</h3>
                    <p>{roadmapStep(step, index, project)}</p>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="plan-preview">
            <h2><ListChecks size={19} /> {t("Kế hoạch tuần đầu")} <span className="preview-count">{t("Chọn")} {selectedTasks.length}/{firstWeekTasks.length} {t("việc")}</span></h2>
            {!firstWeekTasks.length && <p>{t("Kế hoạch đã có đủ các việc được gợi ý.")}</p>}
            {firstWeekTasks.map(task => (
              <article className="week-proposal" key={task.id}>
                <div>
                  <h3><label>
                    <input type="checkbox" checked={!excluded.includes(task.title)}
                      onChange={() => setExcluded(prev => prev.includes(task.title)
                        ? prev.filter(title => title !== task.title) : [...prev, task.title])} />
                    {taskName(task)}
                  </label></h3>
                  <small>{generated(task.suggestionSource)}</small>
                  <p>{generated(task.acceptanceCriteria)}</p>
                </div>
                <span><UserRound size={15} /> {task.assigneeName ? authorLabel(task.assigneeName) : t("Chưa phân công")}</span>
                <span><CalendarDays size={15} /> {task.dueDate ? task.dueDate.split("-").reverse().join("/") : t("Chưa đặt hạn")}</span>
              </article>
            ))}
            <footer className="plan-apply">
              {missingChoices.length > 0 ? (
                <a href="#technology-options">{language === "vi" && "Chọn"} {missingChoices.map(key => t(key === "frontend" ? "Frontend" : "Hosting")).join(language === "ja" ? "と" : " và ")} {t("để tiếp tục")}</a>
              ) : (
                <span>{project.tasks.length ? t("Các công việc đã tạo sẽ được giữ nguyên.") : t("Bạn có thể đổi người phụ trách và hạn ở bước Kế hoạch.")}</span>
              )}
              <button
                type="button"
                className="button primary small-btn"
                disabled={missingChoices.length > 0}
                onClick={() => {
                  updateProject(projectId, {
                    technologies: choices,
                    deferred: { ...project.deferred, S04: false },
                    tasks: [...project.tasks, ...selectedTasks],
                    currentScreen: "S05",
                  });
                  navigate(`/projects/${projectId}/planning`);
                }}
              >
                {selectedTasks.length ? language === "ja" ? selectedTasks.length + "件を計画に追加" : "Thêm " + selectedTasks.length + " việc vào Kế hoạch" : t("Mở Kế hoạch")} <ArrowRight size={15} />
              </button>
            </footer>
          </section>
        </section>

      <p className="selected-technology">
        <strong>{t("Đã chọn:")}</strong>
        {selectedGroups.length ? selectedGroups.map(group => (
          <span key={group.key}>{t(group.label)}: {technology(choices[group.key])}</span>
        )) : t("Chưa có lựa chọn")}
      </p>

      <div className="technology-groups" id="technology-options">
        {recommendedGroups.map((group) => {
          const Icon = groupIcons[group.key];
          const current = choices[group.key];
          const custom = current && !group.options.some(option => option.name === current) ? current : "";
          return (
            <section className="technology-group" key={group.key}>
              <header>
                <span>
                  <Icon />
                </span>
                <div>
                  <h2>{t(group.label)}</h2>
                </div>
              </header>
              <div className="technology-options">
                {group.options.map((option) => {
                  const selected = choices[group.key] === option.name;
                  return (
                    <button
                      className={`technology-card ${selected ? "selected" : ""}`}
                      type="button"
                      key={option.name}
                      aria-pressed={selected}
                      onClick={() => saveChoices({ ...choices, [group.key]: option.name })}
                    >
                      <span className="radio-visual">{selected && <Check size={14} />}</span>
                      <div>
                        <strong>{t(option.name)}</strong>
                        {option.recommended && <small>{t("Đề xuất")}</small>}
                        <p>{t(option.detail)}</p>
                        <em>{option.priorityScore} {t("điểm")}<br />{suitability(option.suitability)}</em>
                      </div>
                    </button>
                  );
                })}
                <form
                  key={current || "empty"}
                  className={`technology-card custom-tech ${custom ? "selected" : ""}`}
                  onSubmit={event => {
                    event.preventDefault();
                    const name = String(new FormData(event.currentTarget).get("technology")).trim();
                    if (!name) return;
                    const preset = group.options.find(option => option.name.toLowerCase() === name.toLowerCase());
                    saveChoices({ ...choices, [group.key]: preset?.name ?? name });
                  }}
                >
                  <label htmlFor={`custom-${group.key}`}>
                    <span className="radio-visual">{custom && <Check size={14} />}</span>
                    <strong>{t(group.label)} {t("khác")}{custom && ` ${t("- Đã chọn")} ${custom}`}</strong>
                  </label>
                  <div>
                    <input id={`custom-${group.key}`} name="technology" required pattern=".*\S.*"
                      defaultValue={custom} placeholder={`${t("Ví dụ:")} ${customExamples[group.key]}`} />
                    <button type="submit">{custom ? t("Cập nhật") : t("Chọn")}</button>
                  </div>
                  {custom && <small>{t("Công nghệ tự nhập chưa được chấm điểm.")}</small>}
                </form>
              </div>
            </section>
          );
        })}
      </div>

      <label className="decision-note">
        <span>
          <StickyNote size={18} /> {t("Ghi chú quyết định")}
        </span>
        <textarea
          value={choices.note ?? ""}
          onChange={(event) => saveChoices({ ...choices, note: event.target.value })}
          placeholder={t("Vì sao các lựa chọn này phù hợp với kiến thức và thời hạn của nhóm?")}
          rows={3}
        />
      </label>
    </>
  );
}
