import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/common/Button/Button";
import Card from "../../components/common/Card/Card";
import Input from "../../components/common/Input/Input";
import Footer from "../../components/layout/Footer/Footer";
import Navbar from "../../components/layout/Navbar/Navbar";
import { PublicSiteProvider } from "../../context/PublicSiteContext";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../services/api";
import "./LoginPage.css";

function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const { showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);

    try {
      await login(email, password);
      const redirectTo = location.state?.from?.pathname || "/admin";
      navigate(redirectTo, { replace: true });
    } catch (error) {
      showError(getErrorMessage(error, "Credenciales incorrectas"));
    } finally {
      setPassword("");
      setSubmitting(false);
    }
  }

  return (
    <PublicSiteProvider>
      <div className="login-page">
        <Navbar variant="minimal" />
        <main className="login-page__main">
          <Card className="login-page__card">
            <div className="login-page__brand">
              <span className="login-page__mark" aria-hidden="true">
                N
              </span>
              <p className="login-page__brand-name">Industrias Naisad</p>
              <h1>Panel administrativo</h1>
            </div>

            <form className="login-page__form" onSubmit={handleSubmit}>
              <Input
                label="Correo electrónico"
                name="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />

              <div className="login-page__password">
                <Input
                  label="Contraseña"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="login-page__toggle"
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>

              <Button type="submit" variant="primary" loading={submitting}>
                Iniciar sesión
              </Button>
            </form>
          </Card>
        </main>
        <Footer />
      </div>
    </PublicSiteProvider>
  );
}

export default LoginPage;
