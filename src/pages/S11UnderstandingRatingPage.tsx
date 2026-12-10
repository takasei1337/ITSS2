import {
  Annoyed,
  ArrowLeft,
  FolderKanban,
  Frown,
  Heart,
  Laugh,
  Meh,
  MessageCircleMore,
  Smile,
  Sparkles,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeading } from "../components/UI";
import { useApp } from "../store/AppContext";
import type { UnderstandingRating } from "../types";

const ratings: Array<{ score: 1 | 2 | 3 | 4 | 5; label: string; icon: ReactNode }> = [
  { score: 1, label: "1 · Chưa hiểu mình", icon: <Frown size={22} /> },
  { score: 2, label: "2 · Ít thấu hiểu", icon: <Annoyed size={22} /> },
  { score: 3, label: "3 · Tạm được", icon: <Meh size={22} /> },
  { score: 4, label: "4 · Khá thấu hiểu", icon: <Smile size={22} /> },
  { score: 5, label: "5 · Rất thấu hiểu", icon: <Laugh size={22} /> },
];

const typeLabels = {
  validation: "Lắng nghe",
  encouragement: "Động viên",
  perspective: "Góc nhìn",
  action: "Gợi ý hành động",
};

export function UnderstandingRatingPage() {
  const { state, setRating, rateResponse } = useApp();
  const [searchParams] = useSearchParams();
  const responseIdFromUrl = searchParams.get("responseId");
  const navigate = useNavigate();

  const availableResponses = state.responses.filter((item) => !item.reported);
  const targetResponse =
    availableResponses.find((item) => item.id === responseIdFromUrl) ??
    availableResponses.find((item) => item.id === state.rating?.responseId) ??
    availableResponses[0];

  const existingForTarget = targetResponse?.rating
    ? targetResponse.rating
    : state.rating?.responseId === targetResponse?.id
      ? state.rating
      : null;

  const [score, setScore] = useState<UnderstandingRating["score"] | null>(
    existingForTarget?.score ?? (!targetResponse ? state.rating?.score ?? null : null)
  );
  const [note, setNote] = useState(
    existingForTarget?.note ?? (!targetResponse ? state.rating?.note ?? "" : "")
  );

  useEffect(() => {
    if (existingForTarget) {
      setScore(existingForTarget.score);
      setNote(existingForTarget.note ?? "");
    }
  }, [targetResponse?.id]);

  const returnsToProgress = state.returnTo.includes("/progress");
  const post = state.anonymousPost;

  const saveScoreAndNote = (value: UnderstandingRating["score"], nextNote: string) => {
    const payload: UnderstandingRating = {
      score: value,
      note: nextNote.trim() || undefined,
      responseId: targetResponse?.id,
      postId: targetResponse?.postId ?? post?.id,
      responseContent: targetResponse?.content,
      responseType: targetResponse?.responseType,
      ratedAt: new Date().toISOString(),
    };
    if (targetResponse) {
      rateResponse(targetResponse.id, payload);
    } else {
      setRating(payload);
    }
  };

  const selectScore = (value: UnderstandingRating["score"]) => {
    setScore(value);
    saveScoreAndNote(value, note);
  };

  const updateNote = (value: string) => {
    setNote(value);
    if (score) {
      saveScoreAndNote(score, value);
    }
  };

  return (
    <main className="support-page rating-page">
      <div className="support-container">
        <PageHeading
          title="Bạn cảm thấy mình được thấu hiểu ở mức nào?"
          actions={
            <button
              className="button ghost small-btn"
              type="button"
              onClick={() => navigate("/support/anonymous/responses")}
            >
              <ArrowLeft size={16} /> Quay lại phản hồi đồng cảm
            </button>
          }
        />

        {targetResponse && (
          <section className="rated-target-preview" aria-label="Phản hồi đang được đánh giá">
            <div className="rated-target-head">
              <Sparkles size={15} />
              <span>
                Phản hồi đang đánh giá · {typeLabels[targetResponse.responseType]}
              </span>
            </div>
            <p>“{targetResponse.content}”</p>
          </section>
        )}

        <section className="rating-card">
          <fieldset>
            <legend className="sr-only">Mức độ được thấu hiểu</legend>
            <div className="rating-options">
              {ratings.map((item) => (
                <label className={score === item.score ? "selected" : ""} key={item.score}>
                  <input
                    type="radio"
                    name="understanding"
                    value={item.score}
                    checked={score === item.score}
                    onChange={() => selectScore(item.score)}
                  />
                  <span className="rating-emoji">{item.icon}</span>
                  <span className="rating-number">{item.score}</span>
                  <strong>{item.label}</strong>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="form-field">
            <span>
              Điều gì trong phản hồi giúp ích cho bạn? <small>(không bắt buộc)</small>
            </span>
            <textarea
              rows={4}
              value={note}
              onChange={(event) => updateNote(event.target.value)}
              placeholder="Ví dụ: Phản hồi giúp mình nhìn vấn đề nhỏ hơn và dễ bắt đầu hơn..."
            />
          </label>

          {score && (
            <p className="rating-saved" role="status">
              <Heart size={17} /> Đã lưu đánh giá mức {score}
              {targetResponse ? ` cùng phản hồi (${typeLabels[targetResponse.responseType]})` : ""}
            </p>
          )}
        </section>

        {score && (
          <section className="next-step-card">
            <h2>Bạn muốn làm gì tiếp theo?</h2>
            <div className="next-step-grid">
              {score <= 2 ? (
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      targetResponse
                        ? `/support/anonymous/responses?switch=${encodeURIComponent(targetResponse.id)}`
                        : "/support/anonymous/responses"
                    )
                  }
                >
                  <MessageCircleMore />
                  <span>
                    <strong>Xem phản hồi khác</strong>
                    <small>Chuyển sang đọc một phản hồi khác phù hợp hơn</small>
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate(returnsToProgress ? state.returnTo : "/projects")}
                >
                  {returnsToProgress ? <ArrowLeft /> : <FolderKanban />}
                  <span>
                    <strong>
                      {returnsToProgress ? "Về theo dõi tiến độ" : "Về danh sách dự án"}
                    </strong>
                    <small>
                      {returnsToProgress
                        ? "Tiếp tục công việc đang làm"
                        : "Chọn hoặc tạo một dự án"}
                    </small>
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate("/support/anonymous")}
              >
                <ArrowLeft />
                <span>
                  <strong>Về chia sẻ ẩn danh</strong>
                  <small>Quay lại trang đầu phần chia sẻ ẩn danh</small>
                </span>
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
