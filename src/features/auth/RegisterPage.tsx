import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../../app/hooks";
import { credentialsReceived } from "./authSlice";
import { useRegisterMutation } from "../../api/authApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { AuthLayout } from "./AuthLayout";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import styles from "./AuthForm.module.css";

export function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [register, { isLoading, error }] = useRegisterMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const result = await register({ name, email, password }).unwrap();
      dispatch(credentialsReceived(result));
      navigate("/dashboard", { replace: true });
    } catch {
      // error is surfaced via the `error` field from the mutation hook
    }
  }

  return (
    <AuthLayout title="Регистрация" subtitle="Создайте аккаунт Monee">
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <div className={styles.error}>{getErrorMessage(error)}</div>}
        <Input
          id="name"
          type="text"
          label="Имя"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoComplete="name"
        />
        <Input
          id="email"
          type="email"
          label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
        <Input
          id="password"
          type="password"
          label="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          autoComplete="new-password"
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Создаём аккаунт..." : "Зарегистрироваться"}
        </Button>
        <div className={styles.footer}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </div>
      </form>
    </AuthLayout>
  );
}
