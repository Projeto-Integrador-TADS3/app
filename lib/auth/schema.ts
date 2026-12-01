import { z } from 'zod';

// Schema for sign-in form (engineers sign in with e-mail and password)
export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'E-mail é obrigatório')
    .max(180, 'E-mail muito longo')
    .email('E-mail inválido')
    .transform((email) => email.toLowerCase()),
  password: z
    .string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres')
    .max(128, 'A senha deve ter no máximo 128 caracteres'),
});

export type SignInValues = z.infer<typeof signInSchema>;
