// A screen lock for this device only. The PIN is never sent to the server and
// only a salted hash is kept, but it does not encrypt anything.
export const MAX_ATTEMPTS = 5;

interface StoredPin {
  salt: string;
  hash: string;
  failed: number;
}

const key = (userId: number) => `monee_pin_${userId}`;
const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

function read(userId: number): StoredPin | null {
  try {
    return JSON.parse(localStorage.getItem(key(userId)) ?? "null") as StoredPin | null;
  } catch {
    return null;
  }
}

async function derive(pin: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const material = await crypto.subtle.importKey("raw", encoder.encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: encoder.encode(salt), iterations: 100_000, hash: "SHA-256" },
    material,
    256,
  );
  return toHex(new Uint8Array(bits));
}

export const hasPin = (userId: number) => read(userId) !== null;
export const removePin = (userId: number) => localStorage.removeItem(key(userId));

export async function setPin(userId: number, pin: string) {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  localStorage.setItem(key(userId), JSON.stringify({ salt, hash: await derive(pin, salt), failed: 0 }));
}

/** "blocked" means too many wrong attempts: the password is required again. */
export async function checkPin(userId: number, pin: string): Promise<"ok" | "wrong" | "blocked"> {
  const stored = read(userId);
  if (!stored) return "ok";
  if (stored.failed >= MAX_ATTEMPTS) return "blocked";
  const ok = (await derive(pin, stored.salt)) === stored.hash;
  const failed = ok ? 0 : stored.failed + 1;
  localStorage.setItem(key(userId), JSON.stringify({ ...stored, failed }));
  if (ok) return "ok";
  return failed >= MAX_ATTEMPTS ? "blocked" : "wrong";
}
