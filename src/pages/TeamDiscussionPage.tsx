import {
  ArrowLeft,
  Check,
  EyeOff,
  Filter,
  Heart,
  MessageCircleMore,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UsersRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { DropdownSelect, EmptyState, FieldError, PageHeading } from "../components/UI";
import { normalizeMoodLabel } from "../data/mockResponses";
import { useApp } from "../store/AppContext";
import type { AnonymousPost, TeamDiscussionPost } from "../types";

const desiredLabels: Record<AnonymousPost["desiredResponse"], string> = {
  listen: "Chỉ cần được lắng nghe",
  encourage: "Muốn nhận lời động viên",
  perspective: "Muốn nghe góc nhìn khác",
  action: "Muốn nhận gợi ý hành động",
};

export function TeamDiscussionPage() {
  const {
    state,
    currentProject,
    sharePostToTeam,
    unsharePostFromTeam,
    addTeamComment,
    toggleTeamCommentHelpful,
  } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialProjectId = searchParams.get("projectId") ?? "";

  const [projectFilter, setProjectFilter] = useState<string>(() =>
    initialProjectId && state.projects.some((p) => p.id === initialProjectId)
      ? initialProjectId
      : "all"
  );
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentErrors, setCommentErrors] = useState<Record<string, string>>({});
  const [commenterNames, setCommenterNames] = useState<Record<string, string>>({});

  const discussions = state.teamDiscussions ?? [];

  const filterOptions = useMemo(() => {
    const options = [
      { value: "all", label: "Tất cả dự án" },
      ...state.projects.map((project) => ({
        value: project.id,
        label: project.name,
      })),
    ];
    if (discussions.some((item) => !item.projectId)) {
      options.push({ value: "none", label: "Chung (chưa gắn dự án)" });
    }
    return options;
  }, [state.projects, discussions]);

  const visibleDiscussions = useMemo(() => {
    if (projectFilter === "all") return discussions;
    if (projectFilter === "none") return discussions.filter((item) => !item.projectId);
    return discussions.filter((item) => item.projectId === projectFilter);
  }, [discussions, projectFilter]);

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

  const currentPost = state.anonymousPost;
  const currentPostShared = currentPost
    ? discussions.some((item) => item.sourcePostId === currentPost.id) ||
      Boolean(currentPost.shareWithTeam)
    : false;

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

  const returnsToProgress = state.returnTo.includes("/progress");

  return (
    <main className="support-page">
      <div className="support-container">
        <PageHeading
          title="Cùng nhóm vượt qua"
          actions={
            <button
              className="button ghost small-btn"
              type="button"
              onClick={() => navigate("/support/anonymous")}
            >
              <ArrowLeft size={16} /> Quay lại chia sẻ ẩn danh
            </button>
          }
        />

        <section className="privacy-card">
          <span>
            <EyeOff />
          </span>
          <div>
            <h2>Chia sẻ ẩn danh, không bắt buộc lộ tên</h2>
            <p>
              Mọi bài đăng được chia sẻ vào đây chỉ hiển thị dưới tên <strong>“Thành viên ẩn danh”</strong>. Bạn có thể lọc theo dự án hoặc ngừng chia sẻ bất kỳ lúc nào.
            </p>
          </div>
          <ShieldCheck />
        </section>

        {currentPost && !currentPostShared && (
          <section className="team-share-prompt" aria-label="Tùy chọn chia sẻ bài vừa đăng lên nhóm">
            <div>
              <strong>Bạn có muốn mở chia sẻ gần nhất để nhóm cùng góp ý?</strong>
              <p>
                {currentPost.topic}
                {currentPost.projectName ? ` · Dự án: ${currentPost.projectName}` : ""}
                {currentPost.relatedTaskTitle ? ` · Task: ${currentPost.relatedTaskTitle}` : ""} — “
                {currentPost.content.length > 100
                  ? `${currentPost.content.slice(0, 100)}...`
                  : currentPost.content}
                ”
              </p>
            </div>
            <button
              className="button support"
              type="button"
              onClick={() => sharePostToTeam(currentPost)}
            >
              <UsersRound size={16} /> Chia sẻ ẩn danh lên nhóm
            </button>
          </section>
        )}

        <div className="team-filter-bar">
          <span>Hiển thị {visibleDiscussions.length} bài trao đổi</span>
          <DropdownSelect
            value={projectFilter}
            onChange={setProjectFilter}
            options={filterOptions}
            ariaLabel="Lọc trao đổi theo dự án"
            icon={<Filter size={16} />}
            minMenuWidth={240}
          />
        </div>

        {visibleDiscussions.length ? (
          <section className="team-discussion-list" aria-label="Danh sách trao đổi nhóm">
            {visibleDiscussions.map((post) => {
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
                          <span className="team-mood-pill">{normalizeMoodLabel(post.topic)}</span>
                          {post.projectName && (
                            <span className="team-project-pill">{post.projectName}</span>
                          )}
                          {post.relatedTaskTitle && (
                            <span className="team-task-pill">Việc: {post.relatedTaskTitle}</span>
                          )}
                        </div>
                        <small>
                          {post.createdAt} · {desiredLabels[post.desiredResponse]}
                        </small>
                      </div>
                    </div>

                    {post.isOwn && (
                      <button
                        type="button"
                        className="team-unshare-btn"
                        onClick={() => unsharePostFromTeam(post.sourcePostId ?? post.id)}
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
          </section>
        ) : (
          <EmptyState
            icon={<UsersRound />}
            title="Chưa có bài chia sẻ nào cho bộ lọc này"
            description={
              projectFilter === "all"
                ? "Khi chia sẻ ẩn danh, bạn có thể tùy chọn mở bài viết để nhận góp ý từ các thành viên trong nhóm."
                : "Dự án này chưa có bài trao đổi ẩn danh nào. Bạn có thể chuyển sang xem tất cả dự án hoặc tạo chia sẻ mới."
            }
            action={
              projectFilter !== "all" ? (
                <button
                  className="button secondary"
                  type="button"
                  onClick={() => setProjectFilter("all")}
                >
                  Xem tất cả dự án
                </button>
              ) : (
                <button
                  className="button support"
                  type="button"
                  onClick={() => navigate("/support/anonymous")}
                >
                  Tạo chia sẻ ẩn danh
                </button>
              )
            }
          />
        )}
      </div>
    </main>
  );
}
