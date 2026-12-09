import {
  BookOpen,
  CheckCircle2,
  Clock3,
  Compass,
  EyeOff,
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
import { createMockResponses, MOOD_OPTIONS } from "../data/mockResponses";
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

const sampleShares = [
  {
    mood: "Lo lắng, mất phương hướng",
    content: "Nhóm mình có quá nhiều ý tưởng nhưng chưa biết tính năng nào cần làm trước.",
    response: "Hãy chọn một vấn đề quan trọng nhất và chỉ giữ những tính năng trực tiếp giải quyết vấn đề đó.",
  },
  {
    mood: "Áp lực vì tiến độ",
    content: "Dự án đang chậm và mình sợ cả nhóm không kịp hoàn thành.",
    response: "Bạn có thể cùng nhóm chia nhỏ phần còn lại, chọn một việc quan trọng nhất cho hôm nay rồi cập nhật lại kế hoạch.",
  },
  {
    mood: "Khó phối hợp với nhóm",
    content: "Mọi người chưa rõ trách nhiệm nên nhiều đầu việc bị bỏ sót.",
    response: "Một danh sách công việc có người phụ trách và hạn rõ ràng có thể giúp cả nhóm phối hợp nhẹ nhàng hơn.",
  },
];

export function AnonymousSharePage() {
  const { state, currentProject, setAnonymousPost, setResponses, sharePostToTeam } = useApp();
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

  const viewResponses = () => {
    if (content.trim().length >= 20) {
      if (!createLatestPost()) return;
    } else if (!state.anonymousPost) {
      setError("Hãy chia sẻ thêm một chút để nhận phản hồi phù hợp hơn.");
      return;
    }
    navigate("/support/anonymous/responses");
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
              <button
                className="button secondary small-btn"
                type="button"
                onClick={viewResponses}
              >
                <MessageCircleMore size={16} /> Xem phản hồi đồng cảm →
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

        <section className="sample-share-section">
          <header>
            <h2>Chia sẻ ẩn danh từ cộng đồng</h2>
          </header>
          <div className="sample-share-list">
            {sampleShares.map((item) => (
              <article key={item.content}>
                <small className="sample-mood-tag">
                  {moodIcons[item.mood]} {item.mood}
                </small>
                <p>{item.content}</p>
                <blockquote>
                  <strong>Phản hồi:</strong> {item.response}
                </blockquote>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
