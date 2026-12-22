import assert from "node:assert/strict";
import test from "node:test";
import { generated, projectText, requirementName, setLanguage, t, taskGuide, taskName } from "./src/i18n/index.ts";
import { projectNumbers, requirementTitleError, validProjectNumber } from "./src/utils/project.ts";
import { getFirstWeekTaskSuggestions, hasCompletedWork, mergeEditedRows, unfinishedRequired } from "./src/utils/project.ts";
import { localDay, deadlineNotice, canViewResult, getTechnologyRecommendations, findSimilarPublicProjects, getProjectDisplayStatus } from "./src/utils/project.ts";

test("Quy mô và thời gian cho phép để trống hoặc nhập số nguyên dương", () => {
  for (const value of ["", "1", "12"]) assert.ok(validProjectNumber(value));
  for (const value of ["-2", "0", "0.5", "1,2", "3-4", "1e3", "abc", "9007199254740992"]) {
    assert.equal(validProjectNumber(value), false, value);
  }
  assert.deepEqual(projectNumbers({ memberCount: "4 người", expectedDuration: "2 tháng" }),
    { memberCount: "4", expectedDuration: "2", durationUnit: "tháng" });
  assert.equal(projectNumbers().durationUnit, "tuần");
});

test("Tên yêu cầu duy nhất kể cả khi sửa, không phân biệt hoa thường và khoảng trắng", () => {
  const list = [{ id: "a", title: "Đặt phòng" }, { id: "b", title: "Kiểm tra" }];
  assert.ok(requirementTitleError(list, "  "));
  assert.ok(requirementTitleError(list, " ĐẶT   phòng ".normalize("NFD")));
  assert.ok(requirementTitleError(list, "Đặt phòng", "b"));
  assert.equal(requirementTitleError(list, "đặt phòng", "a"), "");
  assert.equal(requirementTitleError(list, "Đặt phòng mới"), "");
});

test("Hạn theo ngày địa phương, qua năm và mở lại việc", () => {
  const today = localDay(new Date(2026, 11, 31, 23, 59));
  const tasks = ["2027-01-03", "2027-01-02", "2026-12-31", "2026-12-30", "", "2027-01-01"].map(dueDate => ({ dueDate, status: "todo" }));
  const notices = tasks.map(task => deadlineNotice(task, today));
  assert.deepEqual(notices.map(n => n?.tone), [undefined, "soon", "today", "late", "none", "soon"]);
  assert.equal(deadlineNotice({ ...tasks[2], status: "done" }, today), undefined);
  assert.equal(deadlineNotice(tasks[2], today + 1).tone, "late");
});

const base = { id: "mine", projectType: "Web app", assigneeNames: "", name: "Đặt phòng", field: "", problemStatement: "Sinh viên cần phòng trống", objective: "Đặt phòng tự học", technologies: {}, requirements: [], tasks: [] };
const must = title => [{ id: "r", priority: "must", title }];
test("Thuật ngữ tiếng Nhật theo tài liệu nhóm, dữ liệu nhập tay và mẫu tách riêng", () => {
  const title = "Đăng nhập";
  try {
    setLanguage("ja");
    assert.equal(t("Trao đổi nhóm"), "グループ対話");
    assert.equal(t("Đối chiếu dự án tương tự"), "類似プロジェクトとの照合");
    assert.equal(t("Tiêu chí hoàn thành"), "完了基準");
    assert.equal(projectText({ id: "sample-room" }, "Đặt phòng tự học"), "自習室予約");
    assert.equal(projectText({ id: "project-100" }, "Đặt phòng tự học"), "Đặt phòng tự học");
    assert.equal(taskName({ title, fromTemplate: false }), title);
    assert.equal(requirementName({ title, fromTemplate: true }), "ログイン");
    assert.equal(taskGuide({ editedGuide: { beginnerTip: true } }, "beginnerTip", title), title);
    assert.equal(generated("Còn 2 ngày"), "あと2日");
    assert.equal(generated("Triển khai bản demo lên Vercel"), "Vercelにデモ版をデプロイ");
  } finally {
    setLanguage("vi");
  }
  assert.equal(requirementName({ title, fromTemplate: true }), title);
});

test("Đề tài tiếng Nhật đối chiếu được với mẫu tiếng Việt", () => {
  const target = { ...base, name: "自習室の予約", problemStatement: "空室が分からない", objective: "空室を検索" };
  const sample = { ...base, isPublic: true, status: "completed", id: "sample-room" };
  const other = { ...sample, id: "store", name: "Cửa hàng", problemStatement: "Giỏ hàng", objective: "" };
  const result = findSimilarPublicProjects(target, [other, sample]);
  assert.equal(result.bestMatch.id, "sample-room");
  assert.equal(result.weak, false);
});
test("Kế hoạch tuần đầu dùng kỹ năng, lọc trùng và tách yêu cầu khỏi mẫu", () => {
  const project = { ...base, memberSkills: "An: Vue\nBình: PostgreSQL\nMinh: Node.js",
    technologies: { frontend: "Vue", backend: "Node.js", database: "PostgreSQL", hosting: "Vercel" } };
  const sample = { name: "Đặt phòng", tasks: [{ title: "Xem phòng trống", assigneeName: "Khách" }] };
  const tasks = getFirstWeekTaskSuggestions(project, sample);
  assert.equal(tasks.length, 7);
  assert.deepEqual(tasks.slice(0, 3).map(t => t.assigneeName), ["An", "Bình", "Minh"]);
  assert.equal(tasks[3].suggestionSource, "Tham khảo từ Đặt phòng");
  assert.ok(tasks.every(t => t.acceptanceCriteria && localDay(new Date(t.dueDate + "T00:00:00")) <= localDay() + 7));
  const remaining = getFirstWeekTaskSuggestions({ ...project, tasks: tasks.slice(1) }, sample);
  assert.deepEqual(remaining.map(t => t.title), [tasks[0].title]);
  const own = getFirstWeekTaskSuggestions({ ...base, requirements: must("Tạo lịch") }, sample);
  assert.ok(own.some(t => t.requirementId === "r"));
  assert.ok(own.every(t => !t.assigneeName && t.title !== "Xem phòng trống"));
});
test("Lý do và điểm thay đổi theo từng thông tin của nhóm", () => {
  const option = (changes, name, group = "backend") => getTechnologyRecommendations({ ...base, ...changes })
    .find(g => g.key === group).options.find(o => o.name === name);
  const factors = [{ memberCount: "2" }, { expectedDuration: "2 tuần" }, { memberSkills: "An: Firebase" }, { requirements: must("Cập nhật tức thời") }];
  for (const factor of factors) assert.ok(option(factor, "Firebase").priorityScore > option({}, "Firebase").priorityScore);
  const firebase = option(Object.assign({}, ...factors), "Firebase");
  assert.ok(firebase.recommended);
  for (const text of ["2 người", "2 tuần", "1 thành viên", "tức thời"]) assert.ok(firebase.suitability.includes(text));
  const sql = { memberSkills: "Mai: Node.js, PostgreSQL", requirements: must("Báo cáo quan hệ") };
  assert.ok(option(sql, "Node.js").recommended);
  assert.ok(option(sql, "PostgreSQL", "database").recommended);
});
test("Ưu tiên nghiệp vụ và loại dự án riêng tư hoặc chính nó", () => {
  const room = { ...base, id: "room", technologies: { frontend: "Vue" }, status: "completed", isPublic: true };
  const shop = { ...room, id: "shop", name: "Cửa hàng", objective: "Bán hàng", problemStatement: "Đơn hàng", technologies: { frontend: "React" } };
  const result = findSimilarPublicProjects({ ...base, technologies: shop.technologies }, [shop, { ...room, isPublic: false, id: "hidden" }, room, { ...room, id: base.id }]);
  assert.deepEqual(result.ranked.map(p => p.id), ["room", "shop"]);
  assert.match(result.reasonsById.shop.join(" "), /Ít liên quan/);
});
test("Việc từ mẫu khớp duy nhất với yêu cầu thêm sau", () => {
  const a = must("Xem phòng trống theo giờ")[0];
  const b = { ...a, id: "b", title: "Đặt phòng theo khung giờ" };
  const task = { title: a.title, status: "done" };
  const project = { ...base, requirements: [a, b], tasks: [task],
    completion: { requirements: true, responsive: true, guide: true, criticalBugs: true } };
  assert.deepEqual(unfinishedRequired(project), [b]);
  assert.equal(canViewResult(project), false);
  assert.equal(canViewResult({ ...project, requirements: [a] }), true);
  for (const change of [{ status: "todo" }, { requirementId: "" }]) {
    assert.deepEqual(unfinishedRequired({ ...project, tasks: [{ ...task, ...change }] }), [a, b]);
  }
  assert.deepEqual(unfinishedRequired({ ...project, tasks: [{ ...task, requirementId: b.id }] }), [a]);
  assert.deepEqual(unfinishedRequired({ ...project, tasks: [task, { ...task }] }), [a, b]);
  assert.equal(unfinishedRequired({ ...project, requirements: [a, { ...a, id: "c" }] }).length, 2);
});

test("Điều kiện kết quả và trạng thái khi mở lại", () => {
  const project = { ...base, requirements: must("Xem lịch"), completion: {requirements:true, responsive:true, guide:true, criticalBugs:true}, tasks:[{title:"Xem lịch", status:"done", requirementId:"r"}] };
  assert.equal(canViewResult(project), true);
  project.completion.guide = false;
  assert.equal(canViewResult(project), false);
  project.completion.guide = true;
  project.tasks[0].status = "doing";
  assert.equal(canViewResult(project), false);
  assert.equal(getProjectDisplayStatus(project), "in_progress");
});

test("Chỉ nhận URL kho GitHub hợp lệ", async () => {
  const { isGitHubRepo } = await import("./src/utils/project.ts");
  assert.ok(isGitHubRepo("https://github.com/team/demo.git"));
  for (const url of ["https://github.com.evil.test/a/b", "https://example.org/a/b", "https://github.com/a", "https://x@github.com/a/b", "javascript:alert(1)"]) {
    assert.equal(isGitHubRepo(url), false);
  }
});

test("Mẫu yếu chọn thủ công chỉ dùng đối chiếu", () => {
  const expense = { ...base, id: "expense", isPublic: true, status: "completed", name: "Chi tiêu", objective: "Thống kê chi tiêu", problemStatement: "Theo dõi chi tiêu", technologies: { frontend: "Flutter" } };
  const match = findSimilarPublicProjects({ ...base, referenceProjectId: expense.id }, [expense]);
  assert.equal(match.bestMatch, expense);
  assert.equal(match.weak, true);
  assert.equal(match.recommendationSource, undefined);
});

test("Hoàn thành việc chờ kiểm tra rồi mở lại sau khi lưu", async () => {
  const { transitionTask } = await import("./src/utils/project.ts");
  const task = transitionTask({ status: "review", blocked: true }, "done");
  assert.equal(task.blocked, false);
  const saved = JSON.parse(JSON.stringify(task));
  assert.equal(transitionTask(saved, saved.previousStatus).status, "review");
});

test("Lộ trình và lý do đối chiếu không hiển thị mảnh từ", async () => {
  const { getSuggestedRoadmap, scoreProjectSimilarity } = await import("./src/utils/project.ts");
  const project = { ...base, memberCount: "2", problemStatement: "Sinh viên không biết phòng trống theo giờ", requirements: must("Xem phòng trống theo giờ") };
  const reasons = scoreProjectSimilarity(project, { ...project, id: "sample" }).reasons.join(" ");
  assert.doesNotMatch(reasons, /viên không|trống theo/);
  assert.match(getSuggestedRoadmap(project)[0], /nhóm 2 người/);
});

test("Chỉ mở kết quả khi có công việc thực sự hoàn thành và đủ tiêu chí", () => {
  const ready = { ...base, completion: { requirements: true, responsive: true, guide: true, criticalBugs: true } };
  assert.equal(canViewResult(ready), false);
  assert.equal(hasCompletedWork({ tasks: [{ title: "  ", status: "done" }] }), false);
  assert.equal(canViewResult({ ...ready, tasks: [{ title: "A", status: "doing" }] }), false);
  assert.equal(canViewResult({ ...ready, tasks: [{ title: "A", status: "done" }] }), true);
});

test("Hai tab sửa công việc không ghi đè các dòng khác hoặc khôi phục việc đã xóa", () => {
  const old = [{ id: "a", title: "A", status: "todo" }, { id: "b" }, { id: "c" }];
  const mine = [{ ...old[0], title: "A1" }, { id: "b", title: "B" }, { id: "d" }];
  const other = [{ ...old[0], status: "done" }, { id: "c" }, { id: "e" }];
  assert.deepEqual(mergeEditedRows(old, mine, other), [
    { id: "a", title: "A1", status: "done" }, { id: "e" }, { id: "d" },
  ]);
});
