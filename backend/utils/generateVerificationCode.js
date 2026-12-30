import crypto from "crypto";

export const generateVerificationCode = () => {
  const characters =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

  let code = "";

  for (let i = 0; i < 8; i++) {
    const index = crypto.randomInt(0, characters.length);
    code += characters[index];
  }

  return code;
};

export const hashVerificationCode = (code) => {
  if (!process.env.OTP_SECRET) {
    throw new Error("OTP_SECRET is missing");
  }

  return crypto
    .createHmac("sha256", process.env.OTP_SECRET)
    .update(code)
    .digest("hex");
};

export const compareVerificationCode = (code, storedHash) => {
  const inputHash = Buffer.from(hashVerificationCode(code), "hex");
  const savedHash = Buffer.from(storedHash, "hex");

  if (inputHash.length !== savedHash.length) {
    return false;
  }

  return crypto.timingSafeEqual(inputHash, savedHash);
};