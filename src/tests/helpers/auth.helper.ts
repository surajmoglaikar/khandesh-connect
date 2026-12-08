import jwt from "jsonwebtoken";

export const createTestTokenForHotelA = async (): Promise<string> => {
  const payload = {
    userId: "user-a-uuid",
    businessId: "hotel-a-uuid",
    email: "hotelA@test.com",
  };

  return jwt.sign(
    payload,
    process.env.JWT_ACCESS_SECRET as string,
    { expiresIn: "1h" }
  );
};