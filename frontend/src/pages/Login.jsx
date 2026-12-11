import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { getStoredToken, loginUser, USE_MOCK } from "../api";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const registered = searchParams.get("registered") === "1";

  if (getStoredToken()) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async (email, password) => {
    await loginUser(email, password);
    navigate("/");
  };

  return (
    <div className="px-4">
      <AuthForm
        title="Giriş Yap"
        submitLabel="Giriş Yap"
        onSubmit={handleLogin}
        notice={
          registered
            ? "Kayıt başarılı! Şimdi e-posta ve şifrenle giriş yapabilirsin."
            : USE_MOCK
              ? "Mock modu açık: herhangi bir e-posta ve şifreyle giriş yapabilirsin."
              : ""
        }
        footer={
          <>
            Hesabın yok mu?{" "}
            <Link to="/register" className="font-semibold text-blue-600 hover:underline">
              Kayıt Ol
            </Link>
          </>
        }
      />
    </div>
  );
}
