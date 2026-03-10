/**
 * Format CPF string to Brazilian CPF format (XXX.XXX.XXX-XX)
 * @param cpf - Raw CPF string (with or without formatting)
 * @returns Formatted CPF string
 */
export function formatCPF(cpf: string): string {
  // Remove all non-numeric characters
  const cleaned = cpf.replace(/\D/g, '');

  // Apply CPF mask
  if (cleaned.length <= 3) {
    return cleaned;
  } else if (cleaned.length <= 6) {
    return `${cleaned.slice(0, 3)}.${cleaned.slice(3)}`;
  } else if (cleaned.length <= 9) {
    return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6)}`;
  } else {
    return `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6, 9)}-${cleaned.slice(9, 11)}`;
  }
}

/**
 * Remove formatting from CPF string
 * @param cpf - Formatted CPF string
 * @returns Clean CPF string (only digits)
 */
export function cleanCPF(cpf: string): string {
  return cpf.replace(/\D/g, '');
}
