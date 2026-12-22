import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Code2, Lightbulb, Target, UserRound } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { AccessibleDateField, DropdownSelect, FieldError, PageHeading, projectTypeLabel } from "../components/UI";
import { useApp } from "../store/AppContext";
import type { Project } from "../types";
import { ProjectStepper } from "../components/ProjectStepper";
import { isGitHubRepo, KNOWN_SKILL_OPTIONS, projectNumbers, validProjectNumber } from "../utils/project";
import { ProjectNumberField } from "../components/ProjectNumberField";

const schema = z.object({
  name: z.string().trim().min(1, "Hãy nhập tên dự án trước nhé.").min(2, "Tên dự án cần có ít nhất 2 ký tự."),
  problemStatement: z.string().trim().min(10, "Mô tả vấn đề rõ hơn một chút."),
  targetUsers: z.string(),
  objective: z.string(),
  projectType: z.string(),
  field: z.string(),
  memberCount: z.string().trim().refine(validProjectNumber, "Số thành viên phải là số nguyên dương."),
  expectedDuration: z.string().trim().refine(validProjectNumber, "Thời gian phải là số nguyên dương."),
  durationUnit: z.string(),
  knownSkills: z.array(z.string()),
  knownSkillsNote: z.string(),
  memberSkills: z.string(),
  referenceProjectId: z.string(),
  assigneeNames: z.string(),
  targetDate: z.string(),
  githubUrl: z
    .string()
    .trim()
    .refine(val => !val || isGitHubRepo(val), "Nhập đúng đường dẫn kho mã, ví dụ https://github.com/nhom/du-an"),
  isPublic: z.boolean(),
});
type FormData = z.infer<typeof schema>;

const projectTypeOptions = [
  { value: "Web app", label: projectTypeLabel("Web app") },
  { value: "Mobile app", label: projectTypeLabel("Mobile app") },
  { value: "Dịch vụ", label: "Dịch vụ" },
  { value: "Khác", label: "Khác" },
];

const visibilityOptions = [
  { value: "private", label: "Riêng tư" },
  { value: "public", label: "Công khai" },
];

export function ProjectSetupPage() {
  const { projectId } = useParams();
  const [searchParams] = useSearchParams();
  const refFromQuery = searchParams.get("ref") ?? "";
  const { state, publicProjects, createProject, updateProject, selectProject } = useApp();
  const existingProject = state.projects.find((project) => project.id === projectId);
  const prefillPublic = !existingProject && refFromQuery
    ? publicProjects.find((item) => item.id === refFromQuery)
    : undefined;
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (existingProject) selectProject(existingProject.id, "S02");
  }, [projectId]);

  useEffect(() => {
    if (location.hash === "#known-skills") {
      document.getElementById("known-skills")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [location.hash]);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: existingProject
      ? {
          name: existingProject.name,
          problemStatement: existingProject.problemStatement,
          targetUsers: existingProject.targetUsers,
          objective: existingProject.objective,
          projectType: existingProject.projectType,
          field: existingProject.field ?? "Web",
          ...projectNumbers(existingProject),
          knownSkills: Array.isArray(existingProject.knownSkills) ? existingProject.knownSkills : [],
          memberSkills: existingProject.memberSkills ?? "",
          knownSkillsNote: existingProject.knownSkillsNote ?? "",
          referenceProjectId: existingProject.referenceProjectId ?? "",
          assigneeNames: existingProject.assigneeNames,
          targetDate: existingProject.targetDate ?? "",
          githubUrl: existingProject.githubUrl ?? "",
          isPublic: Boolean(existingProject.isPublic),
        }
      : {
          name: prefillPublic ? prefillPublic.name + " (bản sao)" : "",
          problemStatement: prefillPublic?.problemStatement ?? "",
          targetUsers: "",
          objective: prefillPublic?.objective ?? "",
          memberSkills: "",
          projectType: prefillPublic?.projectType ?? "Web app",
          field: prefillPublic?.field ?? "",
          ...projectNumbers(),
          knownSkills: [],
          knownSkillsNote: "",
          referenceProjectId: refFromQuery,
          assigneeNames: "",
          targetDate: "",
          githubUrl: "",
          isPublic: false,
        },
  });

  const referenceOptions = [
    { value: "", label: "Tự động gợi ý theo đề tài" },
    ...publicProjects.filter(item => item.id !== projectId).map((item) => ({
      value: item.id,
      label: `${item.name} (${projectTypeLabel(item.projectType)})`,
    })),
  ];

  const submit = handleSubmit(({ durationUnit, ...data }) => {
    if (data.memberCount) data.memberCount = Number(data.memberCount) + " người";
    if (data.expectedDuration) data.expectedDuration = Number(data.expectedDuration) + " " + durationUnit;
    const id = existingProject?.id ?? `project-${Date.now()}`;
    const project: Project = {
      id,
      name: data.name,
      description: data.objective || data.problemStatement.slice(0, 100),
      problemStatement: data.problemStatement,
      targetUsers: data.targetUsers,
      objective: data.objective,
      projectType: data.projectType,
      field: data.field,
      memberCount: data.memberCount,
      expectedDuration: data.expectedDuration,
      memberSkills: data.memberSkills.trim(),
      knownSkills: data.knownSkills,
      knownSkillsNote: data.knownSkillsNote.trim(),
      referenceProjectId: data.referenceProjectId || undefined,
      assigneeNames: data.assigneeNames,
      targetDate: data.targetDate,
      githubUrl: data.githubUrl.trim() || undefined,
      isPublic: data.isPublic,
      status: existingProject?.status ?? "setup",
      currentScreen: "S03",
      updatedAt: "Vừa tạo",
      requirements: existingProject?.requirements ?? structuredClone(prefillPublic?.requirements ?? []),
      technologies: existingProject?.technologies ?? structuredClone(prefillPublic?.technologies ?? {}),
      tasks: existingProject?.tasks ?? [],
      completion: existingProject?.completion ?? {
        requirements: false,
        responsive: false,
        criticalBugs: false,
        guide: false,
      },
    };
    if (existingProject) {
      updateProject(id, { ...data, githubUrl: project.githubUrl, memberSkills: project.memberSkills,
        knownSkillsNote: project.knownSkillsNote, description: project.description,
        referenceProjectId: project.referenceProjectId, currentScreen: "S03" });
      selectProject(id);
    } else {
      createProject(project);
    }
    navigate(`/projects/${id}/requirements`);
  }, invalid => {
    for (const name of ["memberCount", "expectedDuration", "githubUrl"] as const) {
      if (!invalid[name]) continue;
      const section = document.querySelector(`input[name="${name}"]`)?.closest("details");
      if (section) section.open = true;
    }
  });

  return (
    <>
    <ProjectStepper project={existingProject} current="S02" />
    <main className="standalone-page page-container">
      <PageHeading
        title={existingProject ? "Điều chỉnh thông tin dự án" : "Khởi tạo dự án"}
        actions={
          <div className="heading-actions">
            <button className="button primary small-btn" type="button" onClick={submit}>
              {existingProject ? "Lưu điều chỉnh" : "Tạo dự án"}
            </button>
          </div>
        }
      />
      {errors.githubUrl && <p role="alert">{errors.githubUrl.message}</p>}
      <form className="form-layout" onSubmit={submit}>
        <div className="form-main">
          <section className="form-card">
            <div className="section-title">
              <Lightbulb />
              <div>
                <h2>Ý tưởng dự án</h2>
              </div>
            </div>
            <label className="form-field">
              <span>
                Tên dự án <b>*</b>
              </span>
              <input {...register("name")} placeholder="Ví dụ: Website quản lý đồ án nhóm" autoFocus />
              <FieldError>{errors.name?.message}</FieldError>
            </label>
            <label className="form-field">
              <span>
                Vấn đề bạn muốn giải quyết <b>*</b>
              </span>
              <textarea
                {...register("problemStatement")}
                rows={3}
                placeholder="Ví dụ: Sinh viên không biết phòng tự học nào còn trống."
              />
              <FieldError>{errors.problemStatement?.message}</FieldError>
            </label>
          </section>

          <details className="form-card setup-extra">
            <summary>Thông tin nhóm, mục tiêu và dự án tham khảo</summary>
            <div className="section-title">
              <Target />
              <div>
                <h2>Định hướng ban đầu</h2>
              </div>
            </div>
            <div className="form-grid">
              <label className="form-field">
                <span>Người dùng mục tiêu</span>
                <input {...register("targetUsers")} placeholder="Ai sẽ sử dụng sản phẩm?" />
              </label>
              <div className="form-field">
                <span>Loại dự án</span>
                <Controller
                  control={control}
                  name="projectType"
                  render={({ field }) => (
                    <DropdownSelect
                      value={field.value}
                      onChange={field.onChange}
                      options={projectTypeOptions}
                      ariaLabel="Loại dự án"
                      fullWidth
                    />
                  )}
                />
              </div>
            </div>
            <div className="form-grid">
              <label className="form-field">
                <span>Lĩnh vực</span>
                <input {...register("field")} placeholder="Ví dụ: Web" />
              </label>
              <ProjectNumberField input={register("memberCount")} error={errors.memberCount?.message} />
            </div>
            <div className="form-grid">
              <Controller control={control} name="durationUnit" render={({ field }) => (
                <ProjectNumberField input={register("expectedDuration")} error={errors.expectedDuration?.message}
                  unit={{ value: field.value, onChange: field.onChange }} />
              )} />
              <div className="form-field">
                <span>Dự án công khai đối chiếu</span>
                <Controller
                  control={control}
                  name="referenceProjectId"
                  render={({ field }) => (
                    <DropdownSelect
                      value={field.value}
                      onChange={field.onChange}
                      options={referenceOptions}
                      searchPlaceholder="Tìm dự án công khai..."
                      ariaLabel="Dự án công khai đối chiếu"
                      fullWidth
                    />
                  )}
                />
              </div>
            </div>
            <label className="form-field">
              <span>Mục tiêu mong muốn</span>
              <textarea
                {...register("objective")}
                rows={3}
                placeholder="Sản phẩm giúp tạo ra thay đổi gì?"
              />
            </label>
            <div className="form-grid">
              <label className="form-field">
                <span>Người phụ trách dự kiến</span>
                <div className="input-with-icon">
                  <UserRound size={17} />
                  <input {...register("assigneeNames")} placeholder="Ví dụ: Mai, An" />
                </div>
              </label>
              <div className="form-field">
                <span>Thời hạn dự kiến</span>
                <Controller
                  control={control}
                  name="targetDate"
                  render={({ field }) => (
                    <AccessibleDateField
                      value={field.value}
                      onChange={field.onChange}
                      label="Thời hạn dự kiến"
                    />
                  )}
                />
              </div>
            </div>
          </details>
          <details className="form-card setup-extra">
            <summary>GitHub và quyền hiển thị</summary>
            <div className="form-grid">
              <label className="form-field">
                <span>Link GitHub mã nguồn</span>
                <input
                  {...register("githubUrl")}
                  placeholder="https://github.com/nhom-ban/ten-du-an"
                />
                <FieldError>{errors.githubUrl?.message}</FieldError>
              </label>
              <div className="form-field">
                <span>Quyền hiển thị dự án</span>
                <Controller
                  control={control}
                  name="isPublic"
                  render={({ field }) => (
                    <DropdownSelect
                      value={field.value ? "public" : "private"}
                      onChange={(value) => field.onChange(value === "public")}
                      options={visibilityOptions}
                      ariaLabel="Quyền hiển thị dự án"
                      fullWidth
                    />
                  )}
                />
              </div>
            </div>
          </details>

          <details className="form-card setup-extra" id="known-skills" open={location.hash === "#known-skills"}>
            <summary>Kỹ năng chung và từng thành viên</summary>
            <label className="form-field">
              <span>Kỹ năng từng người - mỗi dòng một thành viên</span>
              <textarea rows={3} {...register("memberSkills")} placeholder={"An: Node.js, PostgreSQL\nMai: React, Firebase"} />
            </label>
            <div className="section-title">
              <Code2 />
              <div>
                <h2>Kiến thức sẵn có của nhóm</h2>
              </div>
            </div>
            <Controller
              control={control}
              name="knownSkills"
              render={({ field }) => {
                const toggleSkill = (skill: string) => {
                  const exists = field.value.includes(skill);
                  field.onChange(
                    exists
                      ? field.value.filter((item) => item !== skill)
                      : [...field.value, skill]
                  );
                };
                return (
                  <div className="skill-chip-grid" role="group" aria-label="Kiến thức sẵn có của nhóm">
                    {KNOWN_SKILL_OPTIONS.map((skill) => {
                      const active = field.value.includes(skill);
                      return (
                        <button
                          key={skill}
                          type="button"
                          className={`skill-chip ${active ? "selected" : ""}`}
                          aria-pressed={active}
                          onClick={() => toggleSkill(skill)}
                        >
                          <CheckCircle2 size={15} />
                          <span>{skill}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              }}
            />
            <label className="form-field skill-other-field">
              <span>Kiến thức / kỹ năng khác</span>
              <input
                {...register("knownSkillsNote")}
                placeholder="Ví dụ: Next.js, C#, MongoDB, Figma..."
              />
            </label>
          </details>
        </div>
        <aside className="form-aside">
          <h3>Một mô tả tốt nên trả lời</h3>
          <ol>
            <li>Ai đang gặp vấn đề?</li>
            <li>Vấn đề xảy ra khi nào?</li>
            <li>Hậu quả hiện tại là gì?</li>
            <li>Nhóm đã quen công nghệ nào và có bao nhiêu thời gian?</li>
          </ol>
        </aside>
      </form>
    </main>
    </>
  );
}
