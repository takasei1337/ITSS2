import messages from "./ja.json" with { type: "json" };
import type { Project, Requirement, Task } from "../types";

export type Language = "vi" | "ja";
const key = "project-compass-language";
function readLanguage(): Language {
  try { return localStorage.getItem(key) === "ja" ? "ja" : "vi"; }
  catch { return "vi"; }
}

export let language = readLanguage();
const listeners = new Set<() => void>();
export function subscribeLanguage(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function setLanguage(next: Language) {
  language = next;
  try { localStorage.setItem(key, next); } catch { /* Still switch for this session. */ }
  listeners.forEach(listener => listener());
}

// Keep stored values and comparison keys independent of the interface language.
const ja: Record<string, string> = messages;
export function t(text: string | undefined): string {
  if (!text) return "";
  return language === "ja" && Object.hasOwn(ja, text) ? ja[text] : text;
}

export function projectText(project: Pick<Project, "id">, value?: string) {
  return /^(sample-|public-|group-capstone$|demo-)/.test(project.id) ? t(value) : value ?? "";
}

export function technology(value?: string) {
  return value === "Không cần" ? t(value) : value;
}

export function authorLabel(name: string) {
  return [
    "Thành viên ẩn danh",
    "Thành viên trong nhóm",
    "Sinh viên CNTT (K66)",
    "Mentor học phần",
    "Phong",
    "Thế Anh",
    "An",
    "Bình",
    "Chi",
    "Dũng",
  ].includes(name)
    ? t(name) : name;
}

export function requirementName(item: Requirement) {
  const template = item.fromTemplate ?? !/^req-\d+$/.test(item.id);
  return template ? t(item.title) : item.title;
}

export function taskName(task: Task) {
  const template = task.fromTemplate ?? /^(task-w1-|demo-task-\d+|task-\d{1,3}$)/.test(task.id);
  return template ? generated(task.title) : task.title;
}

export function taskGuide(task: Task, field: "howToSteps" | "acceptanceCriteria" | "beginnerTip", text?: string) {
  return task.editedGuide?.[field] ? text ?? "" : generated(text);
}

// These patterns cover messages already generated and saved by the Vietnamese app.
export function generated(value?: string): string {
  if (!value || language === "vi") return value ?? "";
  if (Object.hasOwn(ja, value)) return ja[value];
  return value
    .replace(/^Quá hạn (\d+) ngày$/, "$1日超過")
    .replace(/^Còn (\d+) ngày$/, "あと$1日")
    .replace(/^(\d+) (người|tuần|ngày|tháng)$/, (_, n, unit) => n + t(unit))
    .replace(/^Khởi tạo khung dự án (.+) & cấu trúc thư mục$/, "$1の開発環境とフォルダ構成の準備")
    .replace(/^Thiết kế dữ liệu trên (.+)$/, "$1のデータ設計")
    .replace(/^Kết nối ứng dụng với (.+)$/, "アプリを$1に接続")
    .replace(/^Triển khai bản demo lên (.+)$/, "$1にデモ版をデプロイ")
    .replace(/^Tham khảo từ (.+)$/, (_, name) => "参考：" + t(name))
    .replace(/^Xác định phạm vi và đầu ra tối thiểu cho phần "(.+)"\.$/s,
      (_, title) => "「" + t(title) + "」の対象範囲と最低限必要な成果を決める。")
    .replace(/^Luồng "(.+)" chạy ổn định ở trường hợp chính, lưu được thay đổi và không phát sinh lỗi giao diện\.$/s,
      (_, title) => "「" + t(title) + "」が正常に動作し、変更が保存され、画面に不具合がない。")
    .replace(/^Với đầu việc "(.+)", (.+)$/s,
      (_, title, body) => "「" + generated(title) + "」について： " + t(body[0].toUpperCase() + body.slice(1)))
    .replace(/^Vượt giới hạn 1000 ký tự\. Hãy rút ngắn (\d+) ký tự trước khi đăng\.$/, "1000文字を超えています。あと$1文字減らしてください。")
    .replace(/^(.+) Đã giữ tên cũ\.$/, (_, error) => t(error) + t("Đã giữ tên cũ."))
    .replace(/^Đã thêm /, "追加しました：").replace(/Đã bỏ qua tên trùng: /, "重複のためスキップ：")
    .replace(/^(.+) “(.+)”( và bỏ đánh dấu vướng mắc)?$/s,
      (_, action, name, suffix) => t(action) + "「" + generated(name) + "」" + t(suffix?.trim()));
}

export function matchReason(reason: string) {
  if (language === "vi") return reason;
  return t(reason)
    .replace(/^Cùng nghiệp vụ (.+)$/, (_, topic) => "同じ業務分野：" + t(topic))
    .replace(/^(.+) liên quan đến (.+)$/, (_, label, topic) => t(label) + "の関連分野：" + t(topic))
    .replace(/^(.+) có từ khóa chung$/, (_, label) => t(label) + "に共通のキーワードあり")
    .replace(/^Cùng dùng /, "共通の技術：").replace(/^Nhóm đã biết /, "チームが使える技術：");
}

export function suitability(text: string) {
  if (language === "vi") return text;
  return text.split(". ").map(part => t(part)
    .replace(/^Khả thi$/, "実現可能です")
    .replace(/^Dùng trong "(.+)"$/, (_, name) => "「" + t(name) + "」で採用")
    .replace(/^(\d+) thành viên biết (.+)$/, "$1人が$2を使用可能")
    .replace(/^Giảm việc vận hành cho nhóm (\d+) người$/, "$1人のチームの運用負担を軽減")
    .replace(/^Nhóm (\d+) người có thể chia riêng phần API$/, "$1人ならAPI担当を分けられる")
    .replace(/^Triển khai nhanh trong (.+)$/, (_, duration) => generated(duration) + "で開発可能")
  ).join("。");
}

export function roadmapStep(step: string, index: number, project: Project) {
  const clean = (s: string) => s.replace(/^(Bước|ステップ)\s*\d+\s*-\s*/, "");
  if (language === "vi" || step.startsWith("Bước ")) return clean(t(step));
  if (index === 0) {
    const { frontend, hosting } = project.technologies;
    const size = generated(project.memberCount);
    return (size ? size + "の" : "") + "チームで" + (frontend ? frontend + "の" : "") + "開発環境を整え、" +
      (hosting || "デプロイ先") + "で動作を確認する。";
  }
  if (index === 1) {
    const weeks = Number(project.expectedDuration?.match(/^(\d+) tuần$/)?.[1]);
    const target = project.requirements.filter(r => r.priority === "must").map(requirementName).join("、");
    return (weeks > 1 ? "最初の" + Math.ceil(weeks / 2) + "週間で" : "プロジェクトの前半に") +
      (target || "主要な操作") + "を優先する。";
  }
  return t(step);
}
