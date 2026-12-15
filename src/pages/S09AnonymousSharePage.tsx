import {
  BookOpen,
  CheckCircle2,
  Clock3,
  Compass,
  EyeOff,
  Filter,
  Heart,
  HeartHandshake,
  Lightbulb,
  MessageCircleMore,
  Send,
  ShieldCheck,
  Users,
  UsersRound,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { DropdownSelect, FieldError, PageHeading } from "../components/UI";
import { createMockResponses, MOOD_OPTIONS, normalizeMoodLabel } from "../data/mockResponses";
import { useApp } from "../store/AppContext";
import type { AnonymousPost } from "../types";

const responseTypes = [
  { id: "listen" as const, title: "Chỉ cần được lắng nghe", description: "Không cần lời khuyên ngay lúc này" },
  { id: "encourage" as const, title: "Muốn nhận lời động viên", description: "Một chút khích lệ để tiếp tục" },
  { id: "perspective" as const, title: "Muốn nghe góc nhìn khác", description: "Nhìn vấn đề từ một hướng mới" },
  { id: "action" as const, title: "Muốn nhận gợi ý hành động", description: "Một bước nhỏ có thể làm tiếp" },
];

const moodIcons: Record<string, ReactNode> = {
  "Lo lắng, mất phương hướng": <Compass size={16} />,
  "Áp lực vì tiến độ": <Clock3 size={16} />,
  "Thiếu kỹ năng hoặc kinh nghiệm": <BookOpen size={16} />,
  "Khó phối hợp với nhóm": <Users size={16} />,
  "Muốn tìm một góc nhìn khác": <Lightbulb size={16} />,
};

export function AnonymousSharePage() {
  const {
    state,
    currentProject,
    setAnonymousPost,
    setResponses,
    sharePostToTeam,
    addCommunityComment,
    toggleCommunityCommentHelpful,
  } = useApp();
  const [topic, setTopic] = useState<string>(MOOD_OPTIONS[0]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    () => currentProject?.id ?? state.projects[0]?.id ?? ""
  );
  const [relatedTaskTitle, setRelatedTaskTitle] = useState<string>("");
  const [content, setContent] = useState("");
  const [desiredResponse, setDesiredResponse] = useState<AnonymousPost["desiredResponse"]>("listen");
  const [shareWithTeam, setShareWithTeam] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [personalMoodFilter, setPersonalMoodFilter] = useState("all");
  const [personalProjectFilter, setPersonalProjectFilter] = useState("all");
  const [communityCommentDrafts, setCommunityCommentDrafts] = useState<Record<string, string>>({});
  const [communityAuthorDrafts, setCommunityAuthorDrafts] = useState<Record<string, string>>({});
  const [communityCommentErrors, setCommunityCommentErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();

  const moodOptions = MOOD_OPTIONS.map((mood) => ({
    value: mood,
    label: mood,
    icon: moodIcons[mood],
  }));

  const projectOptions = useMemo(
    () => [
      { value: "", label: "Chung (không gắn dự án cụ thể)" },
      ...state.projects.map((project) => ({
        value: project.id,
        label: project.name,
      })),
    ],
    [state.projects]
  );

  const selectedProject = state.projects.find((project) => project.id === selectedProjectId);

  const taskOptions = useMemo(() => {
    const tasks = selectedProject?.tasks ?? [];
    return [
      { value: "", label: "Khó khăn chung (không gắn task cụ thể)" },
      ...tasks.map((task) => ({
        value: task.title,
        label: `Task: ${task.title}`,
      })),
    ];
  }, [selectedProject]);

  const handleProjectChange = (nextProjectId: string) => {
    setSelectedProjectId(nextProjectId);
    setRelatedTaskTitle("");
  };

  const createLatestPost = () => {
    if (content.trim().length < 20) {
      setError("Hãy chia sẻ thêm một chút để nhận phản hồi phù hợp hơn.");
      return null;
    }
    const post: AnonymousPost = {
      id: `post-${Date.now()}`,
      projectId: selectedProject?.id,
      projectName: selectedProject?.name,
      topic,
      content: content.trim(),
      desiredResponse,
      relatedTaskTitle: relatedTaskTitle || undefined,
      shareWithTeam,
      createdAt: new Date().toISOString(),
    };
    setAnonymousPost(post);
    setResponses(createMockResponses(post));
    if (shareWithTeam) {
      sharePostToTeam(post);
    }
    return post;
  };

  const submit = () => {
    if (!createLatestPost()) return;
    setSubmitting(true);
    window.setTimeout(() => navigate("/support/anonymous/responses"), 450);
  };

  return (
    <main className="support-page">
      <div className="support-container">
        <PageHeading
          title="Chia sẻ cảm xúc"
          actions={
            <div className="heading-actions">
              <button
                className="button secondary small-btn"
                type="button"
                onClick={() => navigate("/support/anonymous/team")}
              >
                <UsersRound size={16} /> Trao đổi nhóm
              </button>
            </div>
          }
        />

        <section className="privacy-card">
          <span>
            <EyeOff />
          </span>
          <div>
            <h2>Danh tính của bạn được bảo vệ</h2>
            <p>Tên, dự án và thông tin cá nhân của bạn sẽ không hiển thị cùng bài chia sẻ.</p>
          </div>
          <ShieldCheck />
        </section>

        <section className="share-form-card">
          <div className="form-field">
            <span>Tâm trạng hiện tại</span>
            <DropdownSelect
              value={topic}
              onChange={setTopic}
              options={moodOptions}
              ariaLabel="Tâm trạng hiện tại"
              fullWidth
            />
          </div>

          <div className="form-grid">
            <div className="form-field">
              <span>Dự án đang thực hiện (tùy chọn)</span>
              <DropdownSelect
                value={selectedProjectId}
                onChange={handleProjectChange}
                options={projectOptions}
                ariaLabel="Dự án liên quan"
                fullWidth
              />
            </div>

            <div className="form-field">
              <span>Công việc / tình huống liên quan (tùy chọn)</span>
              <DropdownSelect
                value={relatedTaskTitle}
                onChange={setRelatedTaskTitle}
                options={taskOptions}
                ariaLabel="Công việc liên quan"
                fullWidth
              />
            </div>
          </div>

          <label className="form-field">
            <span>
              Bạn đang gặp điều gì? <b>*</b>
            </span>
            <textarea
              autoFocus
              rows={6}
              maxLength={1000}
              value={content}
              onChange={(event) => {
                setContent(event.target.value);
                setError("");
              }}
              placeholder="Ví dụ: Mình đã lên kế hoạch nhưng càng làm càng thấy áp lực vì deadline gần tới..."
            />
            <small className="character-count">{content.length}/1000</small>
            <FieldError>{error}</FieldError>
          </label>

          <fieldset>
            <legend>Bạn muốn nhận phản hồi như thế nào?</legend>
            <div className="response-type-grid">
              {responseTypes.map((item) => (
                <label className={desiredResponse === item.id ? "selected" : ""} key={item.id}>
                  <input
                    type="radio"
                    name="responseType"
                    value={item.id}
                    checked={desiredResponse === item.id}
                    onChange={() => setDesiredResponse(item.id)}
                  />
                  <HeartHandshake />
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className={`team-share-optin ${shareWithTeam ? "checked" : ""}`}>
            <input
              type="checkbox"
              checked={shareWithTeam}
              onChange={(event) => setShareWithTeam(event.target.checked)}
            />
            <span className="team-optin-check">
              <CheckCircle2 size={16} />
            </span>
            <span className="team-optin-copy">
              <strong>Mở trao đổi ẩn danh với nhóm</strong>
              <small>
                Nếu chọn, bài viết sẽ được chia sẻ vào mục Trao đổi nhóm dưới tên “Thành viên ẩn danh” để đồng đội cùng góp ý.
              </small>
            </span>
          </label>
        </section>

        <div className="support-actions end">
          <button className="button support" type="button" disabled={submitting} onClick={submit}>
            {submitting ? (
              "Đang đăng..."
            ) : (
              <>
                <Send /> Đăng ẩn danh
              </>
            )}
          </button>
        </div>

        <section className="personal-share-section" aria-label="Bài viết cá nhân đã chia sẻ">
          <header className="personal-share-head">
            <div>
              <h2>Bài viết cá nhân sau khi chia sẻ</h2>
            </div>
            {(state.anonymousPosts ?? []).length > 0 && (
              <div className="personal-share-filters">
                <DropdownSelect
                  value={personalMoodFilter}
                  onChange={setPersonalMoodFilter}
                  ariaLabel="Lọc chia sẻ cá nhân theo cảm xúc"
                  icon={<Filter size={15} />}
                  options={[
                    { value: "all", label: "Tất cả cảm xúc" },
                    ...MOOD_OPTIONS.map((mood) => ({
                      value: normalizeMoodLabel(mood),
                      label: mood,
                    })),
                  ]}
                />
                <DropdownSelect
                  value={personalProjectFilter}
                  onChange={setPersonalProjectFilter}
                  ariaLabel="Lọc chia sẻ cá nhân theo dự án"
                  options={[
                    { value: "all", label: "Tất cả dự án" },
                    ...state.projects.map((proj) => ({ value: proj.id, label: proj.name })),
                  ]}
                />
              </div>
            )}
          </header>

          {(() => {
            const personalPosts = (state.anonymousPosts ?? []).filter((item) => {
              const moodMatch =
                personalMoodFilter === "all" ||
                normalizeMoodLabel(item.topic) === personalMoodFilter;
              const projMatch =
                personalProjectFilter === "all" || item.projectId === personalProjectFilter;
              return moodMatch && projMatch;
            });

            if (!(state.anonymousPosts ?? []).length) {
              return (
                <p className="personal-share-empty">
                  Chưa có bài viết cá nhân nào. Khi bạn bấm “Đăng ẩn danh”, bài viết sẽ được lưu tại đây để xem lại và lọc theo cảm xúc hoặc dự án.
                </p>
              );
            }

            if (!personalPosts.length) {
              return (
                <p className="personal-share-empty">
                  Không có bài viết cá nhân nào khớp bộ lọc hiện tại.
                </p>
              );
            }

            return (
              <div className="personal-share-list">
                {personalPosts.map((item) => {
                  const moodLabel = normalizeMoodLabel(item.topic);
                  const communityThread = (state.communityShares ?? []).find(
                    (share) => share.id === item.id
                  );
                  const teamThread = (state.teamDiscussions ?? []).find(
                    (disc) => disc.sourcePostId === item.id
                  );
                  const syncedComments = [
                    ...(communityThread?.comments ?? []),
                    ...(teamThread?.comments ?? []),
                  ];
                  return (
                    <article className="personal-share-card" key={item.id}>
                      <div className="personal-share-meta">
                        <span className="sample-mood-tag">
                          {moodIcons[moodLabel]} {moodLabel}
                        </span>
                        {item.projectName && (
                          <span className="team-project-pill">{item.projectName}</span>
                        )}
                        {item.relatedTaskTitle && (
                          <span className="team-task-pill">Task: {item.relatedTaskTitle}</span>
                        )}
                        {item.shareWithTeam && (
                          <span className="response-match-badge">Đã mở trao đổi nhóm</span>
                        )}
                      </div>
                      <p>{item.content}</p>
                      {syncedComments.length > 0 && (
                        <div className="team-comments-block" style={{ marginBottom: 12 }}>
                          <div className="team-comments-title">
                            <MessageCircleMore size={15} />
                            <strong>Phản hồi đã nhận</strong>
                          </div>
                          <ul className="team-comment-list">
                            {syncedComments.map((comment) => (
                              <li key={comment.id} className="team-comment-item">
                                <div className="team-comment-meta">
                                  <strong>{comment.authorName}</strong>
                                  <small>{comment.createdAt}</small>
                                </div>
                                <p>{comment.content}</p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <div className="personal-share-actions">
                        <button
                          className="button secondary small-btn"
                          type="button"
                          onClick={() => {
                            setAnonymousPost(item);
                            setResponses(createMockResponses(item));
                            navigate("/support/anonymous/responses");
                          }}
                        >
                          <MessageCircleMore size={15} /> Xem phản hồi đồng cảm
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            );
          })()}
        </section>

        <section className="sample-share-section">
          <header>
            <h2>Chia sẻ ẩn danh từ cộng đồng</h2>
          </header>
          <div className="team-discussion-list">
            {(state.communityShares ?? []).map((item) => {
              const draft = communityCommentDrafts[item.id] ?? "";
              const authorDraft = communityAuthorDrafts[item.id] ?? "";
              const commentErr = communityCommentErrors[item.id] ?? "";
              return (
                <article className="team-discussion-card" key={item.id}>
                  <header className="team-discussion-header">
                    <div className="team-author-wrap">
                      <span className="team-avatar">
                        <UsersRound size={17} />
                      </span>
                      <div>
                        <div className="team-author-title">
                          <strong>Thành viên cộng đồng</strong>
                          <span className="team-mood-pill">{item.mood}</span>
                        </div>
                        <small>{item.createdAt}</small>
                      </div>
                    </div>
                  </header>

                  <p className="team-post-content">{item.content}</p>

                  <div className="team-comments-block">
                    <div className="team-comments-title">
                      <MessageCircleMore size={15} />
                      <strong>Phản hồi từ cộng đồng</strong>
                    </div>

                    {item.comments.length > 0 ? (
                      <ul className="team-comment-list">
                        {item.comments.map((comment) => (
                          <li key={comment.id} className="team-comment-item">
                            <div className="team-comment-meta">
                              <strong>{comment.authorName}</strong>
                              <small>{comment.createdAt}</small>
                            </div>
                            <p>{comment.content}</p>
                            <button
                              className={`team-comment-helpful ${comment.helpful ? "active" : ""}`}
                              type="button"
                              onClick={() => toggleCommunityCommentHelpful(item.id, comment.id)}
                            >
                              <Heart size={13} />{" "}
                              {comment.helpful ? "Hữu ích" : "Đánh dấu hữu ích"}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="team-no-comments">
                        Chưa có phản hồi nào. Hãy để lại một lời động viên hoặc góp ý!
                      </p>
                    )}

                    <form
                      className="team-comment-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (draft.trim().length < 4) {
                          setCommunityCommentErrors((prev) => ({
                            ...prev,
                            [item.id]: "Hãy viết phản hồi ít nhất 4 ký tự.",
                          }));
                          return;
                        }
                        addCommunityComment(item.id, authorDraft, draft);
                        setCommunityCommentDrafts((prev) => ({ ...prev, [item.id]: "" }));
                        setCommunityCommentErrors((prev) => ({ ...prev, [item.id]: "" }));
                      }}
                    >
                      <div className="team-comment-author-row">
                        <input
                          value={authorDraft}
                          onChange={(event) =>
                            setCommunityAuthorDrafts((prev) => ({
                              ...prev,
                              [item.id]: event.target.value,
                            }))
                          }
                          placeholder="Tên hiển thị (để trống nếu muốn giữ 'Thành viên ẩn danh')"
                        />
                      </div>
                      <div className="team-comment-input-row">
                        <textarea
                          rows={2}
                          value={draft}
                          onChange={(event) => {
                            setCommunityCommentDrafts((prev) => ({
                              ...prev,
                              [item.id]: event.target.value,
                            }));
                            if (commentErr) {
                              setCommunityCommentErrors((prev) => ({ ...prev, [item.id]: "" }));
                            }
                          }}
                          placeholder="Viết bình luận hoặc phản hồi chia sẻ cùng cộng đồng..."
                        />
                        <button className="button secondary small-btn" type="submit">
                          <Send size={15} /> Gửi phản hồi
                        </button>
                      </div>
                      <FieldError>{commentErr}</FieldError>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
