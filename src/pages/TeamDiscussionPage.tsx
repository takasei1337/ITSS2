import {
  Check,
  EyeOff,
  Filter,
  Heart,
  MessageCircleMore,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  UsersRound,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { POSTS_PER_PAGE, PostPagination } from "../components/PostPagination";
import { useSearchParams } from "react-router-dom";
import { DropdownSelect, EmptyState, FieldError, PageHeading } from "../components/UI";
import { useApp } from "../store/AppContext";
import type { TeamDiscussionPost } from "../types";

export function TeamDiscussionPage() {
  const {
    state,
    currentProject,
    createTeamPost,
    restoreTeamPost,
    unsharePostFromTeam,
    addTeamComment,
    toggleTeamCommentHelpful,
  } = useApp();
  const [searchParams] = useSearchParams();
  const initialProjectId = searchParams.get("projectId") ?? "";

  const [projectFilter, setProjectFilter] = useState<string>(() =>
    initialProjectId && state.projects.some((p) => p.id === initialProjectId)
      ? initialProjectId
      : "all"
  );
  const [draft, setDraft] = useState<{ projectId: string; content: string } | null>(null);
  const hiddenPosts = (state.teamDiscussions ?? []).filter(post =>
    post.isOwn && post.hiddenFromTeam &&
    (projectFilter === "all" || post.projectId === projectFilter));
  const createButton = (
    <button
      className="button support"
      type="button"
      onClick={() => setDraft({ projectId: projectFilter === "all" ? "" : projectFilter, content: "" })}
    >
      <Plus size={17} /> Tạo chia sẻ mới
    </button>
  );
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentErrors, setCommentErrors] = useState<Record<string, string>>({});
  const [commenterNames, setCommenterNames] = useState<Record<string, string>>({});

  const discussions = useMemo(
    () => (state.teamDiscussions ?? []).filter(item => !item.hiddenFromTeam),
    [state.teamDiscussions]
  );

  const filterOptions = useMemo(() => {
    const options = [
      { value: "all", label: "Tất cả dự án" },
      ...state.projects.map((project) => ({
        value: project.id,
        label: project.name,
      })),
    ];
    return options;
  }, [state.projects]);

  const visibleDiscussions = useMemo(() => {
    if (projectFilter === "all") return discussions;
    return discussions.filter((item) => item.projectId === projectFilter);
  }, [discussions, projectFilter]);

  const listRef = useRef<HTMLElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageCount = Math.ceil(visibleDiscussions.length / POSTS_PER_PAGE);
  const page = Math.min(currentPage, Math.max(1, pageCount));
  const start = (page - 1) * POSTS_PER_PAGE;
  const selectProject = (id: string) => {
    setProjectFilter(id);
    setCurrentPage(1);
  };

  const getMemberOptionsForPost = (post: TeamDiscussionPost) => {
    const targetProject = post.projectId
      ? state.projects.find((p) => p.id === post.projectId)
      : currentProject;

    const rawNames = targetProject
      ? targetProject.assigneeNames
      : state.projects.map((p) => p.assigneeNames).join(",");

    const members = rawNames
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean);

    const unique = [...new Set(["Thành viên ẩn danh", "Thành viên trong nhóm", ...members])];
    return unique.map((name) => ({ value: name, label: name }));
  };

  const submitComment = (discussionId: string) => {
    const text = (commentDrafts[discussionId] ?? "").trim();
    if (!text) {
      setCommentErrors((prev) => ({
        ...prev,
        [discussionId]: "Hãy nhập nội dung bình luận trước khi gửi.",
      }));
      return;
    }
    const author = commenterNames[discussionId] ?? "Thành viên ẩn danh";
    addTeamComment(discussionId, author, text);
    setCommentDrafts((prev) => ({ ...prev, [discussionId]: "" }));
    setCommentErrors((prev) => ({ ...prev, [discussionId]: "" }));
  };



  return (
    <main className="support-page">
      <div className="support-container">
        <PageHeading
          title="Trao đổi nhóm"
        />

        <section className="privacy-card">
          <span>
            <EyeOff />
          </span>
          <div>
            <h2>Trao đổi ẩn danh trong dự án</h2>
            <p>
              Bài viết mới chỉ xuất hiện trong nhóm của dự án bạn chọn, dưới tên <strong>Thành viên ẩn danh</strong>.
            </p>
          </div>
          <ShieldCheck />
        </section>

        <div className="team-filter-bar">
          <span>{visibleDiscussions.length} bài trao đổi</span>
          <DropdownSelect
            value={projectFilter}
            onChange={selectProject}
            options={filterOptions}
            ariaLabel="Lọc trao đổi theo dự án"
            searchPlaceholder="Tìm dự án..."
            icon={<Filter size={16} />}
          />
          {!draft && createButton}
        </div>

        {draft && (
          <form className="team-discussion-card team-compose" onSubmit={event => {
            event.preventDefault();
            if (!draft.projectId || !draft.content.trim()) return;
            createTeamPost(draft.projectId, draft.content);
            selectProject(draft.projectId);
            setDraft(null);
          }}>
            <h2>Tạo chia sẻ mới</h2>
            {state.projects.length ? (
              <div className="form-field">
                <span>Dự án</span>
                <DropdownSelect fullWidth ariaLabel="Dự án nhận bài viết"
                  searchPlaceholder="Tìm dự án..." placeholder="Chọn dự án"
                  options={filterOptions.slice(1)} value={draft.projectId}
                  onChange={projectId => setDraft({ ...draft, projectId })} />
              </div>
            ) : <p>Bạn cần tạo dự án trước khi đăng bài trong nhóm.</p>}
            <label className="form-field">Nội dung trao đổi
              <textarea rows={4} autoFocus placeholder="Bạn muốn trao đổi gì với nhóm?"
                value={draft.content} onChange={event => setDraft({ ...draft, content: event.target.value })} />
            </label>
            <div className="team-empty-actions">
              <button type="button" className="button secondary" onClick={() => setDraft(null)}>Hủy</button>
              <button className="button primary" disabled={!draft.projectId || !draft.content.trim()}>
                <Send size={16} /> Đăng vào nhóm
              </button>
            </div>
          </form>
        )}
        {!!hiddenPosts.length && (
          <details className="team-discussion-card team-hidden">
            <summary>Bài đã gỡ khỏi nhóm ({hiddenPosts.length})</summary>
            {hiddenPosts.map(post => <div key={post.id}>
              <p className="team-post-content">{post.content}</p>
              <button type="button" className="button secondary small-btn" onClick={() => restoreTeamPost(post.id)}>
                Chia sẻ lại
              </button>
            </div>)}
          </details>
        )}

        {visibleDiscussions.length ? (
          <section ref={listRef} tabIndex={-1} className="team-discussion-list" aria-label="Danh sách trao đổi nhóm">
            {visibleDiscussions.slice(start, start + POSTS_PER_PAGE).map((post) => {
              const draft = commentDrafts[post.id] ?? "";
              const error = commentErrors[post.id] ?? "";
              const authorChoice = commenterNames[post.id] ?? "Thành viên ẩn danh";
              const memberOptions = getMemberOptionsForPost(post);

              return (
                <article className="team-discussion-card" key={post.id}>
                  <header className="team-discussion-header">
                    <div className="team-author-wrap">
                      <span className="team-avatar">
                        <EyeOff size={18} />
                      </span>
                      <div>
                        <div className="team-author-title">
                          <strong>{post.authorAlias}</strong>
                        </div>
                        <small>{post.createdAt}</small>
                      </div>
                    </div>

                    {post.isOwn && (
                      <button
                        type="button"
                        className="team-unshare-btn"
                        onClick={() => unsharePostFromTeam(post.id)}
                      >
                        <Trash2 size={14} /> Ngừng chia sẻ
                      </button>
                    )}
                  </header>

                  <p className="team-post-content">{post.content}</p>

                  <div className="team-comments-block">
                    <div className="team-comments-title">
                      <MessageCircleMore size={15} />
                      <span>Bình luận trong nhóm ({post.comments.length})</span>
                    </div>

                    {post.comments.length ? (
                      <ul className="team-comment-list">
                        {post.comments.map((comment) => (
                          <li className="team-comment-item" key={comment.id}>
                            <div className="team-comment-meta">
                              <strong>{comment.authorName}</strong>
                              <small>{comment.createdAt}</small>
                            </div>
                            <p>{comment.content}</p>
                            <button
                              type="button"
                              className={`team-comment-helpful ${comment.helpful ? "active" : ""}`}
                              onClick={() => toggleTeamCommentHelpful(post.id, comment.id)}
                            >
                              {comment.helpful ? <Check size={13} /> : <Heart size={13} />}
                              {comment.helpful ? "Hữu ích" : "Đánh dấu hữu ích"}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="team-no-comments">
                        Chưa có bình luận nào. Hãy gửi lời động viên hoặc góp ý đầu tiên cho đồng đội nhé.
                      </p>
                    )}

                    <div className="team-comment-form">
                      <div className="team-comment-author-row">
                        <span>Bình luận với tên</span>
                        <DropdownSelect
                          value={authorChoice}
                          onChange={(nextName) =>
                            setCommenterNames((prev) => ({ ...prev, [post.id]: nextName }))
                          }
                          options={memberOptions}
                          ariaLabel="Chọn tên hiển thị khi bình luận"
                          size="compact"
                          minMenuWidth={200}
                        />
                      </div>
                      <div className="team-comment-input-row">
                        <textarea
                          rows={2}
                          value={draft}
                          onChange={(event) => {
                            setCommentDrafts((prev) => ({ ...prev, [post.id]: event.target.value }));
                            setCommentErrors((prev) => ({ ...prev, [post.id]: "" }));
                          }}
                          placeholder="Viết góp ý, chia sẻ kinh nghiệm hoặc lời động viên..."
                        />
                        <button
                          type="button"
                          className="button support small-btn"
                          onClick={() => submitComment(post.id)}
                        >
                          <Send size={15} /> Gửi bình luận
                        </button>
                      </div>
                      <FieldError>{error}</FieldError>
                    </div>
                  </div>
                </article>
              );
            })}
            <PostPagination page={page} pageCount={pageCount} onChange={next => {
              setCurrentPage(next);
              listRef.current?.focus({ preventScroll: true });
              listRef.current?.scrollIntoView({ block: "start" });
            }} />
          </section>
        ) : (
          !draft && <EmptyState
            icon={<UsersRound />}
            title="Chưa có bài chia sẻ nào cho bộ lọc này"
            description={
              projectFilter === "all"
                ? "Tạo chia sẻ mới và chọn dự án để bắt đầu trao đổi với nhóm."
                : "Dự án này chưa có bài trao đổi ẩn danh nào. Bạn có thể chuyển sang xem tất cả dự án hoặc tạo chia sẻ mới."
            }
            action={
              <div className="team-empty-actions">
                {projectFilter !== "all" && (
                  <button className="button secondary" type="button" onClick={() => selectProject("all")}>
                    Xem tất cả dự án
                  </button>
                )}
                {createButton}
              </div>
            }
          />
        )}
      </div>
    </main>
  );
}
