import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";

function run(pw: string, salt: Buffer): Promise<Buffer> {
  return new Promise((res, rej) => scrypt(pw, salt, 64, { N: 16384, r: 8, p: 1 }, (e, k) => (e ? rej(e) : res(k))));
}
export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("hex")}$${(await run(pw, salt)).toString("hex")}`;
}
export async function verifyPassword(pw: string, stored: string) {
  const [alg, s, h] = stored.split("$");
  if (alg !== "scrypt" || !s || !h) return false;
  const a = await run(pw, Buffer.from(s, "hex")), b = Buffer.from(h, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
