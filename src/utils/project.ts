import type { Project, ProjectStatus, Requirement, Task, TaskStatus } from "../types";

export function searchText(text: string) {
  return text.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
}

export function validProjectNumber(value: string) {
  return value === "" || (/^[0-9]+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0);
}

export function projectNumbers(project?: Pick<Project, "memberCount" | "expectedDuration">) {
  const duration = project?.expectedDuration?.trim() ?? "";
  const unit = duration.match(/(ngày|tuần|tháng)$/i)?.[1];
  return {
    memberCount: project?.memberCount?.trim().replace(/\s*người$/i, "") ?? "",
    expectedDuration: unit ? duration.slice(0, -unit.length).trim() : duration,
    durationUnit: unit?.toLowerCase() ?? "tuần",
  };
}

export function titleKey(title = "") {
  return title.normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ");
}

export function requirementTitleError(requirements: Requirement[], title: string, currentId?: string,
  displayName: (item: Requirement) => string = item => item.title) {
  const key = titleKey(title);
  if (!key) return "Hãy nhập tên yêu cầu.";
  if (requirements.some(item => item.id !== currentId &&
    (titleKey(item.title) === key || titleKey(displayName(item)) === key))) {
    return "Tên yêu cầu đã tồn tại. Hãy chọn tên khác.";
  }
  return "";
}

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
  const normalized = title.toLowerCase()
    .replace(/ログイン|アカウント/g, "đăng nhập").replace(/プロジェクトの?作成/g, "tạo dự án")
    .replace(/割り当て|分担/g, "phân công").replace(/進捗/g, "tiến độ")
    .replace(/検索|絞り込み/g, "tìm kiếm").replace(/予約|決済|貸出/g, "đặt");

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
      acceptanceCriteria: "Chọn được người phụ trách và hạn cho từng công việc. Thay đổi được lưu ngay không cần tải lại trang.",
      beginnerTip: "Mỗi công việc chỉ nên gán cho 1 người chịu trách nhiệm chính để tránh đùn đẩy hoặc bỏ sót.",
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

function memberSkillRows(project: Pick<Project, "memberSkills">) {
  return (project.memberSkills ?? "").split("\n").map(line =>
    line.slice(line.indexOf(":") + 1).split(/[,;/]/).map(s => s.trim()).filter(Boolean)
  ).filter(row => row.length);
}

export function getAllKnownSkills(project: Pick<Project, "knownSkills" | "knownSkillsNote" | "memberSkills">): string[] {
  const base = Array.isArray(project.knownSkills) ? project.knownSkills : [];
  const extra = (project.knownSkillsNote ?? "")
    .split(/[,;/]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  return [...new Set([...base, ...extra, ...memberSkillRows(project).flat()])];
}

// Match Japanese input against the same Vietnamese topic keys as the original templates.
function topicKeywords(text: string) {
  return text
    .replace(/自習室|部屋の?予約|会議室/g, " đặt phòng ")
    .replace(/空室|空き部屋/g, " phòng trống ")
    .replace(/オンラインショップ|通販|ネットショップ|ECサイト|店舗/gi, " cửa hàng ")
    .replace(/買い物かご|カート/g, " giỏ hàng ")
    .replace(/図書館/g, " thư viện ").replace(/バドミントン/g, " cầu lông ")
    .replace(/家計簿|支出/g, " chi tiêu ").replace(/学食|料理/g, " đồ ăn ")
    .replace(/診療予約|診察予約/g, " đặt lịch khám ").replace(/診療所|病院/g, " phòng khám ")
    .replace(/倉庫|在庫/g, " kho hàng ");
}

export function scoreProjectSimilarity(target: Project, candidate: Project): {
  score: number;
  weak: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  const normalize = (s: string) => topicKeywords(s).toLowerCase().normalize("NFC").replace(/[^\p{L}0-9]+/gu, " ").trim();
  const domain = (p: Project) => normalize([p.field, p.name, p.problemStatement, p.objective, ...p.requirements.map(r => r.title)].join(" "));
  const a = domain(target);
  const b = domain(candidate);
  const topics = ["đặt phòng", "phòng trống", "tự học", "cửa hàng", "bán hàng", "giỏ hàng", "thư viện", "mượn sách", "cầu lông", "chi tiêu", "đồ ăn", "đặt lịch khám", "phòng khám", "kho hàng"];
  const topic = topics.find(word => a.includes(word) && b.includes(word));
  const field = normalize(target.field || "");
  const sameField = field && !["web", "mobile", "quản lý"].includes(field) && field === normalize(candidate.field || "");
  let score = topic ? 16 : sameField ? 9 : 0;
  if (topic || sameField) reasons.push("Cùng nghiệp vụ " + (topic || field));

  const phrases = (s: string) => {
    const words = normalize(s).split(" ");
    return words.slice(1).map((word, i) => words[i] + " " + word)
      .filter(pair => !["quản lý", "ứng dụng", "hệ thống", "người dùng", "dự án", "sinh viên", "hỗ trợ", "có thể", "phần mềm"].includes(pair));
  };
  const match = (source: string, destination: string, label: string, weight: number) => {
    const other = new Set(phrases(destination));
    const common = [...new Set(phrases(source).filter(pair => other.has(pair)))].slice(0, 2);
    if (common.length) {
      const explanation = topics.find(word => normalize(source).includes(word) && destination.includes(word));
      reasons.push(label + (explanation ? " liên quan đến " + explanation : " có từ khóa chung"));
    }
    return common.length * weight;
  };
  score += match(target.objective, b, "Mục tiêu", 4);
  score += match(target.requirements.map(r => r.title).join(" "), b, "Yêu cầu", 3);
  score += match(a, b, "Bài toán", 1);
  const weak = !topic && !sameField && (score < 6 ||
    (topics.some(word => a.includes(word)) && topics.some(word => b.includes(word))));
  if (weak) reasons.unshift("Ít liên quan về nghiệp vụ, chỉ nên tham khảo");
  const stack = (p: Project) => {
    const { frontend, backend, database, hosting } = p.technologies;
    return [frontend, backend, database, hosting].filter((v): v is string => !!v && v !== "Không cần");
  };
  const chosen = stack(target);
  const known = chosen.length ? chosen : getAllKnownSkills(target);
  const shared = stack(candidate).filter(tech => known.some(s => s.toLowerCase() === tech.toLowerCase()));
  if (shared.length) {
    score += chosen.length ? Math.min(3, shared.length) : 0.5;
    reasons.push((chosen.length ? "Cùng dùng " : "Nhóm đã biết ") + shared.join(", "));
  }
  if (target.projectType && target.projectType === candidate.projectType) score += 0.5;
  return { score, weak, reasons };
}

export function findSimilarPublicProjects(
  target: Project,
  publicProjects: Project[],
  options: { onlyCompletedOrVerified?: boolean } = { onlyCompletedOrVerified: true }
) {
  publicProjects = publicProjects.filter(p => p.isPublic && p.id !== target.id);
  const eligible = options.onlyCompletedOrVerified
    ? publicProjects.filter((item) => item.status === "completed" || item.verified)
    : publicProjects;

  const pool = eligible.length ? eligible : publicProjects;

  const scoredList = [...pool]
    .map((candidate) => {
      return { project: candidate, ...scoreProjectSimilarity(target, candidate) };
    })
    .sort((a, b) => Number(a.weak) - Number(b.weak) || b.score - a.score);

  const ranked = scoredList.map((item) => item.project);
  const reasonsById: Record<string, string[]> = {};
  for (const item of scoredList) {
    reasonsById[item.project.id] = item.reasons;
  }

  const preferred = target.referenceProjectId
    ? ranked.find((item) => item.id === target.referenceProjectId)
    : undefined;

  const bestMatch = preferred ?? ranked[0];
  const weak = scoredList.find(item => item.project === bestMatch)?.weak ?? true;
  return {
    bestMatch,
    weak,
    recommendationSource: weak ? undefined : bestMatch,
    ranked,
    reasonsById,
  };
}

export type TechOptionRecommendation = {
  priorityScore: number;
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
  const duration = project.expectedDuration ?? "";
  const upper = (s: string) => Math.max(0, ...(s.match(/\d+/g) ?? []).map(Number));
  const durationLimit = /ngày/i.test(duration) ? 28 : /tuần/i.test(duration) ? 4 : 0;
  const isShortDuration = /ngắn/i.test(duration) || (upper(duration) > 0 && upper(duration) <= durationLimit);
  const people = memberSkillRows(project);
  const size = upper(project.memberCount || "") || project.assigneeNames.split(",").filter(s => s.trim()).length;
  const needs = project.requirements.filter(r => r.priority === "must").map(r => r.title + " " + (r.description || "")).join(" ");
  const realtime = /tức thời|thời gian thực|realtime|real.time|リアルタイム|即時/i.test(needs);
  const relational = /báo cáo|quan hệ|thống kê|レポート|リレーショナル|統計|集計/i.test(needs);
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
      const experienced = people.filter(row => row.some(s => s.toLowerCase() === opt.name.toLowerCase())).length;
      if (experienced) {
        priorityScore += Math.min(3, experienced);
        reasons.push(experienced + " thành viên biết " + opt.name);
      } else if (matchesKnownSkill) reasons.push("Khớp kỹ năng nhóm");
      if (size && size <= 3 && ["Firebase", "Supabase"].includes(opt.name)) {
        priorityScore += 2;
        reasons.push("Giảm việc vận hành cho nhóm " + size + " người");
      }
      if (size >= 5 && opt.name === "Node.js") {
        priorityScore += 2;
        reasons.push("Nhóm " + size + " người có thể chia riêng phần API");
      }
      if (realtime && opt.name === "Firebase") {
        priorityScore += 6;
        reasons.push("Đồng bộ tức thời theo yêu cầu bắt buộc");
      }
      if (relational && ["Node.js", "PostgreSQL"].includes(opt.name)) {
        priorityScore += 6;
        reasons.push(opt.name === "PostgreSQL" ? "Truy vấn báo cáo quan hệ" : "Xây dựng API báo cáo");
      }
      if (matchesReference && referenceProject) reasons.push(`Dùng trong "${referenceProject.name}"`);
      if (key === "frontend" && isMobile && opt.name === "Flutter") reasons.push("Tối ưu cho ứng dụng di động");
      if (isShortDuration && (opt.name === "Supabase" || opt.name === "Firebase" || opt.name === "Vercel")) {
        reasons.push("Triển khai nhanh trong " + duration);
      }

      const explanation = reasons.join(". ");
      let suitability = "Cân nhắc";
      if (opt.name === "Không cần") {
        suitability = hasMustRequirements > 2 ? "Không khuyến nghị khi có nhiều nghiệp vụ" : "Chỉ phù hợp trang tĩnh";
      } else if (opt.name === "Local") {
        suitability = "Chỉ phù hợp kiểm tra nội bộ";
      } else if (priorityScore >= 4) {
        suitability = explanation ? `Rất phù hợp. ${explanation}` : "Rất phù hợp";
      } else if (priorityScore >= 2) {
        suitability = explanation ? `Phù hợp. ${explanation}` : "Phù hợp";
      } else if (reasons.length) {
        suitability = `Khả thi. ${explanation}`;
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
          priorityScore: item.priorityScore,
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
  const size = project.memberCount?.trim();
  const group = !size ? "nhóm" : /^[0-9\s–-]+$/.test(size) ? "nhóm " + size + " người" : size;
  const mustTitles = project.requirements
    .filter((item) => item.priority === "must")
    .map((item) => item.title)
    .join(", ");

  const { frontend, hosting } = project.technologies;
  const duration = project.expectedDuration?.trim();
  const weeks = duration?.match(/^(\d+)\s*tuần$/i);
  const midpoint = weeks && Number(weeks[1]) > 1
    ? "trong " + Math.ceil(Number(weeks[1]) / 2) + " tuần đầu"
    : "trong nửa đầu dự án";

  return [
    `Chuẩn bị môi trường ${frontend || "phát triển"} cho ${group} và chạy thử trên ${hosting || "nền tảng triển khai"}.`,
    `Ưu tiên ${mustTitles || "luồng sử dụng chính"} ${midpoint}.`,
    "Giao từng việc cho một thành viên và thống nhất tiêu chí hoàn thành.",
    "Thử các luồng chính, sửa lỗi nghiêm trọng và triển khai bản ổn định.",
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
    if (!Number.isNaN(parsed.getTime())) {
      if (parsed <= start) return targetDate;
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
  const key = titleKey;
  const people = new Map<string, { name: string; skills: string[]; load: number }>();
  for (const name of project.assigneeNames.split(",").map(s => s.trim()).filter(Boolean)) {
    people.set(key(name), { name, skills: [], load: 0 });
  }
  for (const line of (project.memberSkills || "").split("\n")) {
    const [name, skills] = line.split(":");
    if (!name.trim() || !skills) continue;
    const person = people.get(key(name)) ?? { name: name.trim(), skills: [], load: 0 };
    person.skills = skills.split(/[,;/]/).map(key).filter(Boolean);
    people.set(key(name), person);
  }
  const members = [...people.values()];
  const { frontend, backend, database, hosting } = project.technologies;
  const size = Math.max(members.length, parseInt(project.memberCount, 10) || 1);
  const must = project.requirements.filter(req => req.priority === "must");
  const items: (Task & { skills: string[] })[] = [];
  function add(title: string, source: string, criteria: string, skills: (string | undefined)[],
               steps: string[], requirementId?: string, fromTemplate = true) {
    if (items.some(item => key(item.title) === key(title))) return;
    items.push({
      id: `task-w1-${Date.now()}-${items.length}`, title, suggestionSource: source, fromTemplate,
      skills: skills.map(s => key(s || "")).filter(Boolean), acceptanceCriteria: criteria,
      howToSteps: steps, requirementId, weekLabel: "Tuần 1", status: "todo",
      priority: !items.length || requirementId ? "high" : "medium",
    });
  }
  add(frontend ? `Khởi tạo khung dự án ${frontend} & cấu trúc thư mục` : "Khởi tạo kho mã và cấu trúc thư mục",
    frontend ? "Frontend" : "Khởi động dự án", "Cả nhóm chạy được dự án theo hướng dẫn trong README.",
    [frontend, "frontend", "git"], ["Tạo kho Git và khung dự án.", "Ghi lại lệnh cài đặt và chạy thử từ bản sao mới."]);
  if (database && database !== "Không cần") {
    add("Thiết kế dữ liệu trên " + database, "Cơ sở dữ liệu", "Đọc và ghi được một bản ghi mẫu cho luồng chính.",
      [database, "database", "sql"], ["Xác định các trường bắt buộc.", "Tạo dữ liệu thử và kiểm tra truy vấn."]);
  }
  if (backend && backend !== "Không cần") {
    add("Kết nối ứng dụng với " + backend, "Backend", "Ứng dụng nhận được dữ liệu thử và báo lỗi khi mất kết nối.",
      [backend, "backend"], ["Cấu hình kết nối trong môi trường phát triển.", "Thử tải dữ liệu khi có và mất kết nối."]);
  }
  for (const req of must) {
    const guide = getDefaultTaskGuide(req.title, req.id);
    add(req.title, "Yêu cầu phải có", req.successCriteria || guide.acceptanceCriteria,
      [frontend, backend], guide.howToSteps, req.id, req.fromTemplate ?? !/^req-\d+$/.test(req.id));
  }
  if (!must.length) {
    const sample = referenceProject?.tasks.find(t => t.title.trim() &&
      !project.requirements.some(r => key(r.title) === key(t.title)));
    if (sample && referenceProject) {
      const guide = getDefaultTaskGuide(sample.title);
      add(sample.title, "Tham khảo từ " + referenceProject.name, sample.acceptanceCriteria || guide.acceptanceCriteria,
        [frontend, "frontend"], guide.howToSteps);
    } else {
      add("Phác thảo giao diện chính", "Khởi động dự án", "Có bản phác thảo thể hiện thao tác chính của người dùng.",
        ["ui", "ux", "figma", frontend], ["Chọn một tình huống sử dụng.", "Vẽ các màn hình và nối các bước thao tác."]);
    }
  }
  if (size >= 3 && items.length < 5) {
    add("Chuẩn bị dữ liệu kiểm thử", "Quy mô nhóm", "Có dữ liệu hợp lệ, dữ liệu sai và trường hợp danh sách trống.",
      ["qa", "test", database], ["Liệt kê các tình huống chính.", "Tạo bộ dữ liệu giả cho từng tình huống."]);
  }
  add("Kiểm thử luồng chính", "Kiểm thử", "Ghi lại kết quả một lượt thành công và một lượt nhập sai.",
    ["qa", "test", "tester"], ["Chạy thử từ đầu đến cuối.", "Ghi các lỗi kèm bước tái hiện."]);
  add(hosting ? "Triển khai bản demo lên " + hosting : "Chuẩn bị bản demo", hosting ? "Hosting" : "Khởi động dự án",
    hosting ? "Cả nhóm mở được đường dẫn demo và thao tác trên màn hình chính." : "Chạy được bản demo trên máy thứ hai.",
    [hosting, "devops"], ["Kiểm tra cấu hình bản build.", "Chạy thử trên môi trường đích."]);

  const titles = new Set(project.tasks.map(task => key(task.title)));
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 7);
  const limit = deadline.getFullYear() + "-" + String(deadline.getMonth()+1).padStart(2,"0") + "-" + String(deadline.getDate()).padStart(2,"0");
  const end = project.targetDate && project.targetDate < limit ? project.targetDate : limit;
  return items.flatMap(({ skills, ...task }, index) => {
    if (titles.has(key(task.title)) || (task.requirementId && project.tasks.some(t => t.requirementId === task.requirementId))) return [];
    const matching = members.filter(m => m.skills.some(skill => skills.includes(skill)));
    const person = (matching.length ? matching : members).sort((a, b) => a.load - b.load)[0];
    if (person) person.load++;
    return [{ ...task, assigneeName: person?.name || "", dueDate: computeStaggeredDueDate(index, items.length, end) }];
  });
}

export const statusLabels: Record<TaskStatus, string> = {
  todo: "Chưa làm",
  doing: "Đang làm",
  review: "Chờ kiểm tra",
  done: "Hoàn thành",
};

export function calculateTaskProgress(tasks: Task[]) {
  if (!tasks.length) return 0;
  return Math.round((tasks.filter((task) => task.status === "done").length / tasks.length) * 100);
}

export function getProjectProgress(project: Project) {
  return calculateTaskProgress(project.tasks);
}

export function getProjectDisplayStatus(project: Project): ProjectStatus {
  const { tasks } = project;
  if (!tasks.length) return "setup";
  if (tasks.some((task) => task.blocked && task.status !== "done")) return "blocked";
  if (tasks.every((task) => task.status === "done")) {
    return canViewResult(project) ? "completed" : "review";
  }
  return tasks.some((task) => task.status !== "todo") ? "in_progress" : "setup";
}

export function localDay(date = new Date()) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

export function deadlineNotice(task: Task, today: number) {
  if (task.status === "done") return;
  const days = Date.parse(task.dueDate || "") / 86400000 - today;
  if (!Number.isFinite(days)) return { days: Infinity, label: "Chưa đặt hạn", tone: "none" };
  if (days < 0) return { days, label: "Quá hạn " + -days + " ngày", tone: "late" };
  if (days === 0) return { days, label: "Đến hạn hôm nay", tone: "today" };
  if (days <= 2) return { days, label: "Còn " + days + " ngày", tone: "soon" };
}

export function taskRequirementId(project: Project, task: Task) {
  // Empty string records an explicit unlink. Older suggestions have no link at all.
  if (task.requirementId === "" || project.requirements.some(r => r.id === task.requirementId)) {
    return task.requirementId;
  }
  const title = titleKey(task.title);
  if (!title || project.tasks.filter(t => titleKey(t.title) === title).length !== 1) return;
  const matches = project.requirements.filter(r => titleKey(r.title) === title);
  if (matches.length === 1 && !project.tasks.some(t => t.requirementId === matches[0].id)) return matches[0].id;
}

export function isRequirementDone(project: Project, requirement: Requirement) {
  return project.tasks.some(task => task.status === "done" && taskRequirementId(project, task) === requirement.id);
}

export function unfinishedRequired(project: Project) {
  return project.requirements.filter(req => req.priority === "must" && !isRequirementDone(project, req));
}

// Reapply only the rows and fields edited in this tab. A concurrent removal
// wins over an edit, and new rows from other tabs keep their place.
export function mergeEditedRows<T extends { id: string }>(before: T[], edited: T[], latest: T[]): T[] {
  if (latest === before) return edited;
  const old = new Map(before.map(row => [row.id, row]));
  const changes = new Map(edited.map(row => [row.id, row]));
  const merged: T[] = [];
  for (const row of latest) {
    const base = old.get(row.id);
    const next = changes.get(row.id);
    if (!base || next === base) {
      merged.push(row);
    } else if (next) {
      const result = { ...row };
      for (const key of Object.keys(next) as Array<keyof T>) {
        if (next[key] !== base[key]) result[key] = next[key];
      }
      merged.push(result);
    }
    changes.delete(row.id);
  }
  return merged.concat([...changes.values()].filter(row => !old.has(row.id)));
}

export function hasCompletedWork(project: Project) {
  return project.tasks.some(task => task.status === "done" && !!task.title?.trim());
}

export function canViewResult(project: Project) {
  const { requirements, responsive, criticalBugs, guide } = project.completion;
  return hasCompletedWork(project) &&
    requirements && responsive && criticalBugs && guide &&
    unfinishedRequired(project).length === 0;
}

export function isGitHubRepo(value?: string): value is string {
  if (!value || /[\s\\]/.test(value)) return false;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && url.hostname === "github.com" &&
      !url.port && !url.username && !url.password &&
      /^\/[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_.-]+\/?$/i.test(url.pathname);
  } catch {
    return false;
  }
}

export function transitionTask(task: Task, status: TaskStatus, blocked = task.blocked): Task {
  return {
    ...task, status, blocked: status !== "done" && blocked,
    previousStatus: status === "done"
      ? task.status === "done" ? task.previousStatus : task.status
      : undefined,
  };
}
