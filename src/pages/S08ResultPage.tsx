import { t, projectText, requirementName, technology } from "../i18n";
import { Award, CheckCircle2, Code2, Flag, Lightbulb, ListChecks, Send, Trophy } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeading } from "../components/UI";
import { useApp } from "../store/AppContext";
import { getProjectProgress, getProjectDisplayStatus, isRequirementDone } from "../utils/project";

export function ResultPage({ projectId }: { projectId: string }) {
  const { state, updateProject } = useApp();
  const project = state.projects.find((item) => item.id === projectId)!;
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState(project.feedback ?? "");
  const [feedbackStatus, setFeedbackStatus] = useState<"" | "error" | "success">("");


  const doneTasks = project.tasks.filter((task) => task.status === "done");
  const mustRequirements = project.requirements.filter((item) => item.priority === "must");
  const progress = getProjectProgress(project);

  const submitFeedback = () => {
    if (!feedback.trim()) {
      setFeedbackStatus("error");
      return;
    }
    updateProject(projectId, { feedback: feedback.trim() });
    setFeedbackStatus("success");
  };

  return (
    <>
      <section className="result-hero">
        <span className="result-icon"><Trophy /></span>
        <h1>{projectText(project, project.name)}</h1>
        <div className="result-status"><CheckCircle2 size={17} /> {getProjectDisplayStatus(project) === "completed" ? t("Đã hoàn thành") : t("Đã kiểm tra yêu cầu bắt buộc")}</div>
      </section>
      <PageHeading
        title={t("Nhìn lại hành trình")}
      />
      <section className="result-metrics">
        <div><Flag /><strong>{mustRequirements.length}</strong><span>{t("Yêu cầu bắt buộc")}</span></div>
        <div><ListChecks /><strong>{doneTasks.length}/{project.tasks.length}</strong><span>{t("Công việc hoàn thành")}</span></div>
        <div><Award /><strong>{progress}%</strong><span>{t("Tỷ lệ hoàn thành")}</span></div>
      </section>
      <div className="result-grid">
        <section className="result-card">
          <header><Lightbulb /><h2>{t("Giá trị dự án")}</h2></header>
          <p>{projectText(project, project.objective || project.problemStatement)}</p>
          <h3>{t("Vấn đề đã chọn")}</h3><p>{projectText(project, project.problemStatement)}</p>
          <h3>{t("Người dùng mục tiêu")}</h3><p>{projectText(project, project.targetUsers) || t("Chưa xác định")}</p>
        </section>
        <section className="result-card">
          <header><Code2 /><h2>{t("Công nghệ")}</h2></header>
          <dl className="technology-summary">
            <div><dt>{t("Frontend")}</dt><dd>{technology(project.technologies.frontend) || t("Chưa chọn")}</dd></div>
            <div><dt>{t("Backend")}</dt><dd>{technology(project.technologies.backend) || t("Chưa chọn")}</dd></div>
            <div><dt>{t("Database")}</dt><dd>{technology(project.technologies.database) || t("Chưa chọn")}</dd></div>
            <div><dt>{t("Hosting")}</dt><dd>{technology(project.technologies.hosting) || t("Chưa chọn")}</dd></div>
          </dl>
        </section>
        <section className="result-card full">
          <header><CheckCircle2 /><h2>{t("Phạm vi đã hoàn thành")}</h2></header>
          <div className="result-list">
            {mustRequirements.map((requirement) => {
              const done = isRequirementDone(project, requirement);
              return <div key={requirement.id}><span className={done ? "done" : "pending"}>{done ? <CheckCircle2 /> : <ListChecks />}</span><div><strong>{requirementName(requirement)}</strong><p>{done ? t("Đã có công việc hoàn thành") : t("Chưa hoàn thành trong phiên này")}</p></div></div>;
            })}
          </div>
        </section>
        <section className="result-card full reflection">
          <header><Lightbulb /><h2>{t("Bạn thấy luồng này có giúp bạn tự tin bắt đầu dự án không?")}</h2></header>
          <textarea value={feedback} rows={4} onChange={(event) => { setFeedback(event.target.value); setFeedbackStatus(""); }} placeholder={t("Chia sẻ điều hữu ích hoặc điểm bạn vẫn còn băn khoăn...")} />
          {feedbackStatus === "error" && <p className="field-error" role="alert">{t("Hãy nhập góp ý trước khi gửi.")}</p>}
          {feedbackStatus === "success" && <p className="feedback-success" role="status">{t("Cảm ơn bạn đã gửi góp ý!")}</p>}
          <button className="button primary" type="button" onClick={submitFeedback}><Send size={17} /> {t("Gửi góp ý")}</button>
        </section>
      </div>
    </>
  );
}
