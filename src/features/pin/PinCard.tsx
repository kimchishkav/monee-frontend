import { useState } from "react";
import { Lock } from "lucide-react";
import { useAppSelector } from "../../app/hooks";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { useToast } from "../../components/ui/Toast";
import { PinPad } from "./PinPad";
import { checkPin, hasPin, removePin, setPin } from "./pinStorage";

type Step = { name: "new" } | { name: "repeat"; first: string } | { name: "remove" } | { name: "change" };

const TITLES = {
  new: "Придумайте код из 4 цифр",
  repeat: "Повторите код",
  remove: "Введите текущий код",
  change: "Введите текущий код",
};

export function PinCard() {
  const userId = useAppSelector((state) => state.auth.user?.id)!;
  const [enabled, setEnabled] = useState(() => hasPin(userId));
  const [step, setStep] = useState<Step | null>(null);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  function open(next: Step) {
    setError("");
    setStep(next);
  }

  async function handlePin(pin: string) {
    if (!step) return;
    if (step.name === "new") return open({ name: "repeat", first: pin });
    if (step.name === "repeat") {
      if (pin !== step.first) {
        setStep({ name: "new" });
        return setError("Коды не совпали, попробуйте ещё раз");
      }
      await setPin(userId, pin);
      setEnabled(true);
      showToast("Код на вход включён");
      return setStep(null);
    }
    const result = await checkPin(userId, pin);
    if (result !== "ok") {
      return setError(result === "blocked" ? "Слишком много попыток. Выйдите и войдите с паролем" : "Неверный код");
    }
    if (step.name === "change") return open({ name: "new" });
    removePin(userId);
    setEnabled(false);
    showToast("Код на вход выключен");
    setStep(null);
  }

  return (
    <>
      <p>{enabled ? "Включён на этом устройстве." : "Спрашивать 4 цифры при открытии приложения."}</p>
      {enabled ? (
        <>
          <Button variant="secondary" onClick={() => open({ name: "change" })}>
            Изменить код
          </Button>
          <Button variant="ghost" onClick={() => open({ name: "remove" })}>
            Выключить
          </Button>
        </>
      ) : (
        <Button onClick={() => open({ name: "new" })}>
          <Lock size={16} /> Включить
        </Button>
      )}
      {step && (
        <Modal open onClose={() => setStep(null)} title="Код на вход">
          <PinPad key={step.name} title={TITLES[step.name]} error={error} onComplete={handlePin} />
        </Modal>
      )}
    </>
  );
}
