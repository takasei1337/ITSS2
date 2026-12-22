import { t, requirementName } from "../i18n";
import { AlertTriangle, CheckCircle2, ClipboardCheck, MonitorSmartphone, NotebookText, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeading } from "../components/UI";
import { useApp } from "../store/AppContext";
import type { CompletionState } from "../types";
import { hasCompletedWork, unfinishedRequired } from "../utils/project";

const checks = [
  { key: "requirements" as const, title: "Tính năng bắt buộc hoạt động", description: "Các yêu cầu “Phải có” đã được kiểm tra.", icon: ClipboardCheck },
  { key: "responsive" as const, title: "Hiển thị tốt trên mọi thiết bị", description: "Dùng được trên máy tính và điện thoại.", icon: MonitorSmartphone },
  { key: "criticalBugs" as const, title: "Không còn lỗi nghiêm trọng", description: "Không có lỗi chặn luồng chính.", icon: ShieldCheck },
  { key: "guide" as const, title: "Có hướng dẫn sử dụng", description: "Người dùng mới biết cách bắt đầu.", icon: NotebookText },
];

export function CompletionPage({ projectId }: { projectId: string }) {
  const { state, updateProject } = useApp();
  const project = state.projects.find((item) => item.id === projectId)!;
  const { completion } = project;
  const completedChecks = checks.filter((item) => completion[item.key]).length;
  const unfinishedMust = unfinishedRequired(project);

  const toggleCheck = (key: keyof Pick<CompletionState, "requirements" | "responsive" | "criticalBugs" | "guide">, checked: boolean) => {
    const next = { ...completion, [key]: checked };
    updateProject(projectId, { completion: next });
  };

  return (
    <>
      <PageHeading
        title={t("Kiểm tra hoàn thiện")}
      />
      {!unfinishedMust.length && !hasCompletedWork(project) && (
        <div className="inline-alert warning">
          <AlertTriangle />
          <span>{t("Hoàn thành ít nhất một công việc để mở Kết quả.")}{" "}
            <Link to={"/projects/" + projectId + (project.tasks.length ? "/progress" : "/planning")}>
              {project.tasks.length ? t("Xem tiến độ") : t("Thêm công việc")}
            </Link>
          </span>
        </div>
      )}
      {unfinishedMust.length > 0 && <div className="inline-alert warning"><AlertTriangle /><div><strong>{t("Còn")} {unfinishedMust.length} {t("yêu cầu bắt buộc chưa có công việc hoàn thành")}</strong><p>{unfinishedMust.map(requirementName).join(", ")}</p></div></div>}
      <section className="checklist-card completion-single">
        <header><div><h2>{t("Danh sách kiểm tra")}</h2><p>{completedChecks}/{checks.length} {t("mục đã xác nhận")}</p></div><div className="mini-progress"><span style={{ width: `${(completedChecks / checks.length) * 100}%` }} /></div></header>
        {checks.map((item) => {
          const Icon = item.icon;
          return <label className={`check-item ${completion[item.key] ? "checked" : ""}`} key={item.key}><input type="checkbox" checked={completion[item.key]} onChange={(event) => toggleCheck(item.key, event.target.checked)} /><span className="check-visual"><CheckCircle2 /></span><Icon className="check-icon" /><span><strong>{t(item.title)}</strong><small>{t(item.description)}</small></span></label>;
        })}
      </section>
    </>
  );
}
