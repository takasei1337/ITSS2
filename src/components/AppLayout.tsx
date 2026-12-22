import { Modal } from "./UI";
import { useEffect, useRef, useState } from "react";
import { FolderKanban, Globe, HelpCircle, MoreHorizontal, RotateCcw, Sparkles, X } from "lucide-react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../store/AppContext";

export function AppLayout() {
  const { currentProject, resetData, setReturnTo } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    if (!location.hash) {
      window.scrollTo({ top: 0 });
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen || confirmReset) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("mousedown", closeOnOutsideClick);
    };
  }, [menuOpen, confirmReset]);

  const runReset = () => {
    resetData();
    setConfirmReset(false);
    setMenuOpen(false);
    navigate("/projects");
  };

  const openAnonymous = () => {
    setReturnTo(isPublicActive ? "/projects/public" : location.pathname.includes("/progress") ? location.pathname : "/projects");
    navigate("/support/anonymous");
  };

  const isPublicActive = location.pathname === "/projects/public" || location.pathname.startsWith("/projects/public/");
  const isMyProjectsActive =
    !isPublicActive &&
    (location.pathname === "/projects" || location.pathname.startsWith("/projects/"));
  const isSupportActive = location.pathname.startsWith("/support/anonymous");

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link className="brand" to="/projects" aria-label="Project Compass - Danh sách dự án">
          <span className="brand-mark"><FolderKanban size={20} /></span>
          <span className="brand-text"><strong>Project Compass</strong></span>
        </Link>
        {currentProject && location.pathname.startsWith("/projects/" + currentProject.id + "/") && (
          <div className="current-project"><span>Dự án hiện tại</span><strong>{currentProject.name}</strong></div>
        )}
        <nav className="header-actions" aria-label="Điều hướng chung">
          <Link
            className={`header-link ${isMyProjectsActive ? "active" : ""}`}
            to="/projects"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <FolderKanban size={15} /> Dự án của tôi
          </Link>
          <Link
            className={`header-link ${isPublicActive ? "active" : ""}`}
            to="/projects/public"
          >
            <Globe size={15} /> Dự án công khai
          </Link>
          <button
            className={`header-support-btn ${isSupportActive ? "active" : ""}`}
            type="button"
            onClick={openAnonymous}
          >
            <Sparkles size={15} /> Chia sẻ ẩn danh
          </button>
          <button
            className="header-link header-guide"
            type="button"
            aria-haspopup="dialog"
            onClick={() => setGuideOpen(true)}
          >
            <HelpCircle size={15} /> Hướng dẫn nhanh
          </button>
          <div className="menu-wrap" ref={menuRef}>
            <button className="icon-button" type="button" aria-label="Mở menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}><MoreHorizontal /></button>
            {menuOpen && (
              <div className="menu-popover">
                <Link to="/projects" onClick={() => setMenuOpen(false)}><FolderKanban size={16} /> Dự án của tôi</Link>
                <Link to="/projects/public" onClick={() => setMenuOpen(false)}><Globe size={16} /> Dự án công khai</Link>
                <button type="button" onClick={() => setConfirmReset(true)}><RotateCcw size={16} /> Đặt lại dữ liệu</button>
              </div>
            )}
          </div>
        </nav>
      </header>
      <Outlet />
      {guideOpen && (
        <Modal labelledBy="quick-guide-title" onDismiss={() => setGuideOpen(false)}>
            <button className="dialog-close" type="button" aria-label="Đóng" onClick={() => setGuideOpen(false)}><X /></button>
            <span className="dialog-icon"><HelpCircle /></span>
            <h2 id="quick-guide-title">Hướng dẫn nhanh</h2>
            <ol className="roadmap-list" style={{ textAlign: "left", marginTop: 12 }}>
              <li><strong>Khởi tạo dự án:</strong> Nhập đề tài, thời hạn và kiến thức sẵn có của nhóm.</li>
              <li><strong>Đối chiếu dự án công khai:</strong> Xem yêu cầu, công nghệ và lộ trình từ các dự án mẫu để chọn hướng phù hợp.</li>
              <li><strong>Theo dõi từng công việc:</strong> Mở chi tiết mỗi đầu việc để xem cách thực hiện, tiêu chí hoàn thành và cập nhật tiến độ.</li>
              <li><strong>Chia sẻ ẩn danh:</strong> Đăng cảm xúc để nhận phản hồi và chia sẻ ẩn danh với cộng đồng. Để chỉ trao đổi trong dự án, hãy tạo bài riêng ở mục Trao đổi nhóm.</li>
            </ol>
            <div className="dialog-actions">
              <button className="button primary" type="button" onClick={() => setGuideOpen(false)}>Đã hiểu</button>
            </div>
        </Modal>
      )}
      {confirmReset && (
        <Modal labelledBy="reset-title" onDismiss={() => setConfirmReset(false)}>
            <button className="dialog-close" type="button" aria-label="Đóng" onClick={() => setConfirmReset(false)}><X /></button>
            <span className="dialog-icon warning"><RotateCcw /></span>
            <h2 id="reset-title">Đặt lại dữ liệu?</h2>
            <p>Tất cả thay đổi hiện tại sẽ bị xóa và dữ liệu ban đầu sẽ được khôi phục.</p>
            <div className="dialog-actions"><button className="button secondary" type="button" onClick={() => setConfirmReset(false)}>Hủy</button><button className="button danger" type="button" onClick={runReset}>Đặt lại</button></div>
        </Modal>
      )}
    </div>
  );
}
