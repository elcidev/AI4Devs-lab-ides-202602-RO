const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ALLOWED_CV_MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

export const MAX_CV_BYTES = 5 * 1024 * 1024;

export function normalizeOptionalField(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const s = String(value).trim();
  return s.length === 0 ? null : s;
}

export function validateCandidateFields(body: Record<string, unknown>): {
  ok: true;
  data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    address: string | null;
    education: string | null;
    experience: string | null;
  };
} | { ok: false; message: string } {
  const firstName = normalizeOptionalField(body.firstName);
  const lastName = normalizeOptionalField(body.lastName);
  const emailRaw = normalizeOptionalField(body.email);
  const phone = normalizeOptionalField(body.phone);
  const address = normalizeOptionalField(body.address);
  const education = normalizeOptionalField(body.education);
  const experience = normalizeOptionalField(body.experience);

  if (!firstName) return { ok: false, message: 'El nombre es obligatorio.' };
  if (!lastName) return { ok: false, message: 'El apellido es obligatorio.' };
  if (!emailRaw) return { ok: false, message: 'El correo electrónico es obligatorio.' };
  if (!EMAIL_RE.test(emailRaw)) return { ok: false, message: 'El correo electrónico no es válido.' };

  return {
    ok: true,
    data: {
      firstName,
      lastName,
      email: emailRaw,
      phone,
      address,
      education,
      experience,
    },
  };
}
