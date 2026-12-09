import type { Project, ProjectStatus, Requirement, Task } from "../types";

export const KNOWN_SKILL_OPTIONS = [
  "HTML/CSS/JS",
  "TypeScript",
  "React",
  "Vue",
  "Node.js",
  "Python",
  "Flutter",
  "PostgreSQL / SQL",
  "Firebase",
  "Supabase",
  "Java",
  "Git",
] as const;

export const suggestedRequirements: Requirement[] = [
  {
    id: "suggest-login",
    title: "Đăng nhập",
    description: "Thành viên truy cập đúng không gian của nhóm.",
    priority: "must",
    successCriteria: "Nhập đúng thông tin sẽ vào không gian nhóm; nhập sai hiển thị thông báo rõ ràng.",
  },
  {
    id: "suggest-project",
    title: "Tạo dự án",
    description: "Khởi tạo dự án và lưu thông tin cơ bản.",
    priority: "must",
    successCriteria: "Tạo xong dự án mới thấy xuất hiện trong danh sách và giữ được sau khi tải lại trang.",
  },
  {
    id: "suggest-assign",
    title: "Giao việc",
    description: "Phân công đầu việc cho từng thành viên.",
    priority: "must",
    successCriteria: "Mỗi đầu việc gán được người phụ trách, hạn hoàn thành và lưu lại ngay.",
  },
  {
    id: "suggest-progress",
    title: "Theo dõi tiến độ",
    description: "Đánh dấu hoàn thành và xem phần trăm tiến độ.",
    priority: "must",
    successCriteria: "Đánh dấu xong một đầu việc làm phần trăm tiến độ cập nhật chính xác ngay lập tức.",
  },
];

export function getDefaultTaskGuide(title: string, requirementId?: string): {
  howToSteps: string[];
  acceptanceCriteria: string;
  beginnerTip: string;
} {
  const normalized = title.toLowerCase();

  if (requirementId === "suggest-login" || normalized.includes("đăng nhập") || normalized.includes("tài khoản")) {
    return {
      howToSteps: [
        "Tạo giao diện biểu mẫu gồm ô email/tên đăng nhập, mật khẩu và nút xác nhận.",
        "Kiểm tra dữ liệu trống hoặc sai định dạng trước khi gửi yêu cầu.",
        "Lưu trạng thái đăng nhập và chuyển hướng vào trang làm việc chính của nhóm.",
      ],
      acceptanceCriteria: "Đăng nhập hợp lệ vào đúng không gian nhóm; nhập sai hoặc bỏ trống có thông báo lỗi rõ ràng.",
      beginnerTip: "Nếu là bản MVP tuần đầu, ưu tiên kiểm tra dữ liệu nhập và lưu trạng thái cục bộ trước khi tích hợp xác thực phức tạp.",
    };
  }

  if (requirementId === "suggest-project" || normalized.includes("tạo dự án") || normalized.includes("khởi tạo")) {
    return {
      howToSteps: [
        "Thiết kế form nhập tên dự án, mô tả vấn đề và các trường thông tin cơ bản.",
        "Thêm kiểm tra bắt buộc cho tên dự án và mô tả vấn đề tối thiểu.",
        "Lưu dự án vào kho dữ liệu và hiển thị ngay trong danh sách dự án.",
      ],
      acceptanceCriteria: "Tạo dự án thành công, quay lại danh sách thấy thẻ dự án mới và dữ liệu còn nguyên khi refresh.",
      beginnerTip: "Chỉ giữ 2-3 trường bắt buộc rõ ràng để người dùng không bị ngợp khi mới bắt đầu.",
    };
  }

  if (requirementId === "suggest-assign" || normalized.includes("giao việc") || normalized.includes("phân công")) {
    return {
      howToSteps: [
        "Hiển thị danh sách công việc kèm cột chọn người phụ trách từ thành viên nhóm.",
        "Cho phép chọn hạn hoàn thành và mức ưu tiên cho từng công việc.",
        "Cập nhật cảnh báo số việc chưa phân công khi còn ô để trống.",
      ],
      acceptanceCriteria: "Chọn được người phụ trách và hạn cho từng task; thay đổi được lưu ngay không cần tải lại trang.",
      beginnerTip: "Mỗi task chỉ nên gán cho 1 người chịu trách nhiệm chính để tránh đùn đẩy hoặc bỏ sót.",
    };
  }

  if (requirementId === "suggest-progress" || normalized.includes("tiến độ") || normalized.includes("theo dõi")) {
    return {
      howToSteps: [
        "Hiển thị danh sách công việc với checkbox đánh dấu hoàn thành.",
        "Tính toán phần trăm bằng số công việc hoàn thành chia tổng số công việc.",
        "Thêm bộ lọc theo tên hoặc người phụ trách để nhóm kiểm tra nhanh.",
      ],
      acceptanceCriteria: "Tích hoặc bỏ tích một công việc sẽ cập nhật ngay số liệu và vòng tròn phần trăm tiến độ.",
      beginnerTip: "Dùng chung một công thức tính tiến độ ở danh sách dự án và màn hình chi tiết để số liệu luôn khớp.",
    };
  }

  if (normalized.includes("tìm kiếm") || normalized.includes("tra cứu") || normalized.includes("lọc")) {
    return {
      howToSteps: [
        "Tạo ô nhập từ khóa tìm kiếm và bộ lọc theo trạng thái hoặc danh mục.",
        "Lọc danh sách theo thời gian thực khi người dùng gõ hoặc chọn điều kiện.",
        "Hiển thị trạng thái rỗng kèm gợi ý đặt lại bộ lọc khi không có kết quả.",
      ],
      acceptanceCriteria: "Tìm thấy đúng mục khớp từ khóa và hiển thị thông báo rõ ràng khi không có dữ liệu phù hợp.",
      beginnerTip: "Chuyển chuỗi về chữ thường (.toLowerCase()) khi so sánh để người dùng gõ hoa hay thường đều tìm thấy.",
    };
  }

  if (normalized.includes("thanh toán") || normalized.includes("đặt") || normalized.includes("lịch") || normalized.includes("mượn")) {
    return {
      howToSteps: [
        "Xác định dữ liệu đầu vào cần thiết (thời gian, đối tượng, xác nhận).",
        "Kiểm tra trùng lặp hoặc điều kiện hợp lệ trước khi lưu giao dịch.",
        "Hiển thị trạng thái xác nhận sau khi hoàn tất thao tác.",
      ],
      acceptanceCriteria: "Thao tác tạo mới hoặc đặt thành công, tránh trùng lịch/trùng dữ liệu và lưu lại trạng thái rõ ràng.",
      beginnerTip: "Nhớ kiểm tra trường hợp trùng khung giờ hoặc chọn ngày trong quá khứ ngay từ bước nhập.",
    };
  }

  return {
    howToSteps: [
      `Xác định phạm vi và đầu ra tối thiểu cho phần "${title}".`,
      "Xây dựng giao diện và xử lý dữ liệu cho luồng sử dụng chính.",
      "Kiểm tra các trường hợp nhập thiếu hoặc lỗi và rà soát trên mobile/desktop.",
    ],
    acceptanceCriteria: `Luồng "${title}" chạy ổn định ở trường hợp chính, lưu được thay đổi và không phát sinh lỗi giao diện.`,
    beginnerTip: "Chia nhỏ phần việc ra để chạy được luồng chính trước, rồi mới thêm các chi tiết trang trí sau.",
  };
}

export function getAllKnownSkills(project: Pick<Project, "knownSkills" | "knownSkillsNote">): string[] {
  const base = Array.isArray(project.knownSkills) ? project.knownSkills : [];
  const extra = (project.knownSkillsNote ?? "")
    .split(/[,;/]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  return [...new Set([...base, ...extra])];
}

export function scoreProjectSimilarity(target: Project, candidate: Project): {
  score: number;
  reasons: string[];
} {
  let score = 0;
  const reasons: string[] = [];

  if (
    target.projectType &&
    candidate.projectType &&
    target.projectType.toLowerCase() === candidate.projectType.toLowerCase()
  ) {
    score += 4;
    reasons.push(`Cùng loại ${candidate.projectType}`);
  }

  if (target.field && candidate.field) {
    const tf = target.field.toLowerCase();
    const cf = candidate.field.toLowerCase();
    if (tf === cf || tf.includes(cf) || cf.includes(tf)) {
      score += 3;
      reasons.push(`Khớp lĩnh vực ${candidate.field}`);
    }
  }

  const targetWords = new Set(
    `${target.name} ${target.problemStatement} ${target.objective}`
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
  const candidateText = `${candidate.name} ${candidate.problemStatement} ${candidate.objective}`.toLowerCase();
  const matchedWords: string[] = [];
  for (const word of targetWords) {
    if (candidateText.includes(word)) {
      score += 1;
      if (matchedWords.length < 3) matchedWords.push(word);
    }
  }
  if (matchedWords.length > 0) {
    reasons.push(`Tương đồng bài toán (${matchedWords.join(", ")})`);
  }

  const skills = getAllKnownSkills(target);
  const candidateTechs = Object.values(candidate.technologies)
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  const matchedSkills: string[] = [];
  for (const skill of skills) {
    const sk = skill.toLowerCase();
    if (candidateTechs.includes(sk) || (sk.includes("sql") && candidateTechs.includes("postgresql"))) {
      score += 2;
      matchedSkills.push(skill);
    }
  }
  if (matchedSkills.length > 0) {
    reasons.push(`Khớp kỹ năng: ${matchedSkills.slice(0, 2).join(", ")}`);
  }

  if (candidate.status === "completed" || candidate.verified) {
    score += 1;
    reasons.push("Đã hoàn thành & kiểm duyệt");
  }

  return { score, reasons };
}

export function findSimilarPublicProjects(
  target: Project,
  publicProjects: Project[],
  options: { onlyCompletedOrVerified?: boolean } = { onlyCompletedOrVerified: true }
) {
  const eligible = options.onlyCompletedOrVerified
    ? publicProjects.filter((item) => item.status === "completed" || item.verified)
    : publicProjects;

  const pool = eligible.length ? eligible : publicProjects;

  const scoredList = [...pool]
    .map((candidate) => {
      const { score, reasons } = scoreProjectSimilarity(target, candidate);
      return { project: candidate, score, reasons };
    })
    .sort((a, b) => b.score - a.score);

  const ranked = scoredList.map((item) => item.project);
  const reasonsById: Record<string, string[]> = {};
  for (const item of scoredList) {
    reasonsById[item.project.id] = item.reasons;
  }

  const preferred = target.referenceProjectId
    ? ranked.find((item) => item.id === target.referenceProjectId)
    : undefined;

  return {
    bestMatch: preferred ?? ranked[0],
    ranked,
    reasonsById,
  };
}

export type TechOptionRecommendation = {
  name: string;
  detail: string;
  suitability: string;
  recommended: boolean;
  matchesKnownSkill: boolean;
  matchesReference: boolean;
};

export type TechGroupRecommendation = {
  key: "frontend" | "backend" | "database" | "hosting";
  label: string;
  options: TechOptionRecommendation[];
};

const BASE_TECH_OPTIONS: Record<
  "frontend" | "backend" | "database" | "hosting",
  Array<{ name: string; detail: string; skillHints: string[] }>
> = {
  frontend: [
    { name: "React", detail: "Hệ sinh thái lớn, phù hợp ứng dụng tương tác", skillHints: ["react", "typescript", "html/css/js"] },
    { name: "Vue", detail: "Dễ tiếp cận và cấu trúc gọn", skillHints: ["vue", "html/css/js"] },
    { name: "Flutter", detail: "Xây dựng ứng dụng di động đa nền tảng", skillHints: ["flutter"] },
    { name: "HTML/CSS/JS", detail: "Phù hợp sản phẩm đơn giản, ít trạng thái", skillHints: ["html/css/js"] },
  ],
  backend: [
    { name: "Node.js", detail: "Dùng chung JavaScript/TypeScript với frontend", skillHints: ["node.js", "typescript"] },
    { name: "Supabase", detail: "Triển khai nhanh, ít code backend", skillHints: ["supabase", "postgresql / sql"] },
    { name: "Firebase", detail: "Tích hợp nhanh cho ứng dụng mobile & realtime", skillHints: ["firebase"] },
    { name: "Không cần", detail: "Phù hợp ứng dụng lưu dữ liệu cục bộ hoặc tĩnh", skillHints: [] },
  ],
  database: [
    { name: "PostgreSQL", detail: "Ổn định, linh hoạt cho dữ liệu quan hệ", skillHints: ["postgresql / sql", "sql", "postgres"] },
    { name: "Supabase", detail: "Database có sẵn API và xác thực", skillHints: ["supabase", "postgresql / sql"] },
    { name: "Firebase", detail: "Đồng bộ dữ liệu nhanh cho mobile/web nhỏ", skillHints: ["firebase"] },
    { name: "Không cần", detail: "Không lưu dữ liệu trên máy chủ", skillHints: [] },
  ],
  hosting: [
    { name: "Vercel", detail: "Triển khai frontend nhanh từ GitHub", skillHints: ["react", "vue", "git"] },
    { name: "Netlify", detail: "Static hosting đơn giản, dễ cấu hình", skillHints: ["html/css/js", "git"] },
    { name: "Firebase Hosting", detail: "Thuận tiện khi dùng kèm Firebase", skillHints: ["firebase", "flutter"] },
    { name: "Local", detail: "Chỉ chạy trên máy cá nhân khi kiểm tra", skillHints: [] },
  ],
};

export function getTechnologyRecommendations(
  project: Project,
  referenceProject?: Project
): TechGroupRecommendation[] {
  const skills = getAllKnownSkills(project).map((s) => s.toLowerCase());
  const isMobile = project.projectType === "Mobile app";
  const isShortDuration = /tuần|1-2 tuần|2-3 tuần|ngắn/i.test(project.expectedDuration ?? "");
  const hasMustRequirements = project.requirements.filter((r) => r.priority === "must").length;

  const buildGroup = (
    key: "frontend" | "backend" | "database" | "hosting",
    label: string
  ): TechGroupRecommendation => {
    const scored = BASE_TECH_OPTIONS[key].map((opt) => {
      const matchesKnownSkill = opt.skillHints.some((hint) =>
        skills.some((sk) => sk === hint || sk.includes(hint) || hint.includes(sk))
      );
      const matchesReference = referenceProject?.technologies?.[key] === opt.name;

      let priorityScore = 0;
      if (matchesKnownSkill) priorityScore += 4;
      if (matchesReference) priorityScore += 3;
      if (key === "frontend" && isMobile && opt.name === "Flutter") priorityScore += 5;
      if (key === "frontend" && !isMobile && opt.name === "React") priorityScore += 2;
      if (key === "backend" && isShortDuration && (opt.name === "Supabase" || opt.name === "Firebase")) priorityScore += 3;
      if (key === "backend" && !isShortDuration && opt.name === "Node.js") priorityScore += 1;
      if (key === "database" && isMobile && opt.name === "Firebase") priorityScore += 3;
      if (key === "database" && !isMobile && opt.name === "PostgreSQL") priorityScore += 1;
      if (key === "hosting" && opt.name === "Vercel" && !isMobile) priorityScore += 2;
      if (key === "hosting" && opt.name === "Firebase Hosting" && isMobile) priorityScore += 3;
      if (opt.name === "Không cần" && hasMustRequirements > 1) priorityScore -= 5;
      if (opt.name === "Local") priorityScore -= 4;

      const reasons: string[] = [];
      if (matchesKnownSkill) reasons.push("Khớp kiến thức sẵn có");
      if (matchesReference && referenceProject) reasons.push(`Dùng trong "${referenceProject.name}"`);
      if (key === "frontend" && isMobile && opt.name === "Flutter") reasons.push("Tối ưu cho Mobile app");
      if (isShortDuration && (opt.name === "Supabase" || opt.name === "Firebase" || opt.name === "Vercel")) {
        reasons.push("Triển khai nhanh kịp hạn");
      }

      let suitability = "Cân nhắc";
      if (opt.name === "Không cần") {
        suitability = hasMustRequirements > 2 ? "Không khuyến nghị khi có nhiều nghiệp vụ" : "Chỉ phù hợp trang tĩnh";
      } else if (opt.name === "Local") {
        suitability = "Chỉ phù hợp kiểm tra nội bộ";
      } else if (priorityScore >= 4) {
        suitability = `Rất phù hợp (${reasons.join(" · ") || "Phù hợp đề tài"})`;
      } else if (priorityScore >= 2) {
        suitability = `Phù hợp${reasons.length ? ` (${reasons.join(" · ")})` : ""}`;
      } else if (reasons.length) {
        suitability = `Khả thi (${reasons.join(" · ")})`;
      } else if (skills.length > 0) {
        suitability = "Cần thêm thời gian làm quen";
      }

      return {
        name: opt.name,
        detail: opt.detail,
        suitability,
        priorityScore,
        matchesKnownSkill,
        matchesReference,
      };
    });

    const maxScore = Math.max(...scored.map((item) => item.priorityScore));
    let recommendedAssigned = false;

    return {
      key,
      label,
      options: scored.map((item) => {
        const shouldRecommend = !recommendedAssigned && item.priorityScore === maxScore && item.priorityScore > 0;
        if (shouldRecommend) recommendedAssigned = true;
        return {
          name: item.name,
          detail: item.detail,
          suitability: item.suitability,
          recommended: shouldRecommend,
          matchesKnownSkill: item.matchesKnownSkill,
          matchesReference: item.matchesReference,
        };
      }),
    };
  };

  return [
    buildGroup("frontend", "Frontend"),
    buildGroup("backend", "Backend"),
    buildGroup("database", "Database"),
    buildGroup("hosting", "Hosting"),
  ];
}

export function getSuggestedRoadmap(project: Project, referenceProject?: Project): string[] {
  if (referenceProject?.starterRoadmap?.length) {
    return referenceProject.starterRoadmap;
  }
  const mustTitles = project.requirements
    .filter((item) => item.priority === "must")
    .slice(0, 2)
    .map((item) => item.title)
    .join(", ");

  return [
    `Bước 1 — Chốt khung dự án & môi trường (${project.technologies.frontend || "Frontend"} + ${project.technologies.hosting || "Hosting"}) cho ${project.memberCount || "nhóm"}.`,
    `Bước 2 — Làm trước các yêu cầu cốt lõi (${mustTitles || "luồng chính"}) trong nửa đầu thời hạn ${project.expectedDuration || "dự kiến"}.`,
    "Bước 3 — Chia đầu việc rõ người phụ trách, kèm cách làm và tiêu chí hoàn thành cho từng nhiệm vụ.",
    "Bước 4 — Kiểm thử luồng chính, sửa lỗi ưu tiên cao và chuẩn bị bản triển khai cuối.",
  ];
}

export function computeStaggeredDueDate(
  index: number,
  total: number,
  targetDate?: string
): string {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + 1);

  let end = new Date(start);
  end.setDate(end.getDate() + 6);

  if (targetDate) {
    const parsed = new Date(`${targetDate}T00:00:00`);
    if (!Number.isNaN(parsed.getTime()) && parsed > start) {
      const maxWeekEnd = new Date(start);
      maxWeekEnd.setDate(maxWeekEnd.getDate() + 10);
      end = parsed < maxWeekEnd ? parsed : maxWeekEnd;
    }
  }

  const spanMs = Math.max(0, end.getTime() - start.getTime());
  const ratio = total <= 1 ? 0.5 : index / Math.max(total - 1, 1);
  const date = new Date(start.getTime() + Math.round(spanMs * ratio));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function distributeTaskDueDates(tasks: Task[], targetDate?: string): Task[] {
  return tasks.map((task, index) => ({
    ...task,
    dueDate: computeStaggeredDueDate(index, tasks.length, targetDate),
  }));
}

export function getFirstWeekTaskSuggestions(
  project: Project,
  referenceProject?: Project
): Task[] {
  const members = project.assigneeNames
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

  const mustRequirements = project.requirements.filter((item) => item.priority === "must");
  const frontend = project.technologies.frontend || referenceProject?.technologies.frontend || "Frontend";
  const hosting = project.technologies.hosting || referenceProject?.technologies.hosting || "Vercel";

  const items: Array<{
    title: string;
    requirementId?: string;
    priority: Task["priority"];
    howToSteps: string[];
    acceptanceCriteria: string;
    beginnerTip: string;
  }> = [
    {
      title: `Khởi tạo khung dự án ${frontend} & cấu trúc thư mục`,
      priority: "high",
      howToSteps: [
        `Tạo repository Git cho nhóm và khởi tạo project ${frontend}.`,
        "Thống nhất cấu trúc thư mục (pages, components, types, styles) và file README hướng dẫn chạy.",
        `Kết nối thử triển khai lên ${hosting} để cả nhóm kiểm tra được link sớm.`,
      ],
      acceptanceCriteria: `Cả nhóm clone code về chạy được lệnh dev không lỗi và mở được trang khung trên ${hosting}.`,
      beginnerTip: "Làm xong bước này ngay ngày 1-2 sẽ giúp các thành viên ghép code song song không bị vướng cấu hình.",
    },
    ...mustRequirements.slice(0, 4).map((req, idx) => {
      const guide = getDefaultTaskGuide(req.title, req.id);
      return {
        title: req.title,
        requirementId: req.id,
        priority: (idx === 0 ? "high" : "medium") as Task["priority"],
        howToSteps: guide.howToSteps,
        acceptanceCriteria: req.successCriteria || guide.acceptanceCriteria,
        beginnerTip: guide.beginnerTip,
      };
    }),
  ];

  return items.map((item, index) => ({
    id: `task-w1-${Date.now()}-${index}`,
    requirementId: item.requirementId,
    title: item.title,
    howToSteps: item.howToSteps,
    acceptanceCriteria: item.acceptanceCriteria,
    beginnerTip: item.beginnerTip,
    weekLabel: "Tuần 1",
    assigneeName: members[index % Math.max(members.length, 1)] || "",
    status: "todo",
    priority: item.priority,
    dueDate: computeStaggeredDueDate(index, items.length, project.targetDate),
  }));
}

export function calculateTaskProgress(tasks: Task[]) {
  if (!tasks.length) return 0;
  return Math.round((tasks.filter((task) => task.status === "done").length / tasks.length) * 100);
}

export function getProjectProgress(project: Project) {
  return calculateTaskProgress(project.tasks);
}

export function getProjectDisplayStatus(project: Project): ProjectStatus {
  const progress = getProjectProgress(project);
  const checklistComplete = Object.values(project.completion).every(Boolean);
  if (project.tasks.some((task) => task.blocked)) return "blocked";
  if (progress === 100 && checklistComplete) return "completed";
  if (progress === 100 || checklistComplete) return "review";
  if (project.tasks.length) return progress > 0 ? "in_progress" : "setup";
  return "setup";
}
