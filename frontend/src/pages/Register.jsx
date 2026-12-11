import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { getStoredToken, registerUser } from "../api";

export default function Register() {
  const navigate = useNavigate();

  if (getStoredToken()) {
    return <Navigate to="/" replace />;
  }

  const handleRegister = async (email, password) => {
    await registerUser(email, password);
    navigate("/login?registered=1");
  };

  return (
    <div className="px-4">
      <AuthForm
        title="Hesap Oluştur"
        submitLabel="Kayıt Ol"
        isRegister
        onSubmit={handleRegister}
        footer={
          <>
            Zaten hesabın var mı?{" "}
            <Link to="/login" className="font-semibold text-blue-600 hover:underline">
              Giriş Yap
            </Link>
          </>
        }
      />
    </div>
  );
}
