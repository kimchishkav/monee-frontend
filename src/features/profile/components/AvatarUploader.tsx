import { useRef } from "react";
import { useAppSelector } from "../../../app/hooks";
import { useDeleteAvatarMutation, useUploadAvatarMutation } from "../../../api/profileApi";
import { Button } from "../../../components/ui/Button";
import { useToast } from "../../../components/ui/Toast";
import styles from "./AvatarUploader.module.css";

const MAX_FILE_BYTES = 2 * 1024 * 1024;

export function AvatarUploader() {
  const user = useAppSelector((state) => state.auth.user);
  const [uploadAvatar, { isLoading: isUploading }] = useUploadAvatarMutation();
  const [deleteAvatar, { isLoading: isDeleting }] = useDeleteAvatarMutation();
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Выберите файл изображения", "error");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      showToast("Изображение должно быть меньше 2MB", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await uploadAvatar(reader.result as string).unwrap();
        showToast("Аватар обновлён");
      } catch {
        showToast("Не удалось загрузить аватар", "error");
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleDelete() {
    try {
      await deleteAvatar().unwrap();
      showToast("Аватар удалён");
    } catch {
      showToast("Не удалось удалить аватар", "error");
    }
  }

  return (
    <div className={styles.row}>
      {user?.avatarBase64 ? (
        <img className={styles.avatar} src={user.avatarBase64} alt={user.name} />
      ) : (
        <div className={styles.placeholder}>{user?.name?.[0]?.toUpperCase() ?? "?"}</div>
      )}
      <div className={styles.actions}>
        <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleFileChange} />
        <Button variant="secondary" type="button" onClick={() => inputRef.current?.click()} disabled={isUploading}>
          {isUploading ? "Загрузка..." : "Загрузить фото"}
        </Button>
        {user?.avatarBase64 && (
          <Button variant="ghost" type="button" onClick={handleDelete} disabled={isDeleting}>
            Удалить
          </Button>
        )}
      </div>
    </div>
  );
}
