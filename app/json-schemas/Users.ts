import * as z from "zod";

export const Users = z.array(
  z.object({
    id: z.number().int().positive(),
    email: z
      .email({ message: "Invalid email format" })
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
        message: "Email must be in format text@mail.com",
      }),
    password: z
      .string()
      .min(4, {
        message: "Password must be longer than or equal to 4 characters",
      }),
    name: z.string().min(1, { message: "Name is required" }),
    role: z.enum(["customer", "admin"]),
    avatar: z
      .url({ message: "Avatar must be a valid URL" })
      .refine((url) => url.toLowerCase().endsWith(".jpg"), {
        message: "Avatar URL must end with .jpg",
      }),
    creationAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  }),
);
