import { z } from "zod";


export const userRegisterSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }),
  conformPassword: z.string().min(8, { message: "Conform Password must be at least 8 characters" }),
  name: z.string().max(100, { message: "Name must be at most 100 characters" }),
});

export const userLoginSchema = z.object({
email:z.email({ message: "Invalid email address" }),
password: z.string().min(8, { message: "Password must be at least 8 characters" }),

})