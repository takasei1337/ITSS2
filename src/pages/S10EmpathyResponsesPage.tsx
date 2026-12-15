import {
  ArrowLeft,
  ArrowRight,
  Check,
  Flag,
  Heart,
  MessageCircleHeart,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeading } from "../components/UI";
import {
  createMockResponses,
  DESIRED_TO_RESPONSE_TYPE,
  findSimilarExperiences,
  MOOD_OPTIONS,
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
  const {
    state,
    setAnonymousPost,
    setResponses,
    updateResponse,
  } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!state.anonymousPost) {
      const post: AnonymousPost = {
        id: "sample-post",
        topic: MOOD_OPTIONS[0],
        content:
          "Mình đang cố hoàn thành dự án nhưng càng làm càng thấy có quá nhiều việc. Mình không biết nên bỏ bớt phần nào và bắt đầu từ đâu.",
        desiredResponse: "perspective",
        createdAt: new Date().toISOString(),
      };
      setAnonymousPost(post);
      setResponses(createMockResponses(post));
    } else if (!state.responses.length || state.responses[0]?.postId !== state.anonymousPost.id) {
      setResponses(createMockResponses(state.anonymousPost));
    }
  }, []);

  const post = state.anonymousPost;
  const responses = state.responses.filter((response) => !response.reported);
  const firstResponse = responses[0];
  const preferredType = post ? DESIRED_TO_RESPONSE_TYPE[post.desiredResponse] : undefined;

  const similarExperiences = useMemo(
    () => (post ? findSimilarExperiences(post) : []),
    [post]
  );

  return (
    <main className="support-page">
      <div className="support-container">
        <PageHeading
          title="Bạn không cô đơn"
          actions={
            <div className="heading-actions">
              <button
                className="button ghost small-btn"
                type="button"
                onClick={() => navigate("/support/anonymous")}
              >
                <ArrowLeft size={16} /> Quay lại chia sẻ ẩn danh
              </button>
              <button
                className="button support small-btn"
                type="button"
                onClick={() =>
                  navigate(
                    firstResponse
                      ? `/support/anonymous/rating?responseId=${encodeURIComponent(firstResponse.id)}`
                      : "/support/anonymous/rating"
                  )
                }
              >
                Đánh giá mức độ được thấu hiểu <ArrowRight size={16} />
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
                Chia sẻ của bạn · {normalizeMoodLabel(post.topic)} · {desiredLabels[post.desiredResponse]}
                {post.projectName ? ` · Dự án: ${post.projectName}` : ""}
                {post.relatedTaskTitle ? ` · Task: ${post.relatedTaskTitle}` : ""}
              </small>
              <p>{post.content}</p>
            </div>
          </section>
        )}

        {similarExperiences.length > 0 && (
          <section className="similar-experiences-section" aria-label="Trải nghiệm tương tự">
            <div className="similar-exp-head">
              <UsersRound size={17} />
              <h2>Trải nghiệm tương tự với cảm xúc của bạn</h2>
            </div>
            <div className="similar-exp-grid">
              {similarExperiences.map((exp) => (
                <article className="similar-exp-card" key={exp.id}>
                  <small>{exp.topic}</small>
                  <p>{exp.situation}</p>
                  <blockquote>
                    <strong>Cách nhóm đã vượt qua:</strong> {exp.lesson}
                  </blockquote>
                </article>
              ))}
            </div>
          </section>
        )}

        <div className="responses-head">
          <div>
            <h2>Danh sách phản hồi phù hợp ({responses.length})</h2>
          </div>
        </div>

        {responses.length > 0 && (
          <section className="response-list">
            {responses.map((item, idx) => (
              <article className="response-card" key={item.id}>
                <header>
                  <span className={`response-avatar avatar-${(idx % 3) + 1}`}>
                    <Sparkles />
                  </span>
                  <div>
                    <strong>Người đồng hành ẩn danh #{idx + 1}</strong>
                    <small>
                      Phù hợp cảm xúc · {typeLabels[item.responseType]}
                    </small>
                  </div>
                  <div className="response-badges-right">
                    {preferredType === item.responseType && (
                      <span className="response-match-badge">Khớp mong muốn</span>
                    )}
                    {item.rating && (
                      <span className="response-rated-badge">
                        Đã đánh giá: {item.rating.score}/5
                      </span>
                    )}
                  </div>
                </header>
                <p>{item.content}</p>
                <footer>
                  <button
                    className={item.helpful ? "active" : ""}
                    type="button"
                    onClick={() => updateResponse(item.id, { helpful: !item.helpful })}
                  >
                    {item.helpful ? <Check /> : <Heart />}{" "}
                    {item.helpful ? "Đã đánh dấu hữu ích" : "Hữu ích"}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateResponse(item.id, { reported: true })}
                  >
                    <Flag /> Báo cáo
                  </button>
                  <button
                    className="response-rate-btn"
                    type="button"
                    onClick={() =>
                      navigate(`/support/anonymous/rating?responseId=${encodeURIComponent(item.id)}`)
                    }
                  >
                    Đánh giá phản hồi này <ArrowRight size={15} />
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
