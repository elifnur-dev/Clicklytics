import { Link, useNavigate } from "react-router-dom";
import { getStoredEmail, getStoredToken, logout, USE_MOCK } from "../api";

export default function Navbar() {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(getStoredToken());
  const email = getStoredEmail();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-xl font-bold tracking-tight text-blue-600">
            Clicklytics
          </Link>
          {USE_MOCK && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
              Mock Modu
            </span>
          )}
        </div>

        <nav className="flex items-center gap-4 text-sm font-medium text-slate-600">
          {isLoggedIn ? (
            <>
              <Link to="/" className="hover:text-slate-900">
                Panel
              </Link>
              {email && (
                <span className="hidden text-xs text-slate-500 sm:inline">
                  {email}
                </span>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 hover:bg-slate-100"
              >
                Çıkış Yap
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-slate-900">
                Giriş Yap
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700"
              >
                Kayıt Ol
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
