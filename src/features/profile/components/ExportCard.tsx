import { useState } from "react";
import { Download } from "lucide-react";
import { useAppDispatch } from "../../../app/hooks";
import { Button } from "../../../components/ui/Button";
import { useToast } from "../../../components/ui/Toast";
import { exportToExcel } from "../exportData";

export function ExportCard() {
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  async function handleExport() {
    setBusy(true);
    try {
      await exportToExcel(dispatch);
    } catch {
      showToast("Не удалось создать файл, попробуйте ещё раз", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p>Операции, счета, долги, платежи, покупки и лимиты одним файлом Excel.</p>
      <Button variant="secondary" onClick={handleExport} disabled={busy}>
        <Download size={16} /> {busy ? "Готовим файл..." : "Скачать Excel"}
      </Button>
    </>
  );
}
