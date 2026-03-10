import { z } from 'zod';

// CPF validation regex - validates Brazilian CPF format
const CPF_REGEX = /^(\d{3}\.?\d{3}\.?\d{3}-?\d{2})$|^(\d{11})$/;

// Helper function to validate CPF digits
export const validateCPF = (cpf: string): boolean => {
  // Remove non-numeric characters
  const cleanCPF = cpf.replace(/\D/g, '');

  // Check if it has 11 digits
  if (cleanCPF.length !== 11) return false;

  // Check if all digits are the same
  if (/^(\d)\1{10}$/.test(cleanCPF)) return false;

  // Calculate first verification digit
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
  }
  const remainder = sum % 11;
  const digit1 = remainder < 2 ? 0 : 11 - remainder;

  // Check first verification digit
  if (digit1 !== parseInt(cleanCPF.charAt(9))) return false;

  // Calculate second verification digit
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
  }
  const remainder2 = sum % 11;
  const digit2 = remainder2 < 2 ? 0 : 11 - remainder2;

  // Check second verification digit
  if (digit2 !== parseInt(cleanCPF.charAt(10))) return false;

  return true;
};

// Schema for sign-in form
export const signInSchema = z.object({
  cpf: z
    .string()
    .min(1, 'CPF é obrigatório')
    .regex(CPF_REGEX, 'Formato de CPF inválido')
    .refine((cpf) => validateCPF(cpf), {
      message: 'CPF inválido',
    })
    .transform((cpf) => cpf.replace(/\D/g, '')), // Remove formatting for storage
  password: z
    .string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres')
    .max(128, 'A senha deve ter no máximo 128 caracteres'),
});

export type SignInValues = z.infer<typeof signInSchema>;
