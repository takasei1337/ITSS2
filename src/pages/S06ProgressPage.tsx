import { t, taskGuide, generated, language, taskName, authorLabel } from "../i18n";
import {
  AlertCircle,
  CalendarDays,
  BellRing,
  CircleDashed,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Clock3,
  Filter,
  Lightbulb,
  ListOrdered,
  MessageCircleHeart,
  Search,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DropdownSelect, PageHeading } from "../components/UI";
import { useApp } from "../store/AppContext";
import type { Task, TaskStatus } from "../types";
import { calculateTaskProgress, searchText, getDefaultTaskGuide, statusLabels, deadlineNotice, localDay, transitionTask } from "../utils/project";

const statusOptions = (Object.keys(statusLabels) as TaskStatus[]).map(value => ({
  value, label: statusLabels[value],
}));

export function ProgressPage({ projectId }: { projectId: string }) {
  const { state, updateProject, setReturnTo } = useApp();
  const project = state.projects.find((item) => item.id === projectId)!;
  const tasks = project.tasks;
  const [status, setStatus] = useState("");
  const [blockedOnly, setBlockedOnly] = useState(false);
  const [undo, setUndo] = useState<{ before: Task; message: string } | null>(null);
  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(null), 8000);
    return () => window.clearTimeout(timer);
  }, [undo]);
  const [query, setQuery] = useState("");
  const [assignee, setAssignee] = useState("all");
  const [expandedTaskIds, setExpandedTaskIds] = useState<string[]>(() => {
    const firstPending = project.tasks.find((task) => task.status !== "done") ?? project.tasks[0];
    return firstPending ? [firstPending.id] : [];
  });
  const navigate = useNavigate();

  const visibleTasks = tasks.filter(task =>
    searchText(taskName(task)).includes(searchText(query)) &&
    (assignee === "all" || (task.assigneeName ? "name:" + task.assigneeName : "none") === assignee) &&
    (!status || task.status === status) &&
    (!blockedOnly || task.blocked)
  );

  const [today, setToday] = useState(localDay);
  useEffect(() => {
    let timer: number;
    const refresh = () => {
      window.clearTimeout(timer);
      const now = new Date();
      setToday(localDay(now));
      timer = window.setTimeout(refresh, new Date(now).setHours(24, 0, 0, 0) - now.getTime() + 50);
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const reminders = tasks.flatMap(task => {
    const notice = deadlineNotice(task, today);
    return notice && notice.days <= 2 ? [{ task, ...notice }] : [];
  }).sort((a, b) => a.days - b.days);
  const progress = calculateTaskProgress(tasks);
  const done = tasks.filter((task) => task.status === "done").length;
  const assignees = [...new Set(tasks.map((task) => task.assigneeName).filter(Boolean))] as string[];

  const changeTask = (task: Task, nextStatus: TaskStatus, blocked = task.blocked) => {
    const next = transitionTask(task, nextStatus, blocked);
    updateProject(projectId, { tasks: tasks.map(item => item.id === task.id ? next : item) });
    const action = task.status !== nextStatus ? statusLabels[nextStatus]
      : blocked ? "Đã báo vướng mắc ở việc" : "Đã gỡ vướng mắc cho việc";
    const suffix = task.blocked && nextStatus === "done" ? " và bỏ đánh dấu vướng mắc" : "";
    setUndo({ before: task, message: action + " “" + task.title + "”" + suffix });
  };

  const undoChange = () => {
    if (!undo) return;
    const { id, status, blocked, previousStatus } = undo.before;
    updateProject(projectId, {
      tasks: tasks.map(task => task.id === id ? { ...task, status, blocked, previousStatus } : task),
    });
    setUndo(null);
  };

  const toggleDetails = (id: string) => {
    setExpandedTaskIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openAnonymous = () => {
    setReturnTo(`/projects/${projectId}/progress`);
    navigate("/support/anonymous");
  };

  return (
    <>
      <PageHeading
        title={t("Tiến độ dự án")}
        actions={
          <div className="support-cta-row">
            <button className="anonymous-help-cta" type="button" onClick={openAnonymous}>
              <MessageCircleHeart size={18} /> {t("Chia sẻ ẩn danh")}
            </button>
            <button
              className="team-discuss-cta"
              type="button"
              onClick={() => {
                setReturnTo(`/projects/${projectId}/progress`);
                navigate(`/support/anonymous/team?projectId=${encodeURIComponent(projectId)}`);
              }}
            >
              <UsersRound size={18} /> {t("Trao đổi nhóm")}
            </button>
          </div>
        }
      />

      <section className="progress-overview" aria-label={t("Tổng quan tiến độ")}>
        <div className="progress-meter">
          <h2>{t("Tiến độ tổng thể")} <strong>{progress}%</strong></h2>
          <progress aria-label={t("Tỷ lệ hoàn thành")} value={progress} max={100} />
        </div>
        <div className="progress-stats">
          <div><CheckCircle2 /><strong>{done}</strong><span>{t("Hoàn thành")}</span></div>
          <div><CircleDashed /><strong>{tasks.length - done}</strong><span>{t("Còn lại")}</span></div>
          <div><AlertCircle /><strong>{tasks.filter(task => task.blocked).length}</strong><span>{t("Có vướng mắc")}</span></div>
        </div>
      </section>

      {reminders.length > 0 && (
        <details open className="due-list">
          <summary><BellRing size={18} />{t("Công việc cần chú ý")} <b>{reminders.length}</b><ChevronDown size={18} /></summary>
          {reminders.map(({ task, tone, label }) => (
            <div key={task.id}>
              <strong className={"due-" + tone}><Clock3 size={14} />{generated(label)}</strong>
              <span>{taskName(task)}</span>
              <small><UserRound size={15} />{task.assigneeName ? authorLabel(task.assigneeName) : t("Chưa phân công")}</small>
              <button type="button" onClick={() => navigate("/projects/" + projectId + "/planning?task=" + encodeURIComponent(task.id) + "&edit=due")}>
                <CalendarDays size={15} /> {t("Sửa hạn")}
              </button>
            </div>
          ))}
        </details>
      )}

      <section className="board-toolbar">
        <label className="search-field">
          <Search size={17} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={t("Tìm công việc")}
            placeholder={t("Tìm công việc...")}
          />
        </label>
        <DropdownSelect
          value={assignee}
          onChange={setAssignee}
          ariaLabel={t("Lọc theo người phụ trách")}
          icon={<Filter size={16} />}
          options={[
            { value: "all", label: t("Tất cả người phụ trách") },
            { value: "none", label: t("Chưa phân công") },
            ...assignees.map((name) => ({ value: "name:" + name, label: authorLabel(name) })),
          ]}
        />
        <DropdownSelect
          ariaLabel={t("Lọc theo trạng thái")}
          value={status}
          onChange={setStatus}
          options={[{ value: "", label: t("Tất cả trạng thái") }, ...statusOptions.map(option => ({ ...option, label: t(option.label) }))]}
        />
      </section>
      <div className="progress-filters">
        <label><input type="checkbox" checked={blockedOnly}
          onChange={event => setBlockedOnly(event.target.checked)} /> {t("Chỉ hiện việc đang gặp vướng mắc")}</label>
        <span aria-live="polite">{visibleTasks.length}/{tasks.length} {t("công việc")}</span>
        {(query || assignee !== "all" || status || blockedOnly) && (
          <button type="button" className="task-guide-toggle" onClick={() => {
            setQuery("");
            setAssignee("all");
            setStatus("");
            setBlockedOnly(false);
          }}>{t("Xóa bộ lọc")}</button>
        )}
      </div>
      {undo && (
        <div className="progress-undo" role="status">
          <span>{generated(undo.message)}</span>
          <button type="button" className="task-guide-toggle" onClick={undoChange}>{t("Hoàn tác")}</button>
        </div>
      )}
      <section className="progress-task-list">
        {!tasks.length ? (
          <button type="button" className="button secondary" onClick={() => navigate("/projects/" + projectId + "/planning")}>
            {t("Tạo công việc trong Kế hoạch")}
          </button>
        ) : !visibleTasks.length && <p>{t("Không có công việc phù hợp với bộ lọc.")}</p>}
        {visibleTasks.map((task) => {
          const notice = deadlineNotice(task, today);
          const isDone = task.status === "done";
          const expanded = expandedTaskIds.includes(task.id);
          const fallbackGuide = getDefaultTaskGuide(task.title, task.requirementId);
          const steps = task.howToSteps?.filter((s) => s.trim()) ?? fallbackGuide.howToSteps;
          const criteria = task.acceptanceCriteria?.trim() || fallbackGuide.acceptanceCriteria;
          const beginnerTip = task.beginnerTip?.trim() || fallbackGuide.beginnerTip;

          return (
            <article className={`progress-task-card state-${task.status}`} key={task.id}>
              <div className="progress-task-row">
                <div className="progress-task-label">
                  <label className="progress-check-control">
                    <input
                      type="checkbox"
                      checked={isDone}
                      aria-label={t("Hoàn thành") + " " + taskName(task)}
                      onChange={event => changeTask(task, event.target.checked ? "done" : task.previousStatus ?? "todo")}
                    />
                    <span className="progress-task-check">
                      <CheckCircle2 />
                    </span>
                  </label>
                  <span className="progress-task-copy">
                    <strong>
                      {taskName(task)}
                      {task.weekLabel && <em className="week-pill">{generated(task.weekLabel)}</em>}
                    </strong>
                    <small>
                      <UserRound size={14} /> {task.assigneeName ? authorLabel(task.assigneeName) : t("Chưa phân công")}
                      {notice && <b className={"due-" + notice.tone}>{generated(notice.label)}</b>}
                      {task.dueDate && (
                        <>
                          <Clock3 size={14} /> {new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(language === "ja" ? "ja-JP" : "vi-VN")}
                        </>
                      )}
                    </small>
                  </span>
                </div>

                <div className="progress-task-right">
                  <DropdownSelect<TaskStatus>
                    size="compact"
                    ariaLabel={t("Trạng thái") + " " + taskName(task)}
                    value={task.status}
                    onChange={next => changeTask(task, next)}
                    options={statusOptions.map(option => ({ ...option, label: t(option.label) }))}
                  />
                  {!isDone && (
                    <button type="button" className="task-guide-toggle"
                      onClick={() => changeTask(task, task.status, !task.blocked)}>
                      {task.blocked ? t("Đã gỡ vướng mắc") : t("Báo vướng mắc")}
                    </button>
                  )}
                  <button type="button" className="task-guide-toggle"
                    onClick={() => navigate("/projects/" + projectId + "/planning?task=" + encodeURIComponent(task.id))}>
                    {t("Chỉnh sửa")}
                  </button>
                  {task.blocked && (
                    <span className="blocked-label">
                      <AlertCircle size={13} /> {t("Đang gặp vướng mắc")}
                    </span>
                  )}
                  <button
                    type="button"
                    className={`task-guide-toggle ${expanded ? "open" : ""}`}
                    aria-expanded={expanded}
                    onClick={() => toggleDetails(task.id)}
                  >
                    <span>{t("Cách làm & tiêu chí")}</span>
                    <ChevronDown size={15} />
                  </button>
                </div>
              </div>

              {expanded && (
                <div className="progress-task-details">
                  <div className="task-guide-section">
                    <h4>
                      <ListOrdered size={15} /> {t("Cách thực hiện")}
                    </h4>
                    <ol>
                      {steps.map((step, idx) => (
                        <li key={`${task.id}-step-${idx}`}>{taskGuide(task, "howToSteps", step)}</li>
                      ))}
                    </ol>
                  </div>
                  <div className="task-criteria-section">
                    <h4>
                      <CheckSquare size={15} /> {t("Tiêu chí hoàn thành")}
                    </h4>
                    <p>{taskGuide(task, "acceptanceCriteria", criteria)}</p>
                    {beginnerTip && (
                      <div className="task-beginner-tip">
                        <Lightbulb size={14} />
                        <span>
                          <strong>{t("Mẹo cho người mới:")}</strong> {taskGuide(task, "beginnerTip", beginnerTip)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </>
  );
}
