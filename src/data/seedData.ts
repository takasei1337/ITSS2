import type { AppState, CommunitySharePost, Project, Requirement, Task, TeamDiscussionPost } from "../types";
import { getDefaultTaskGuide, suggestedRequirements } from "../utils/project";

const buildTasksFromRequirements = (
  requirements: Requirement[],
  members: string[],
  doneCount: number,
  dueDate = "2026-12-20"
): Task[] =>
  requirements
    .filter((item) => item.priority === "must")
    .map((requirement, index) => {
      const guide = getDefaultTaskGuide(requirement.title, requirement.id);
      return {
        id: `task-${index + 1}`,
        requirementId: requirement.id,
        title: requirement.title,
        howToSteps: guide.howToSteps,
        acceptanceCriteria: guide.acceptanceCriteria,
        beginnerTip: guide.beginnerTip,
        assigneeName: members[index % Math.max(members.length, 1)] ?? "",
        status: index < doneCount ? "done" : "todo",
        priority: index < 2 ? "high" : "medium",
        dueDate,
      };
    });

const libraryRequirements: Requirement[] = [
  { id: "lib-req-1", title: "Đăng nhập", description: "Phân quyền thủ thư và sinh viên khi vào hệ thống.", priority: "must" },
  { id: "lib-req-2", title: "Tra cứu sách theo tên và tác giả", description: "Tìm kiếm nhanh tình trạng sách còn hay đã mượn.", priority: "must" },
  { id: "lib-req-3", title: "Quản lý phiếu mượn trả", description: "Ghi nhận ngày mượn, hạn trả và đánh dấu đã trả.", priority: "must" },
  { id: "lib-req-4", title: "Theo dõi tiến độ", description: "Thống kê số sách quá hạn và đầu sách mượn nhiều.", priority: "should" },
];

const expenseRequirements: Requirement[] = [
  { id: "exp-req-1", title: "Đăng nhập", description: "Đồng bộ dữ liệu chi tiêu theo tài khoản cá nhân.", priority: "must" },
  { id: "exp-req-2", title: "Ghi chép thu chi hằng ngày", description: "Nhập số tiền, danh mục và ghi chú nhanh trong 3 chạm.", priority: "must" },
  { id: "exp-req-3", title: "Thống kê chi tiêu theo tháng", description: "Biểu đồ tỷ trọng chi tiêu và cảnh báo vượt hạn mức.", priority: "must" },
  { id: "exp-req-4", title: "Xuất báo cáo cuối tháng", description: "Lưu tổng hợp chi tiêu theo danh mục.", priority: "could" },
];

const badmintonRequirements: Requirement[] = [
  { id: "bad-req-1", title: "Đăng nhập", description: "Người chơi lưu lịch sử đặt sân và số điện thoại.", priority: "must" },
  { id: "bad-req-2", title: "Xem khung giờ sân trống", description: "Hiển thị lưới giờ trống theo ngày và cụm sân.", priority: "must" },
  { id: "bad-req-3", title: "Đặt lịch giữ sân", description: "Chọn khung giờ, xác nhận đặt và khóa giờ tránh trùng.", priority: "must" },
  { id: "bad-req-4", title: "Theo dõi tiến độ", description: "Chủ sân xem tỷ lệ lấp đầy sân trong ngày.", priority: "should" },
];

const foodRequirements: Requirement[] = [
  { id: "food-req-1", title: "Đăng nhập", description: "Sinh viên đăng nhập bằng tài khoản học phần.", priority: "must" },
  { id: "food-req-2", title: "Xem thực đơn và đặt món trước", description: "Chọn món theo quầy và hẹn giờ lấy tại căn tin.", priority: "must" },
  { id: "food-req-3", title: "Giao việc", description: "Quầy bếp nhận đơn mới và đổi trạng thái món sẵn sàng.", priority: "must" },
  { id: "food-req-4", title: "Theo dõi tiến độ", description: "Sinh viên xem trạng thái đơn đang chuẩn bị hay đã xong.", priority: "must" },
];

function exampleProject(id: string, name: string, field: string, problemStatement: string,
  objective: string, frontend: string, titles: string[]): Project {
  const requirements: Requirement[] = titles.map((title, index) => ({
    id: id + "-" + index, title, priority: index < 2 ? "must" : "could",
  }));
  return {
    id, name, field, objective, problemStatement, description: objective, requirements,
    authorGroup: "Mẫu minh họa", isPublic: true, projectType: "Web app",
    targetUsers: field, memberCount: "3 người", expectedDuration: "3 tuần",
    knownSkills: [frontend, "Node.js", "PostgreSQL"], assigneeNames: "",
    technologies: { frontend, backend: "Node.js", database: "PostgreSQL", hosting: "Vercel" },
    tasks: buildTasksFromRequirements(requirements, [], 2),
    status: "completed", currentScreen: "S08", updatedAt: "Mẫu minh họa",
    completion: { requirements: true, responsive: true, criticalBugs: true, guide: true },
  };
}

export const publicProjects: Project[] = [
  exampleProject("sample-room", "Đặt phòng tự học", "Giáo dục", "Sinh viên không biết phòng tự học nào còn trống.",
    "Tìm phòng trống theo giờ và đặt phòng không trùng lịch.", "Vue",
    ["Xem phòng trống theo giờ", "Đặt phòng theo khung giờ", "Lưu phòng yêu thích"]),
  exampleProject("sample-store", "Cửa hàng trực tuyến", "Bán lẻ", "Cửa hàng thường bỏ sót đơn đặt qua tin nhắn.",
    "Theo dõi đơn hàng từ giỏ hàng đến giao hàng.", "React",
    ["Thêm sản phẩm vào giỏ hàng", "Xác nhận đơn hàng", "Áp dụng mã giảm giá"]),
  exampleProject("sample-clinic", "Đặt lịch khám", "Y tế", "Bệnh nhân mất thời gian chờ tại phòng khám.",
    "Đặt lịch khám theo bác sĩ và tránh trùng lịch.", "React",
    ["Tra cứu lịch bác sĩ", "Đặt lịch khám", "Đổi giờ hẹn"]),
  exampleProject("sample-stock", "Kiểm kê kho hàng", "Kho vận", "Số liệu kho hàng lệch giữa các ca.",
    "Kiểm soát nhập xuất và lập báo cáo tồn kho.", "Vue",
    ["Ghi nhận nhập xuất", "Báo cáo tồn kho", "Cảnh báo sắp hết hàng"]),
  {
    id: "public-library",
    name: "Hệ thống quản lý thư viện trường học",
    description: "Quản lý đầu sách, tra cứu tình trạng và phiếu mượn trả cho thủ thư & sinh viên.",
    problemStatement: "Thủ thư đang theo dõi sách và lượt mượn bằng nhiều bảng tính rời rạc, dễ thất lạc phiếu.",
    targetUsers: "Thủ thư và sinh viên trong trường.",
    objective: "Thống nhất tra cứu sách và quản lý mượn trả trên một hệ thống web.",
    projectType: "Web app",
    field: "Web - Quản lý",
    memberCount: "4 người",
    expectedDuration: "1-2 tháng",
    knownSkills: ["HTML/CSS/JS", "React", "Node.js", "PostgreSQL / SQL"],
    assigneeNames: "Hải, Linh, Minh, Thảo",
    targetDate: "2026-11-10",
    status: "completed",
    currentScreen: "S08",
    updatedAt: "Đã hoàn thành",
    isPublic: true,
    verified: true,
    githubUrl: "https://github.com/demirelfth/library-management-system",
    sourceSummary: "Monorepo gồm frontend React (Vite + TypeScript) và backend Node.js/Express kết nối PostgreSQL, có script seed dữ liệu mẫu và tài liệu API trong README.",
    courseName: "Nhập môn Công nghệ phần mềm",
    authorGroup: "Nhóm CNTT-02 (K66)",
    outcomeSummary: "Hoàn thành 100% tính năng cốt lõi trong 6 tuần, chạy ổn định trên Vercel.",
    starterRoadmap: [
      "Bước 1 - Dựng khung React + Node.js và thiết kế 3 bảng chính: Sách, Độc giả, Phiếu mượn.",
      "Bước 2 - Làm trước luồng tra cứu sách và tạo phiếu mượn để kiểm tra dữ liệu sớm.",
      "Bước 3 - Bổ sung đăng nhập phân quyền thủ thư trước khi làm màn hình thống kê.",
      "Bước 4 - Kiểm thử các trường hợp quá hạn/trùng mã sách rồi triển khai lên Vercel.",
    ],
    requirements: libraryRequirements,
    technologies: {
      frontend: "React",
      backend: "Node.js",
      database: "PostgreSQL",
      hosting: "Vercel",
      note: "Nhóm đã quen JavaScript nên dùng React + Node.js giúp chia việc frontend/backend nhanh và dễ ghép API.",
    },
    tasks: buildTasksFromRequirements(libraryRequirements, ["Hải", "Linh", "Minh", "Thảo"], 3, "2026-11-10"),
    completion: { requirements: true, responsive: true, criticalBugs: true, guide: true },
  },
  {
    id: "public-badminton",
    name: "Website đặt lịch sân cầu lông",
    description: "Xem khung giờ trống theo ngày và đặt giữ sân trực tuyến tránh trùng lịch.",
    problemStatement: "Người chơi phải nhắn tin hỏi từng khung giờ trống, chủ sân dễ ghi nhầm trùng lịch.",
    targetUsers: "Sinh viên chơi cầu lông và chủ cụm sân quanh trường.",
    objective: "Minh bạch lịch trống theo giờ và xác nhận đặt sân tức thì.",
    projectType: "Web app",
    field: "Web - Đặt lịch",
    memberCount: "4 người",
    expectedDuration: "1-2 tháng",
    knownSkills: ["HTML/CSS/JS", "Vue", "Supabase"],
    assigneeNames: "Đức, Hương, Khôi, Vy",
    targetDate: "2026-12-10",
    status: "review",
    currentScreen: "S07",
    updatedAt: "Tuần trước",
    isPublic: true,
    verified: true,
    githubUrl: "https://github.com/rahmat-ama/badminton_reservation_app",
    sourceSummary: "Ứng dụng đặt sân cầu lông dùng Vue 3 (Vite, Pinia, Tailwind CSS) kết hợp backend và cơ sở dữ liệu PostgreSQL, chia module theo lịch sân và đặt chỗ.",
    courseName: "Công nghệ Web & Dịch vụ trực tuyến",
    authorGroup: "Nhóm Web-07 (K66)",
    outcomeSummary: "Đạt 100% công việc cốt lõi, đang kiểm tra hiển thị trên điện thoại trước khi tổng kết.",
    starterRoadmap: [
      "Bước 1 - Chốt cấu trúc khung giờ sân và dùng Supabase để giảm thời gian viết backend.",
      "Bước 2 - Hoàn thành màn hình xem lịch trống dạng lưới trước khi làm form đặt sân.",
      "Bước 3 - Kiểm tra kỹ logic chặn đặt trùng cùng sân và cùng khung giờ.",
      "Bước 4 - Thử nghiệm trên điện thoại của 5 người dùng thật và đẩy lên Vercel.",
    ],
    requirements: badmintonRequirements,
    technologies: {
      frontend: "Vue",
      backend: "Supabase",
      database: "Supabase",
      hosting: "Vercel",
      note: "Dùng Supabase giúp nhóm tập trung làm giao diện chọn giờ mà không tốn nhiều công dựng server.",
    },
    tasks: buildTasksFromRequirements(badmintonRequirements, ["Đức", "Hương", "Khôi", "Vy"], 3, "2026-12-10"),
    completion: { requirements: true, responsive: true, criticalBugs: true, guide: false },
  },
  {
    id: "public-expense",
    name: "Ứng dụng quản lý chi tiêu cá nhân",
    description: "Ghi chép thu chi hằng ngày, phân loại khoản chi và cảnh báo vượt ngân sách tháng.",
    problemStatement: "Sinh viên thường tiêu quá hạn mức vào cuối tháng vì không tổng hợp được các khoản chi nhỏ.",
    targetUsers: "Sinh viên và người đi làm trẻ.",
    objective: "Ghi thu chi dưới 10 giây và nhìn rõ ngân sách còn lại trong tháng.",
    projectType: "Mobile app",
    field: "Ứng dụng di động - Tài chính",
    memberCount: "3 người",
    expectedDuration: "1 tháng",
    knownSkills: ["Flutter", "Firebase"],
    assigneeNames: "Khang, Ngọc, Tâm",
    targetDate: "2026-11-28",
    status: "completed",
    currentScreen: "S08",
    updatedAt: "3 ngày trước",
    isPublic: true,
    verified: true,
    githubUrl: "https://github.com/hyperonetech/Trackex",
    sourceSummary: "Ứng dụng Flutter theo kiến trúc Feature-first, tích hợp Firebase Auth và Cloud Firestore đồng bộ thu chi realtime.",
    courseName: "Lập trình thiết bị di động",
    authorGroup: "Nhóm Mobile-04 (K67)",
    outcomeSummary: "Hoàn thành 100% tính năng, đồng bộ realtime giữa thiết bị qua Firebase.",
    starterRoadmap: [
      "Bước 1 - Dựng khung Flutter với 3 màn chính: Nhập thu chi, Lịch sử, Thống kê.",
      "Bước 2 - Kết nối Firebase Auth và Firestore để lưu giao dịch theo tài khoản.",
      "Bước 3 - Hoàn thiện tính tổng theo tháng trước rồi mới thêm biểu đồ.",
      "Bước 4 - Kiểm thử thao tác nhập nhanh trên máy thật trước khi nộp đồ án.",
    ],
    requirements: expenseRequirements,
    technologies: {
      frontend: "Flutter",
      backend: "Firebase",
      database: "Firebase",
      hosting: "Firebase Hosting",
      note: "Nhóm nhỏ 3 người, chọn Flutter + Firebase để làm nhanh ứng dụng di động trong 4 tuần.",
    },
    tasks: buildTasksFromRequirements(expenseRequirements, ["Khang", "Ngọc", "Tâm"], 3, "2026-11-28"),
    completion: { requirements: true, responsive: true, criticalBugs: true, guide: true },
  },
  {
    id: "public-food",
    name: "App đặt đồ ăn cho sinh viên",
    description: "Đặt trước món ăn tại căn tin vào giờ nghỉ trưa để giảm thời gian xếp hàng.",
    problemStatement: "Sinh viên mất 15-20 phút chờ mua cơm giờ cao điểm giữa hai ca học.",
    targetUsers: "Sinh viên và các quầy đồ ăn trong khuôn viên trường.",
    objective: "Cho phép đặt món trước giờ nghỉ và nhận thông báo khi món đã chuẩn bị xong.",
    projectType: "Mobile app",
    field: "Ứng dụng di động - Dịch vụ",
    memberCount: "4 người",
    expectedDuration: "1-2 tháng",
    knownSkills: ["Flutter", "Node.js", "PostgreSQL / SQL"],
    assigneeNames: "Hà, Khoa, Lan, Minh",
    targetDate: "2026-12-28",
    status: "completed",
    currentScreen: "S08",
    updatedAt: "Đã hoàn thành",
    isPublic: true,
    verified: true,
    githubUrl: "https://github.com/ashishu8888/Food-ordering-app",
    sourceSummary: "App Flutter cho sinh viên kèm backend Node.js xử lý thực đơn và trạng thái đơn hàng theo thời gian thực.",
    courseName: "ITSS in Japanese (2)",
    authorGroup: "Nhóm SE-03 (K67)",
    outcomeSummary: "Hoàn thành 100% tính năng cốt lõi (xem menu, đặt món, nhận đơn quầy bếp), chạy ổn định giờ cao điểm.",
    starterRoadmap: [
      "Bước 1 - Dựng API thực đơn và đơn hàng bằng Node.js + PostgreSQL.",
      "Bước 2 - Làm luồng đặt món cho sinh viên trước, giữ trạng thái đơn đơn giản (Mới / Đang làm / Xong).",
      "Bước 3 - Bổ sung màn hình nhận đơn cho quầy bếp sau khi đặt món chạy ổn.",
      "Bước 4 - Chạy thử giờ cao điểm giả lập với dữ liệu mẫu trước khi tổng kết.",
    ],
    requirements: foodRequirements,
    technologies: {
      frontend: "Flutter",
      backend: "Node.js",
      database: "PostgreSQL",
      hosting: "Vercel",
      note: "Backend Node.js giúp kiểm soát chặt trạng thái đơn hàng giữa sinh viên và quầy bếp.",
    },
    tasks: buildTasksFromRequirements(foodRequirements, ["Hà", "Khoa", "Lan", "Minh"], 4, "2026-12-28"),
    completion: { requirements: true, responsive: true, criticalBugs: true, guide: true },
  },
];

export const seedProjects: Project[] = [
  {
    id: "group-capstone",
    name: "Website quản lý đồ án nhóm",
    description: "Theo dõi đầu việc, tài liệu và tiến độ của các nhóm làm đồ án.",
    problemStatement: "Thành viên khó biết ai đang làm gì, làm đến đâu và phần việc nào đang chậm.",
    targetUsers: "Sinh viên làm đồ án nhóm và giảng viên hướng dẫn.",
    objective: "Giúp nhóm thống nhất yêu cầu, chọn công nghệ phù hợp và theo dõi tiến độ rõ ràng.",
    projectType: "Web app",
    field: "Web",
    memberCount: "4-5 người",
    expectedDuration: "1-2 tháng",
    knownSkills: ["HTML/CSS/JS", "React", "Git"],
    knownSkillsNote: "Tailwind CSS",
    referenceProjectId: "public-library",
    assigneeNames: "An, Bình, Chi, Dũng",
    targetDate: "2026-12-20",
    status: "in_progress",
    currentScreen: "S03",
    updatedAt: "Hôm nay, 09:30",
    requirements: structuredClone(suggestedRequirements),
    technologies: { frontend: "React", backend: "Node.js", database: "PostgreSQL", hosting: "Vercel" },
    tasks: buildTasksFromRequirements(suggestedRequirements, ["An", "Bình", "Chi", "Dũng"], 2, "2026-12-20"),
    completion: { requirements: false, responsive: false, criticalBugs: false, guide: false },
  },
];

export const seedTeamDiscussions: TeamDiscussionPost[] = [
  {
    id: "team-post-1",
    projectId: "group-capstone",
    projectName: "Website quản lý đồ án nhóm",
    authorAlias: "Thành viên ẩn danh",
    topic: "Áp lực vì tiến độ",
    content:
      "Mình đang phụ trách phần giao việc và cập nhật tiến độ nhưng thấy còn nhiều đầu việc nhỏ phát sinh, hơi lo không kịp ghép code trước hạn nộp.",
    desiredResponse: "action",
    relatedTaskTitle: "Giao việc",
    createdAt: "Hôm nay, 09:15",
    isOwn: false,
    comments: [
      {
        id: "team-comment-1",
        authorName: "Thành viên trong nhóm",
        content:
          "Tối nay nhóm họp nhanh 15 phút rà lại mấy việc phụ nhé, phần test giao diện mình có thể phụ bạn một tay.",
        createdAt: "Hôm nay, 09:40",
        helpful: true,
      },
    ],
  },
];

export const seedCommunityShares: CommunitySharePost[] = [
  {
    id: "community-share-1",
    mood: "Áp lực vì tiến độ",
    content: "Nhóm mình sắp đến hạn nộp giữa kỳ nhưng phần đăng nhập và quản lý công việc vẫn chưa ghép xong với backend.",
    createdAt: "Hôm nay, 10:15",
    comments: [
      {
        id: "community-comment-1",
        authorName: "Sinh viên CNTT (K66)",
        content: "Nhóm bạn thử chốt trước luồng đăng nhập + 1 màn công việc tối thiểu bằng mock API nếu backend chưa kịp, miễn chạy thông luồng chính trước.",
        createdAt: "Hôm nay, 10:30",
        helpful: true,
      },
    ],
  },
  {
    id: "community-share-2",
    mood: "Lo lắng, mất phương hướng",
    content: "Khi mới bắt đầu đồ án, mình thấy có quá nhiều công nghệ được gợi ý nên không biết chọn stack nào cho kịp 1 tháng.",
    createdAt: "Hôm qua, 20:40",
    comments: [
      {
        id: "community-comment-2",
        authorName: "Thành viên ẩn danh",
        content: "Ưu tiên công nghệ ít nhất 2 người trong nhóm đã từng chạy qua, tránh học mới hoàn toàn cùng lúc cả frontend lẫn backend.",
        createdAt: "Hôm qua, 21:05",
        helpful: true,
      },
    ],
  },
  {
    id: "community-share-3",
    mood: "Khó phối hợp với nhóm",
    content: "Mọi người trong nhóm đều bận môn khác nên rất khó thống nhất ai làm phần nào trước.",
    createdAt: "2 ngày trước",
    comments: [
      {
        id: "community-comment-3",
        authorName: "Mentor học phần",
        content: "Hãy tách 3 công việc đầu tiên thật nhỏ (dưới 2 tiếng mỗi công việc) rồi gán rõ 1 người phụ trách + 1 hạn hoàn thành để dễ theo dõi.",
        createdAt: "2 ngày trước",
        helpful: false,
      },
    ],
  },
];

export const createInitialState = (): AppState => ({
  projects: structuredClone(seedProjects),
  currentProjectId: null,
  anonymousPost: null,
  anonymousPosts: [],
  responses: [],
  rating: null,
  ratingsHistory: [],
  teamDiscussions: structuredClone(seedTeamDiscussions),
  communityShares: structuredClone(seedCommunityShares),
  returnTo: "/projects",
});
