import {
  CalendarClock,
  CheckSquare,
  ChevronDown,
  Lightbulb,
  ListOrdered,
  Plus,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AccessibleDateField, DropdownSelect, PageHeading } from "../components/UI";
import { useApp } from "../store/AppContext";
import type { Task, TaskStatus } from "../types";
import {
  statusLabels,
  transitionTask,
  distributeTaskDueDates,
  findSimilarPublicProjects,
  getDefaultTaskGuide,
  getFirstWeekTaskSuggestions,
  taskRequirementId,
} from "../utils/project";

const priorityOptions: Array<{ value: Task["priority"]; label: string }> = [
  { value: "low", label: "Thấp" },
  { value: "medium", label: "Vừa" },
  { value: "high", label: "Cao" },
];

const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
  value: value as TaskStatus,
  label,
}));

export function PlanningPage({ projectId }: { projectId: string }) {
  const { state, publicProjects, updateProject } = useApp();
  const project = state.projects.find((item) => item.id === projectId)!;
  const { recommendationSource: referenceProject } = useMemo(
    () => findSimilarPublicProjects(project, publicProjects),
    [project, publicProjects]
  );

  const tasks = project.tasks;
  const [params] = useSearchParams();
  const selectedId = params.get("task");
  useEffect(() => {
    if (!selectedId) return;
    const frame = requestAnimationFrame(() => {
      const input = document.getElementById("task-title-" + selectedId);
      const calendar = params.get("edit") === "due"
        ? input?.closest(".task-row")?.querySelector<HTMLButtonElement>(".date-picker-button")
        : null;
      const target = calendar ?? input;
      target?.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
      target?.focus({ preventScroll: true });
      if (calendar?.getAttribute("aria-expanded") === "false") calendar.click();
    });
    return () => cancelAnimationFrame(frame);
  }, [selectedId, params]);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [member, setMember] = useState("");
  const [memberNotice, setMemberNotice] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const taskInput = useRef<HTMLInputElement>(null);
  const [missingTitle, setMissingTitle] = useState(false);

  const unassigned = useMemo(() => tasks.filter((task) => !task.assigneeName).length, [tasks]);
  const parsedMembers = project.assigneeNames
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  const namedMembers = (project.memberSkills ?? "").split("\n")
    .filter(line => line.includes(":")).map(line => line.split(":")[0].trim()).filter(Boolean);
  const members = [...new Set([
    ...parsedMembers, ...namedMembers, ...tasks.map(task => task.assigneeName).filter((name): name is string => !!name),
  ])];
  const addMember = () => {
    const names = member.split(",").map(name => name.trim()).filter(Boolean);
    if (!names.length) {
      setMemberNotice("Hãy nhập ít nhất một tên thành viên.");
      return;
    }
    const known = new Set(members);
    const added: string[] = [];
    const duplicates = new Set<string>();
    for (const name of names) {
      if (known.has(name)) duplicates.add(name);
      else {
        known.add(name);
        added.push(name);
      }
    }
    if (added.length) {
      updateProject(projectId, { assigneeNames: [...parsedMembers, ...added].join(", ") });
    }
    setMemberNotice([
      added.length ? `Đã thêm ${added.join(", ")}.` : "",
      duplicates.size ? `Đã bỏ qua tên trùng: ${[...duplicates].join(", ")}.` : "",
    ].filter(Boolean).join(" "));
    setMember("");
  };

  const assigneeOptions = useMemo(
    () => [
      { value: "", label: "Chưa phân công" },
      ...members.map((name) => ({ value: name, label: name })),
    ],
    [members]
  );

  const saveTasks = (next: Task[]) => {
    updateProject(projectId, { tasks: next });
  };

  const updateTask = (id: string, changes: Partial<Task>) =>
    saveTasks(tasks.map((task) => (task.id !== id ? task : changes.status ? transitionTask(task, changes.status) : { ...task, ...changes })));

  const addTask = () => {
    const title = newTitle.trim();
    if (!title) {
      setMissingTitle(true);
      taskInput.current?.focus();
      return;
    }
    setMissingTitle(false);
    const guide = getDefaultTaskGuide(title);
    const created: Task = {
      id: `task-${Date.now()}`,
      title,
      howToSteps: guide.howToSteps,
      acceptanceCriteria: guide.acceptanceCriteria,
      beginnerTip: guide.beginnerTip,
      status: "todo",
      priority: "medium",
      dueDate: project.targetDate,
    };
    saveTasks([...tasks, created]);
    setNewTitle("");
  };

  const toggleExpand = (taskId: string) => {
    setExpandedIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  return (
    <>
      <PageHeading
        title="Kế hoạch và phân công"
      />

      <section className="planning-summary">
        <div>
          <strong>{project.requirements.filter((item) => item.priority === "must").length}</strong>
          <span>Tính năng bắt buộc</span>
        </div>
        <div>
          <strong>{tasks.length}</strong>
          <span>Công việc đã tạo</span>
        </div>
        <div className={unassigned ? "attention" : ""}>
          <strong>{unassigned}</strong>
          <span>Chưa phân công</span>
        </div>
      </section>

      <section className="task-table-card">
        <header className="task-table-header-row">
          <div>
            <h2>Danh sách công việc</h2>
          </div>
          <div className="task-table-header-actions">
            <button
              className="button secondary small-btn"
              type="button"
              onClick={() => {
                const suggestions = getFirstWeekTaskSuggestions(project, referenceProject);
                const existingTitles = new Set(tasks.map((item) => item.title.trim().toLowerCase()));
                const missing = suggestions.filter(
                  (item) => !existingTitles.has(item.title.trim().toLowerCase()) &&
                    (!item.requirementId || !tasks.some(task => task.requirementId === item.requirementId))
                );
                if (missing.length) {
                  saveTasks([...tasks, ...missing]);
                }
              }}
            >
              <Sparkles size={15} /> Gợi ý việc tuần đầu
            </button>
            <button
              className="button secondary small-btn"
              type="button"
              onClick={() => saveTasks(distributeTaskDueDates(tasks, project.targetDate))}
            >
              <CalendarClock size={15} /> Phân bổ hạn tự động
            </button>
          </div>
        </header>

        <div className="task-add">
          <input aria-label="Thêm thành viên" value={member} placeholder="Tên thành viên, ví dụ An, Bình"
            onChange={event => {
              setMember(event.target.value);
              setMemberNotice("");
            }}
            onKeyDown={event => event.key === "Enter" && addMember()} />
          <button type="button" className="button secondary" disabled={!member.trim()} onClick={addMember}>Thêm thành viên</button>
        </div>
        {memberNotice && <p className="planning-notice" role="status">{memberNotice}</p>}
        <div className="task-add">
          <input
            ref={taskInput}
            aria-label="Tên công việc mới"
            aria-invalid={missingTitle}
            aria-describedby={missingTitle ? "task-title-error" : undefined}
            value={newTitle}
            onChange={(event) => {
              if (event.target.value.trim()) setMissingTitle(false);
              setNewTitle(event.target.value);
            }}
            onKeyDown={(event) => event.key === "Enter" && addTask()}
            placeholder="Thêm công việc mới..."
          />
          <button className="button secondary" type="button" onClick={addTask}>
            <Plus size={17} /> Thêm công việc
          </button>
        </div>

        {missingTitle && <p id="task-title-error" role="alert" className="planning-notice field-error">Hãy nhập tên công việc trước khi thêm.</p>}
        <div className="task-table" role="table">
          <div className="task-row task-head" role="row">
            <span>Công việc</span>
            <span>Người phụ trách</span>
            <span>Hạn</span>
            <span>Ưu tiên</span>
            <span>Trạng thái</span>
            <span>Thao tác</span>
          </div>

          {tasks.map((task) => {
            const expanded = expandedIds.includes(task.id);
            const steps = task.howToSteps ?? [];
            return (
              <div className={`task-item-group ${task.id === selectedId ? "task-target" : ""} ${expanded ? "expanded" : ""}`} key={task.id}>
                <div className="task-row" role="row">
                  <div className="task-title-cell" data-title={task.title}>
                    <textarea
                      rows={1}
                      aria-label="Tên công việc"
                      id={"task-title-" + task.id}
                      value={task.title}
                      onChange={(event) => updateTask(task.id, { title: event.target.value })}
                    />
                  </div>

                  <DropdownSelect
                    ariaLabel="Người phụ trách"
                    value={task.assigneeName ?? ""}
                    onChange={(nextAssignee) => updateTask(task.id, { assigneeName: nextAssignee })}
                    options={assigneeOptions}
                    icon={<UserRound size={15} />}
                    size="compact"
                    fullWidth
                    minMenuWidth={175}
                  />

                  <AccessibleDateField
                    value={task.dueDate}
                    onChange={(dueDate) => updateTask(task.id, { dueDate })}
                    label={`Hạn hoàn thành của ${task.title}`}
                  />

                  <DropdownSelect
                    ariaLabel="Mức ưu tiên"
                    value={task.priority}
                    onChange={(nextPriority) => updateTask(task.id, { priority: nextPriority })}
                    options={priorityOptions}
                    size="compact"
                    fullWidth
                    minMenuWidth={120}
                  />

                  <DropdownSelect
                    ariaLabel="Trạng thái"
                    value={task.status}
                    onChange={(nextStatus) => updateTask(task.id, { status: nextStatus })}
                    options={statusOptions}
                    size="compact"
                    fullWidth
                    minMenuWidth={150}
                  />

                  <div className="task-row-actions">
                    <button
                      type="button"
                      className={`row-detail-toggle ${expanded ? "active" : ""}`}
                      aria-expanded={expanded}
                      aria-label={`Chi tiết ${task.title}`}
                      title="Cách thực hiện & tiêu chí hoàn thành"
                      onClick={() => toggleExpand(task.id)}
                    >
                      <span>Chi tiết</span>
                      <ChevronDown size={14} />
                    </button>
                    <button
                      className="row-delete"
                      type="button"
                      aria-label={`Xóa ${task.title}`}
                      onClick={() => saveTasks(tasks.filter((item) => item.id !== task.id))}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="task-detail-drawer">
                    <div className="form-field" style={{ gridColumn: "1 / -1", minWidth: 0 }}>
                      <span>Yêu cầu liên quan</span>
                      <DropdownSelect
                        fullWidth
                        wrapLabels
                        ariaLabel="Yêu cầu liên quan"
                        value={taskRequirementId({ ...project, tasks }, task) ?? ""}
                        onChange={value => updateTask(task.id, { requirementId: value })}
                        options={[
                          { value: "", label: "Chưa liên kết" },
                          ...project.requirements.map(req => ({ value: req.id, label: req.title })),
                        ]}
                      />
                    </div>
                    <div className="task-detail-col">
                      <label className="task-detail-label">
                        <span>
                          <ListOrdered size={15} /> Cách thực hiện (mỗi dòng 1 bước)
                        </span>
                        <textarea
                          rows={3}
                          value={steps.join("\n")}
                          onChange={(event) =>
                            updateTask(task.id, {
                              howToSteps: event.target.value
                                .split("\n")
                                .map((line) => line.replace(/^\d+\.\s*/, "")),
                            })
                          }
                          placeholder="Nhập các bước ngắn gọn để thực hiện nhiệm vụ này..."
                        />
                      </label>
                    </div>
                    <div className="task-detail-col">
                      <label className="task-detail-label">
                        <span>
                          <CheckSquare size={15} /> Tiêu chí hoàn thành (điều kiện để tick xong)
                        </span>
                        <textarea
                          rows={3}
                          value={task.acceptanceCriteria ?? ""}
                          onChange={(event) =>
                            updateTask(task.id, { acceptanceCriteria: event.target.value })
                          }
                          placeholder="Ví dụ: Chạy được luồng chính, lưu dữ liệu ổn định và không lỗi giao diện."
                        />
                      </label>
                    </div>
                    <div className="task-detail-col full-span">
                      <label className="task-detail-label">
                        <span>
                          <Lightbulb size={15} /> Mẹo cho người mới khi bắt đầu
                        </span>
                        <input
                          type="text"
                          value={task.beginnerTip ?? ""}
                          onChange={(event) =>
                            updateTask(task.id, { beginnerTip: event.target.value })
                          }
                          placeholder="Gợi ý ngắn giúp thành viên mới không bị vướng ở bước đầu..."
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
