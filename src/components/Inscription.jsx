import { useState } from 'react';
import { FORM, VALIDATION, EVENT } from '../data/content.js';
import { submitRegistration } from '../lib/registration.js';
import { Check } from './icons.jsx';
import Reveal from './Reveal.jsx';

const initial = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  quartier: '',
  ageRange: '',
  amiMystere: '',
  amiColor: '',
  amiDrink: '',
  amiMusic: '',
  amiHobbies: '',
  amiGiftIdea: '',
  babyfoot: false,
  playstation: false,
  consent: false,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\-.\s\d]{8,18}$/;

function validate(v) {
  const e = {};
  if (v.firstName.trim().length < 2) e.firstName = v.firstName.trim() ? VALIDATION.firstName : VALIDATION.required;
  if (v.lastName.trim().length < 2) e.lastName = v.lastName.trim() ? VALIDATION.lastName : VALIDATION.required;
  if (!v.phone.trim()) e.phone = VALIDATION.required;
  else if (!PHONE_RE.test(v.phone.trim())) e.phone = VALIDATION.phone;
  if (!v.email.trim()) e.email = VALIDATION.required;
  else if (!EMAIL_RE.test(v.email.trim())) e.email = VALIDATION.email;
  if (!v.ageRange) e.ageRange = VALIDATION.required;
  if (!v.amiMystere) e.amiMystere = VALIDATION.required;
  if (v.amiMystere === 'Oui') {
    if (!v.amiColor.trim() || !v.amiDrink.trim() || !v.amiMusic.trim()) e.amiDetails = VALIDATION.amiDetails;
  }
  if (!v.consent) e.consent = VALIDATION.consent;
  return e;
}

function Field({ label, error, hint, children, htmlFor }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-bold text-burgundy/85">
        {label}
      </label>
      {children}
      {error && (
        <p className="field-error" role="alert" id={`${htmlFor}-error`}>
          {error}
        </p>
      )}
      {!error && hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

export default function Inscription() {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [sendError, setSendError] = useState('');

  const set = (k) => (ev) => {
    const val = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value;
    setValues((v) => ({ ...v, [k]: val }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function onSubmit(ev) {
    ev.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const first = document.querySelector('[aria-invalid="true"], .field-error');
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setStatus('sending');
    setSendError('');
    try {
      await submitRegistration({ ...values });
      setStatus('done');
    } catch {
      setStatus('idle');
      setSendError('Une erreur est survenue. Réessayez dans un instant.');
    }
  }

  if (status === 'done') {
    return (
      <section id="inscription" className="mx-auto max-w-2xl scroll-mt-24 px-5 py-24 sm:px-8">
        <Reveal>
          <div className="card ticket-notch mx-auto max-w-xl p-8 text-center sm:p-12">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-crimson/15 text-crimson">
              <Check size={40} weight="bold" />
            </div>
            <h2 className="mt-6 text-3xl font-extrabold text-burgundy">{FORM.successTitle}</h2>
            <p className="mt-3 leading-relaxed text-burgundy/65">{FORM.successText}</p>
            <p className="mt-2 text-sm text-burgundy/45">{FORM.successHint}</p>
            <div className="dashed-sep my-6" />
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy/40">
              {EVENT.name} · {EVENT.dateLabel}
            </p>
          </div>
        </Reveal>
      </section>
    );
  }

  const input = (k, props = {}) => ({
    id: k,
    className: 'field',
    value: values[k] ?? '',
    onChange: set(k),
    'aria-invalid': !!errors[k] || undefined,
    'aria-describedby': errors[k] ? `${k}-error` : undefined,
    ...props,
  });

  return (
    <section id="inscription" className="relative scroll-mt-24 px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Reveal className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-crimson">Places limitées</p>
          <h2 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">{FORM.title}</h2>
          <p className="mx-auto mt-4 max-w-md text-burgundy/60">{FORM.subtitle}</p>
        </Reveal>

        <Reveal delay={100}>
          <form
            onSubmit={onSubmit}
            noValidate
            className="card ticket-notch relative mt-12 p-6 sm:p-10"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={FORM.fields.firstName.label} error={errors.firstName} htmlFor="firstName">
                <input {...input('firstName')} placeholder={FORM.fields.firstName.placeholder} autoComplete="given-name" />
              </Field>
              <Field label={FORM.fields.lastName.label} error={errors.lastName} htmlFor="lastName">
                <input {...input('lastName')} placeholder={FORM.fields.lastName.placeholder} autoComplete="family-name" />
              </Field>
              <Field
                label={FORM.fields.phone.label}
                error={errors.phone}
                hint={errors.phone ? undefined : FORM.fields.phone.hint}
                htmlFor="phone"
              >
                <input {...input('phone')} placeholder={FORM.fields.phone.placeholder} type="tel" autoComplete="tel" inputMode="tel" />
              </Field>
              <Field label={FORM.fields.email.label} error={errors.email} htmlFor="email">
                <input {...input('email')} placeholder={FORM.fields.email.placeholder} type="email" autoComplete="email" />
              </Field>
              <Field label={FORM.fields.quartier.label} htmlFor="quartier">
                <input {...input('quartier')} placeholder={FORM.fields.quartier.placeholder} autoComplete="address-level2" />
              </Field>
              <Field label={FORM.fields.ageRange.label} error={errors.ageRange} htmlFor="ageRange">
                <select {...input('ageRange')} className="field">
                  <option value="" disabled>
                    Sélectionnez…
                  </option>
                  {FORM.fields.ageRange.options.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Ami mystère */}
            <fieldset className="mt-8">
              <legend className="text-sm font-bold text-burgundy/85">{FORM.fields.amiMystere.label}</legend>
              <div className="mt-2 flex gap-3">
                {FORM.fields.amiMystere.options.map((opt) => (
                  <label
                    key={opt}
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border px-4 py-3.5 text-sm font-bold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-red has-[:focus-visible]:outline-offset-2 ${
                      values.amiMystere === opt
                        ? 'border-crimson bg-crimson/15 text-burgundy'
                        : 'border-burgundy/10 bg-burgundy/[0.04] text-burgundy/60 hover:border-ink/20'
                    }`}
                  >
                    <input
                      type="radio"
                      name="amiMystere"
                      value={opt}
                      checked={values.amiMystere === opt}
                      onChange={set('amiMystere')}
                      className="sr-only"
                    />
                    {opt}
                  </label>
                ))}
              </div>
              {errors.amiMystere && <p className="field-error" role="alert">{errors.amiMystere}</p>}
            </fieldset>

            {values.amiMystere === 'Oui' && (
              <fieldset className="mt-6 rounded-2xl border border-crimson/25 bg-crimson/[0.06] p-5">
                <legend className="px-2 text-sm font-bold text-burgundy/85">
                  {FORM.fields.amiDetails.title}
                </legend>
                <p className="mb-4 text-xs text-burgundy/45">
                  Ces indices seront publiés anonymement avant la révélation.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {['amiColor', 'amiDrink', 'amiMusic', 'amiHobbies', 'amiGiftIdea'].map((k) => {
                    const f = FORM.fields.amiDetails[
                      { amiColor: 'color', amiDrink: 'drink', amiMusic: 'music', amiHobbies: 'hobbies', amiGiftIdea: 'giftIdea' }[k]
                    ];
                    return (
                      <div key={k} className={k === 'amiGiftIdea' ? 'sm:col-span-2' : ''}>
                        <label htmlFor={k} className="mb-1.5 block text-sm font-semibold text-burgundy/75">
                          {f.label}
                        </label>
                        <input id={k} className="field" placeholder={f.placeholder} value={values[k]} onChange={set(k)} />
                      </div>
                    );
                  })}
                </div>
                {errors.amiDetails && <p className="field-error" role="alert">{errors.amiDetails}</p>}
              </fieldset>
            )}

            {/* Tournois */}
            <fieldset className="mt-8">
              <legend className="text-sm font-bold text-burgundy/85">{FORM.fields.tournaments.title}</legend>
              <div className="mt-3 space-y-3">
                {[
                  ['babyfoot', FORM.fields.tournaments.babyfoot],
                  ['playstation', FORM.fields.tournaments.playstation],
                ].map(([k, label]) => (
                  <label key={k} className="flex cursor-pointer items-center gap-3 text-sm font-medium text-burgundy/75">
                    <input
                      type="checkbox"
                      checked={values[k]}
                      onChange={set(k)}
                      className="h-5 w-5 accent-[#C8102E]"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Consentement */}
            <div className="mt-8">
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-burgundy/70">
                <input
                  type="checkbox"
                  checked={values.consent}
                  onChange={set('consent')}
                  aria-invalid={!!errors.consent || undefined}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#C8102E]"
                />
                <span>
                  {FORM.fields.consent}
                  <span className="text-crimson"> *</span>
                </span>
              </label>
              {errors.consent && <p className="field-error" role="alert">{errors.consent}</p>}
            </div>

            {sendError && (
              <p className="mt-5 rounded-xl border border-crimson/40 bg-crimson/10 px-4 py-3 text-sm text-burgundy" role="alert">
                {sendError}
              </p>
            )}

            <button
              type="submit"
              disabled={status === 'sending'}
              className="btn-primary mt-8 flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-bold disabled:cursor-wait disabled:opacity-70"
            >
              {status === 'sending' ? FORM.submitting : FORM.submit}
            </button>
            <p className="mt-4 text-center text-xs text-burgundy/40">
              {EVENT.dateLabel} · {EVENT.timeLabel} · {EVENT.venue} — {EVENT.entry}
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
