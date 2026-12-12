import bcrypt from "bcryptjs";

export const hashPassword = async (
  password: string
): Promise<string> => {
  return bcrypt.hash(password, 12);
};

export const comparePassword = async (
  password: string,
  hash: string
): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const hashValue = async (
  value: string
): Promise<string> => {
  return bcrypt.hash(value, 10);
};

export const compareValue = async (
  value: string,
  hash: string
): Promise<boolean> => {
  return bcrypt.compare(value, hash);
};