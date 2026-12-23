import { useGetProfileQuery } from "../../api/profileApi";
import { AvatarUploader } from "./components/AvatarUploader";
import { ProfileForm } from "./components/ProfileForm";
import { ThemeToggle } from "./components/ThemeToggle";
import { ExportCard } from "./components/ExportCard";
import { DefaultAccountCard } from "./components/DefaultAccountCard";
import { PinCard } from "../pin/PinCard";
import { Card } from "../../components/ui/Card";
import { Spinner } from "../../components/ui/Spinner";
import { ErrorState } from "../../components/ui/ErrorState";
import styles from "./ProfilePage.module.css";

export function ProfilePage() {
  const { data: user, isError, refetch } = useGetProfileQuery();

  if (!user) {
    return isError ? <ErrorState onRetry={refetch} /> : <Spinner />;
  }

  return (
    <div>
      <h1>Профиль</h1>
      <div className={styles.grid}>
        <Card className={styles.card}>
          <h3>Аватар</h3>
          <AvatarUploader />
        </Card>
        <Card className={styles.card}>
          <h3>Данные профиля</h3>
          <ProfileForm user={user} />
        </Card>
        <Card className={styles.card}>
          <h3>Основной счёт</h3>
          <DefaultAccountCard />
        </Card>
        <Card className={styles.card}>
          <h3>Оформление</h3>
          <ThemeToggle />
        </Card>
        <Card className={styles.card}>
          <h3>Код на вход</h3>
          <PinCard />
        </Card>
        <Card className={styles.card}>
          <h3>Мои данные</h3>
          <ExportCard />
        </Card>
      </div>
    </div>
  );
}
