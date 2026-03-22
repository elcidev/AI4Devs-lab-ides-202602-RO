import React, { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiHeaders, getApiBase } from '../api';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ACCEPT_CV = '.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document';

type FieldErrors = Partial<Record<'firstName' | 'lastName' | 'email' | 'cv', string>>;

export function AddCandidatePage() {
  const formId = useId();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [educationOptions, setEducationOptions] = useState<string[]>([]);
  const [experienceOptions, setExperienceOptions] = useState<string[]>([]);
  const [experiencePick, setExperiencePick] = useState('');

  const educationListId = `${formId}-edu-list`;

  const loadAutocomplete = useCallback(async () => {
    try {
      const res = await fetch(`${getApiBase()}/api/candidates/autocomplete`, {
        headers: apiHeaders(),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { education?: string[]; experience?: string[] };
      setEducationOptions(data.education ?? []);
      setExperienceOptions(data.experience ?? []);
    } catch {
      /* opcional: falla silenciosa */
    }
  }, []);

  useEffect(() => {
    loadAutocomplete();
  }, [loadAutocomplete]);

  const validate = useCallback((): boolean => {
    const next: FieldErrors = {};
    if (!firstName.trim()) next.firstName = 'El nombre es obligatorio.';
    if (!lastName.trim()) next.lastName = 'El apellido es obligatorio.';
    if (!email.trim()) next.email = 'El correo electrónico es obligatorio.';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Introduzca un correo electrónico válido.';
    if (!cvFile) next.cv = 'Debe adjuntar un CV en PDF o DOCX.';
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }, [firstName, lastName, email, cvFile]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setCvFile(file);
    setFieldErrors((prev) => ({ ...prev, cv: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSuccessMessage(null);
    if (!validate()) return;

    setSubmitting(true);
    const fd = new FormData();
    fd.append('firstName', firstName.trim());
    fd.append('lastName', lastName.trim());
    fd.append('email', email.trim());
    if (phone.trim()) fd.append('phone', phone.trim());
    if (address.trim()) fd.append('address', address.trim());
    if (education.trim()) fd.append('education', education.trim());
    if (experience.trim()) fd.append('experience', experience.trim());
    if (cvFile) fd.append('cv', cvFile);

    try {
      const res = await fetch(`${getApiBase()}/api/candidates`, {
        method: 'POST',
        headers: apiHeaders(),
        body: fd,
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          typeof payload?.error?.message === 'string'
            ? payload.error.message
            : 'No se pudo guardar el candidato. Inténtelo de nuevo.';
        setSubmitError(msg);
        return;
      }
      const msg =
        typeof payload?.message === 'string'
          ? payload.message
          : 'Candidato añadido correctamente al sistema.';
      setSuccessMessage(msg);
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('');
      setAddress('');
      setEducation('');
      setExperience('');
      setExperiencePick('');
      setCvFile(null);
      const fileInput = document.getElementById(`${formId}-cv`) as HTMLInputElement | null;
      if (fileInput) fileInput.value = '';
      loadAutocomplete();
    } catch {
      setSubmitError(
        'No hay conexión con el servidor. Compruebe su red o que el servicio esté disponible.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const errorSummary = useMemo(() => {
    const entries = Object.entries(fieldErrors).filter(([, v]) => Boolean(v));
    if (entries.length === 0) return null;
    return (
      <div className="form-errors" role="alert" aria-live="polite">
        <p>Por favor corrija lo siguiente:</p>
        <ul>
          {entries.map(([k, v]) => (
            <li key={k}>
              <a href={`#${formId}-${k}`}>{v}</a>
            </li>
          ))}
        </ul>
      </div>
    );
  }, [fieldErrors, formId]);

  return (
    <main className="add-candidate">
      <nav className="breadcrumb" aria-label="Migas de pan">
        <Link to="/">Inicio</Link>
        <span aria-hidden="true"> / </span>
        <span>Añadir candidato</span>
      </nav>
      <h1>Añadir candidato</h1>
      <p className="add-candidate__intro">
        Complete los datos del candidato y adjunte el CV (PDF o DOCX, máximo 5 MB).
      </p>

      {successMessage && (
        <div className="banner banner--success" role="status">
          {successMessage}
        </div>
      )}
      {submitError && (
        <div className="banner banner--error" role="alert">
          {submitError}
        </div>
      )}
      {errorSummary}

      <form id={`${formId}-form`} onSubmit={handleSubmit} noValidate className="candidate-form">
        <div className="form-row">
          <div className="form-field">
            <label htmlFor={`${formId}-firstName`}>Nombre *</label>
            <input
              id={`${formId}-firstName`}
              name="firstName"
              type="text"
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                setFieldErrors((p) => ({ ...p, firstName: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.firstName)}
              aria-describedby={fieldErrors.firstName ? `${formId}-err-firstName` : undefined}
            />
            {fieldErrors.firstName && (
              <span id={`${formId}-err-firstName`} className="field-error">
                {fieldErrors.firstName}
              </span>
            )}
          </div>
          <div className="form-field">
            <label htmlFor={`${formId}-lastName`}>Apellido *</label>
            <input
              id={`${formId}-lastName`}
              name="lastName"
              type="text"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                setFieldErrors((p) => ({ ...p, lastName: undefined }));
              }}
              aria-invalid={Boolean(fieldErrors.lastName)}
              aria-describedby={fieldErrors.lastName ? `${formId}-err-lastName` : undefined}
            />
            {fieldErrors.lastName && (
              <span id={`${formId}-err-lastName`} className="field-error">
                {fieldErrors.lastName}
              </span>
            )}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor={`${formId}-email`}>Correo electrónico *</label>
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldErrors((p) => ({ ...p, email: undefined }));
            }}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? `${formId}-err-email` : undefined}
          />
          {fieldErrors.email && (
            <span id={`${formId}-err-email`} className="field-error">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor={`${formId}-phone`}>Teléfono</label>
          <input
            id={`${formId}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor={`${formId}-address`}>Dirección</label>
          <textarea
            id={`${formId}-address`}
            name="address"
            rows={2}
            autoComplete="street-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor={`${formId}-education`}>Educación</label>
          <input
            id={`${formId}-education`}
            name="education"
            type="text"
            list={educationListId}
            value={education}
            onChange={(e) => setEducation(e.target.value)}
          />
          <datalist id={educationListId}>
            {educationOptions.map((o) => (
              <option key={o} value={o} />
            ))}
          </datalist>
        </div>

        <div className="form-field">
          <label htmlFor={`${formId}-experience`}>Experiencia laboral</label>
          {experienceOptions.length > 0 && (
            <div className="suggestion-row">
              <label htmlFor={`${formId}-exp-pick`} className="field-hint suggestion-row__label">
                Añadir desde valores ya registrados en el sistema
              </label>
              <select
                id={`${formId}-exp-pick`}
                className="suggestion-row__select"
                value={experiencePick}
                onChange={(e) => {
                  const v = e.target.value;
                  setExperiencePick('');
                  if (!v) return;
                  setExperience((prev) => (prev.trim() ? `${prev.trim()}\n${v}` : v));
                }}
                aria-describedby={`${formId}-exp-suggestions`}
              >
                <option value="">— Elegir para insertar en el texto —</option>
                {experienceOptions.map((o) => (
                  <option key={o} value={o}>
                    {o.length > 120 ? `${o.slice(0, 120)}…` : o}
                  </option>
                ))}
              </select>
              <p className="field-hint" id={`${formId}-exp-suggestions`}>
                El texto elegido se añade al campo de abajo (puede editarlo después).
              </p>
            </div>
          )}
          <textarea
            id={`${formId}-experience`}
            name="experience"
            rows={4}
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            aria-describedby={
              experienceOptions.length > 0 ? `${formId}-exp-suggestions` : undefined
            }
          />
        </div>

        <div className="form-field">
          <label htmlFor={`${formId}-cv`}>CV (PDF o DOCX) *</label>
          <input
            id={`${formId}-cv`}
            name="cv"
            type="file"
            accept={ACCEPT_CV}
            onChange={onFileChange}
            aria-invalid={Boolean(fieldErrors.cv)}
            aria-describedby={fieldErrors.cv ? `${formId}-err-cv` : `${formId}-cv-hint`}
          />
          <p id={`${formId}-cv-hint`} className="field-hint">
            Solo se admiten archivos PDF o DOCX.
          </p>
          {cvFile && (
            <p className="file-picked">
              Archivo seleccionado: <strong>{cvFile.name}</strong>
            </p>
          )}
          {fieldErrors.cv && (
            <span id={`${formId}-err-cv`} className="field-error">
              {fieldErrors.cv}
            </span>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="button button--primary" disabled={submitting}>
            {submitting ? 'Guardando…' : 'Guardar candidato'}
          </button>
          <Link to="/" className="button button--ghost">
            Volver al panel
          </Link>
        </div>
      </form>
    </main>
  );
}
