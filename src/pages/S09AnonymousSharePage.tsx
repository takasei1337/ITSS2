import { POSTS_PER_PAGE, PostPagination } from "../components/PostPagination";
import {
  BookOpen,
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
import { useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { DropdownSelect, FieldError, PageHeading } from "../components/UI";
import { MOOD_OPTIONS, normalizeMoodLabel } from "../data/mockResponses";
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
  const [personal, setPersonal] = useState(true);
  const {
    state,
    setAnonymousPost,
    addCommunityComment,
    toggleCommunityCommentHelpful,
  } = useApp();
  const [topic, setTopic] = useState<string>(MOOD_OPTIONS[0]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [relatedTaskId, setRelatedTaskId] = useState<string>("");
  const [content, setContent] = useState("");
  const [desiredResponse, setDesiredResponse] = useState<AnonymousPost["desiredResponse"]>("listen");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [personalMoodFilter, setPersonalMoodFilter] = useState("all");
  const [personalProjectFilter, setPersonalProjectFilter] = useState("all");
  const [communityCommentDrafts, setCommunityCommentDrafts] = useState<Record<string, string>>({});
  const [communityAuthorDrafts, setCommunityAuthorDrafts] = useState<Record<string, string>>({});
  const [communityCommentErrors, setCommunityCommentErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();

  const personalPosts = (state.anonymousPosts ?? []).filter((item) => {
    const moodMatch =
      personalMoodFilter === "all" ||
      normalizeMoodLabel(item.topic) === personalMoodFilter;
    const projMatch =
      personalProjectFilter === "all" || item.projectId === personalProjectFilter;
    return moodMatch && projMatch;
  });

  const listRef = useRef<HTMLElement>(null);
  const [personalPage, setPersonalPage] = useState(1);
  const [publicPage, setPublicPage] = useState(1);
  const publicPosts = state.communityShares ?? [];
  const total = personal ? personalPosts.length : publicPosts.length;
  const pageCount = Math.ceil(total / POSTS_PER_PAGE);
  const page = Math.min(personal ? personalPage : publicPage, Math.max(1, pageCount));
  const start = (page - 1) * POSTS_PER_PAGE;
  const changePage = (next: number) => {
    if (personal) setPersonalPage(next);
    else setPublicPage(next);
    listRef.current?.focus({ preventScroll: true });
    listRef.current?.scrollIntoView({ block: "start" });
  };

  const moodOptions = MOOD_OPTIONS.map((mood) => ({
    value: mood,
    label: mood,
    icon: moodIcons[mood],
  }));

  const projectOptions = useMemo(
    () => [
      { value: "", label: "Chung" },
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
      { value: "", label: "Không gắn với công việc cụ thể" },
      ...tasks.map((task) => ({
        value: task.id,
        label: [task.title, task.assigneeName, task.dueDate && `hạn ${task.dueDate.split("-").reverse().join("/")}`].filter(Boolean).join(", "),
      })),
    ];
  }, [selectedProject]);

  const handleProjectChange = (nextProjectId: string) => {
    setSelectedProjectId(nextProjectId);
    setRelatedTaskId("");
  };

  const trimmedContent = content.trim();
  const characterCount = Array.from(trimmedContent).length;
  const overLimit = characterCount > 1000;
  const contentError = overLimit
    ? `Vượt giới hạn 1000 ký tự. Hãy rút ngắn ${characterCount - 1000} ký tự trước khi đăng.`
    : error;

  const createLatestPost = () => {
    if (overLimit) return null;
    if (characterCount < 20) {
      setError("Hãy nhập từ 20 đến 1000 ký tự, không tính khoảng trắng ở hai đầu.");
      return null;
    }
    const post: AnonymousPost = {
      id: `post-${Date.now()}`,
      projectId: selectedProject?.id,
      projectName: selectedProject?.name,
      topic,
      content: trimmedContent,
      desiredResponse,
      relatedTaskTitle: selectedProject?.tasks.find(task => task.id === relatedTaskId)?.title,
      createdAt: new Date().toISOString(),
    };
    setAnonymousPost(post);
    return post;
  };

  const submit = () => {
    const post = createLatestPost();
    if (!post) return;
    setSubmitting(true);
    navigate("/support/anonymous/responses?postId=" + encodeURIComponent(post.id));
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
            <h2>Chia sẻ ẩn danh</h2>
            <p>Bài đăng cộng đồng không hiển thị tên, dự án hay công việc của bạn.</p>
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
              <span>Dự án đang thực hiện</span>
              <DropdownSelect
                value={selectedProjectId}
                onChange={handleProjectChange}
                options={projectOptions}
                ariaLabel="Dự án liên quan"
                searchPlaceholder="Tìm dự án..."
                fullWidth
              />
            </div>

            <div className="form-field">
              <span>Công việc / tình huống liên quan</span>
              <DropdownSelect
                value={relatedTaskId}
                onChange={setRelatedTaskId}
                disabled={!selectedProject}
                options={taskOptions}
                ariaLabel="Công việc liên quan"
                searchPlaceholder="Tìm công việc..."
                wrapLabels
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
              aria-describedby="share-length"
              aria-invalid={!!contentError}
              value={content}
              onChange={(event) => {
                setContent(event.target.value);
                setError("");
              }}
              placeholder="Ví dụ: Mình đã lên kế hoạch nhưng càng làm càng thấy áp lực vì sắp đến hạn..."
            />
            <small className="character-count" id="share-length">{characterCount}/1000 ký tự</small>
            <FieldError>{contentError}</FieldError>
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

        </section>

        <div className="support-actions end">
          <button className="button support" type="button" disabled={submitting || overLimit} onClick={submit}>
            {submitting ? (
              "Đang đăng..."
            ) : (
              <>
                <Send /> Đăng ẩn danh
              </>
            )}
          </button>
        </div>

        <section ref={listRef} tabIndex={-1} className="personal-share-section" aria-label="Danh sách bài viết">
          <header className="personal-share-head">
            <div className="post-switch" role="group" aria-label="Chọn danh sách bài viết">
              <button type="button" aria-pressed={personal} onClick={() => setPersonal(true)}>Bài viết cá nhân</button>
              <button type="button" aria-pressed={!personal} onClick={() => setPersonal(false)}>Bài viết công khai</button>
            </div>
            {personal && (state.anonymousPosts ?? []).length > 0 && (
              <div className="personal-share-filters">
                <DropdownSelect
                  value={personalMoodFilter}
                  onChange={value => { setPersonalMoodFilter(value); setPersonalPage(1); }}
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
                  onChange={value => { setPersonalProjectFilter(value); setPersonalPage(1); }}
                  ariaLabel="Lọc chia sẻ cá nhân theo dự án"
                  searchPlaceholder="Tìm dự án..."
                  options={[
                    { value: "all", label: "Tất cả dự án" },
                    ...state.projects.map((proj) => ({ value: proj.id, label: proj.name })),
                  ]}
                />
                {(personalMoodFilter !== "all" || personalProjectFilter !== "all") && (
                  <button type="button" className="button secondary small-btn" onClick={() => {
                    setPersonalPage(1);
                    setPersonalMoodFilter("all");
                    setPersonalProjectFilter("all");
                  }}>Xóa bộ lọc</button>
                )}
              </div>
            )}
          </header>

          {personal ? (() => {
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
                {personalPosts.slice(start, start + POSTS_PER_PAGE).map((item) => {
                  const moodLabel = normalizeMoodLabel(item.topic);
                  const communityThread = (state.communityShares ?? []).find(
                    (share) => share.id === item.id
                  );
                  const syncedComments = communityThread?.comments ?? [];
                  return (
                    <article className="personal-share-card" key={item.id}>
                      <div className="personal-share-meta">
                        <span className="sample-mood-tag">
                          {moodIcons[moodLabel]} {moodLabel}
                        </span>
                        {item.projectName && (
                          <span className="team-project-pill">{item.projectName}</span>
                        )}
                      </div>
                      {item.relatedTaskTitle && (
                        <div className="personal-share-task">
                          <strong>Công việc:</strong> {item.relatedTaskTitle}
                        </div>
                      )}
                      <p className="team-post-content">{item.content}</p>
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
                            navigate("/support/anonymous/responses?postId=" + encodeURIComponent(item.id));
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
          })() : (
          <div className="team-discussion-list">
            {!state.communityShares?.length && <p className="personal-share-empty">Chưa có bài viết công khai.</p>}
            {publicPosts.slice(start, start + POSTS_PER_PAGE).map((item) => {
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
          )}
          <PostPagination page={page} pageCount={pageCount} onChange={changePage} />
        </section>
      </div>
    </main>
  );
}
