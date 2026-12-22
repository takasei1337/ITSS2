import { t } from "../i18n";
export const POSTS_PER_PAGE = 5;

export function PostPagination({ page, pageCount, onChange }: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav className="post-pages" aria-label={t("Phân trang bài viết")}>
      <button type="button" className="button secondary small-btn" disabled={page === 1}
        onClick={() => onChange(page - 1)}>{t("Trước")}</button>
      <span aria-live="polite">{t("Trang")} {page}/{pageCount}</span>
      <button type="button" className="button secondary small-btn" disabled={page === pageCount}
        onClick={() => onChange(page + 1)}>{t("Sau")}</button>
    </nav>
  );
}
