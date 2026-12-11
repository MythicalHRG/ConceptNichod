import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";

const SCRYPT_PARAMS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const HASH_BYTES = 64;
const KEY_HEX_LENGTH = HASH_BYTES * 2;

function deriveKey(password: string, salt: string, params?: typeof SCRYPT_PARAMS): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const callback = (error: Error | null, key: Buffer) => error ? reject(error) : resolve(key);
    if (params) scrypt(password, salt, HASH_BYTES, params, callback);
    else scrypt(password, salt, HASH_BYTES, callback);
  });
}

export async function hashPassword(password: string): Promise<string> {
  if (typeof password !== "string" || password.length === 0) {
    throw new Error("Password must be a non-empty string");
  }
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt, SCRYPT_PARAMS);
  return `scrypt$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$${salt}$${key.toString("hex")}`;
}

export async function comparePassword(password: string, storedHash: string): Promise<boolean> {
  if (typeof password !== "string" || typeof storedHash !== "string") return false;

  let salt: string;
  let keyHex: string;
  let derived: Buffer;
  if (storedHash.startsWith("scrypt$")) {
    const parts = storedHash.split("$");
    if (parts.length !== 6) return false;
    const [, nText, rText, pText, parsedSalt, parsedKey] = parts;
    const N = Number(nText), r = Number(rText), p = Number(pText);
    if (N !== 32768 || r !== 8 || p !== 1) return false;
    if (!/^[0-9a-f]{32}$/i.test(parsedSalt) || !/^[0-9a-f]{128}$/i.test(parsedKey)) return false;
    salt = parsedSalt;
    keyHex = parsedKey;
    derived = await deriveKey(password, salt, SCRYPT_PARAMS);
  } else {
    // Legacy v1 format: salt:hexKey, derived with Node's historical scrypt defaults.
    const parts = storedHash.split(":");
    if (parts.length !== 2) return false;
    [salt, keyHex] = parts;
    if (!salt || keyHex.length !== KEY_HEX_LENGTH || !/^[0-9a-f]+$/i.test(keyHex)) return false;
    derived = await deriveKey(password, salt);
  }

  const expected = Buffer.from(keyHex, "hex");
  return expected.length === derived.length && timingSafeEqual(expected, derived);
}
