import { t, generated } from "../i18n";
import {
  ArrowRight,
  Check,
  Flag,
  Heart,
  MessageCircleHeart,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { useEffect, useMemo } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { PageHeading } from "../components/UI";
import {
  DESIRED_TO_RESPONSE_TYPE,
  findSimilarExperiences,
  normalizeMoodLabel,
} from "../data/mockResponses";
import { useApp } from "../store/AppContext";
import type { AnonymousPost } from "../types";

const typeLabels = {
  validation: "Lắng nghe",
  encouragement: "Động viên",
  perspective: "Góc nhìn",
  action: "Gợi ý hành động",
};

const desiredLabels: Record<AnonymousPost["desiredResponse"], string> = {
  listen: "Chỉ cần được lắng nghe",
  encourage: "Muốn nhận lời động viên",
  perspective: "Muốn nghe góc nhìn khác",
  action: "Muốn nhận gợi ý hành động",
};

export function EmpathyResponsesPage() {
  const { state, updateResponse } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const postId = params.get("postId") ?? state.anonymousPost?.id;
  const post = state.anonymousPosts?.find(item => item.id === postId);
  const skipId = params.get("switch");
  const responses = state.responses.filter(response => response.postId === postId && !response.reported);
  const previous = responses.findIndex(response => response.id === skipId);
  if (previous >= 0) responses.push(...responses.splice(0, previous + 1));
  const firstResponse = responses[0];
  const preferredType = post ? DESIRED_TO_RESPONSE_TYPE[post.desiredResponse] : undefined;

  const similarExperiences = useMemo(
    () => (post ? findSimilarExperiences(post) : []),
    [post]
  );

  useEffect(() => {
    if (!skipId) return;
    const frame = requestAnimationFrame(() => {
      const card = document.querySelector<HTMLElement>(".response-card");
      card?.focus({ preventScroll: true });
      card?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [skipId]);

  if (!post) return <Navigate replace to="/support/anonymous" />;
  return (
    <main className="support-page">
      <div className="support-container">
        <PageHeading
          title={t("Bạn không cô đơn")}
          actions={firstResponse &&
            <div className="heading-actions">
              <button
                className="button support small-btn"
                type="button"
                onClick={() => navigate("/support/anonymous/rating?responseId=" + encodeURIComponent(firstResponse.id))}
              >
                {t("Đánh giá mức độ được thấu hiểu")} <ArrowRight size={16} />
              </button>
            </div>
          }
        />

        {post && (
          <section className="original-post">
            <span>
              <MessageCircleHeart />
            </span>
            <div>
              <small>
                {t(normalizeMoodLabel(post.topic))} ({t(desiredLabels[post.desiredResponse])})
              </small>
              {post.projectName && <div>{t("Dự án:")} {post.projectId === "group-capstone" ? t(post.projectName) : post.projectName}</div>}
              {post.relatedTaskTitle && <div>{t("Công việc:")} {generated(post.relatedTaskTitle)}</div>}
              <p>{post.content}</p>
            </div>
          </section>
        )}

        {similarExperiences.length > 0 && (
          <section className="similar-experiences-section" aria-label={t("Trải nghiệm tương tự")}>
            <div className="similar-exp-head">
              <UsersRound size={17} />
              <h2>{t("Trải nghiệm tương tự với cảm xúc của bạn")}</h2>
            </div>
            <div className="similar-exp-grid">
              {similarExperiences.map((exp) => (
                <article className="similar-exp-card" key={exp.id}>
                  <small>{t(exp.topic)}</small>
                  <p>{t(exp.situation)}</p>
                  <blockquote>
                    <strong>{t("Cách nhóm đã vượt qua:")}</strong> {t(exp.lesson)}
                  </blockquote>
                </article>
              ))}
            </div>
          </section>
        )}

        <div className="responses-head">
          <div>
            <h2>{t("Danh sách phản hồi phù hợp (")}{responses.length})</h2>
          </div>
        </div>

        {!responses.length && <p>{t("Không còn phản hồi nào để hiển thị.")}</p>}
        {responses.length > 0 && (
          <section className="response-list">
            {responses.map((item, idx) => (
              <article className="response-card" tabIndex={-1} key={item.id}>
                <header>
                  <span className={`response-avatar avatar-${(idx % 3) + 1}`}>
                    <Sparkles />
                  </span>
                  <div>
                    <strong>{t("Người đồng hành ẩn danh #")}{item.id.split("-").at(-1)}</strong>
                    <small>{t(typeLabels[item.responseType])}</small>
                  </div>
                  <div className="response-badges-right">
                    {preferredType === item.responseType && (
                      <span className="response-match-badge">{t("Khớp mong muốn")}</span>
                    )}
                    {item.rating && (
                      <span className="response-rated-badge">
                        {t("Đã đánh giá:")} {item.rating.score}/5
                      </span>
                    )}
                  </div>
                </header>
                <p>{generated(item.content)}</p>
                <footer>
                  <button
                    className={item.helpful ? "active" : ""}
                    type="button"
                    onClick={() => updateResponse(item.id, { helpful: !item.helpful })}
                  >
                    {item.helpful ? <Check /> : <Heart />}{" "}
                    {item.helpful ? t("Đã đánh dấu hữu ích") : t("Hữu ích")}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateResponse(item.id, { reported: true })}
                  >
                    <Flag /> {t("Báo cáo")}
                  </button>
                  <button
                    className="response-rate-btn"
                    type="button"
                    onClick={() =>
                      navigate(`/support/anonymous/rating?responseId=${encodeURIComponent(item.id)}`)
                    }
                  >
                    {t("Đánh giá phản hồi này")} <ArrowRight size={15} />
                  </button>
                </footer>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
