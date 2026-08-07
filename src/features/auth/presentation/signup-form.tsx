'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button } from '@/src/shared/presentation/components/ui/button';
import { Input } from '@/src/shared/presentation/components/ui/input';
import { Label } from '@/src/shared/presentation/components/ui/label';
import { useSignup } from '../application/use-signup';
import { SignupRequestError } from '../infrastructure/auth-api';
import { authCopy } from './copy';

const USERNAME_PATTERN = /^[a-z0-9_-]{3,30}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldValues {
  email: string;
  username: string;
  password: string;
  displayName: string;
}

type FieldErrors = Partial<Record<keyof FieldValues, string>>;

function validate(values: FieldValues): FieldErrors {
  const errors: FieldErrors = {};
  const { errors: msg } = authCopy.signup;

  if (!values.email.trim()) errors.email = msg.emailRequired;
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = msg.emailInvalid;

  if (!values.username.trim()) errors.username = msg.usernameRequired;
  else if (!USERNAME_PATTERN.test(values.username.trim().toLowerCase()))
    errors.username = msg.usernameInvalid;

  if (!values.password) errors.password = msg.passwordRequired;
  else if (values.password.length < 8) errors.password = msg.passwordTooShort;

  if (!values.displayName.trim()) errors.displayName = msg.displayNameRequired;

  return errors;
}

export function SignupForm() {
  const router = useRouter();
  const signup = useSignup();
  const [values, setValues] = useState<FieldValues>({
    email: '',
    username: '',
    password: '',
    displayName: '',
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<string | null>(null);

  function updateField(field: keyof FieldValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBanner(null);

    const errors = validate(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      await signup.mutateAsync(values);
      router.push('/signup/check-email');
    } catch (error) {
      if (error instanceof SignupRequestError) {
        const { code, details } = error.apiError;
        const { errors: msg } = authCopy.signup;

        if (code === 'VALIDATION_ERROR' && details) {
          const backendErrors: FieldErrors = {};
          for (const detail of details) {
            if (detail.path in values) {
              backendErrors[detail.path as keyof FieldValues] = detail.message;
            }
          }
          setFieldErrors(backendErrors);
        } else if (code === 'EMAIL_ALREADY_IN_USE') {
          setBanner(msg.emailAlreadyInUse);
        } else if (code === 'USERNAME_ALREADY_TAKEN') {
          setBanner(msg.usernameAlreadyTaken);
        } else if (code === 'RATE_LIMITED') {
          setBanner(msg.rateLimited);
        } else {
          setBanner(msg.unknown);
        }
      } else {
        setBanner(authCopy.signup.errors.unknown);
      }
    }
  }

  const { fields, submit, submitting } = authCopy.signup;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-sm flex-col gap-4">
      {banner && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {banner}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">{fields.email.label}</Label>
        <Input
          id="email"
          type="email"
          placeholder={fields.email.placeholder}
          value={values.email}
          onChange={(e) => updateField('email', e.target.value)}
          aria-invalid={!!fieldErrors.email}
        />
        {fieldErrors.email && <p className="text-sm text-destructive">{fieldErrors.email}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="username">{fields.username.label}</Label>
        <Input
          id="username"
          placeholder={fields.username.placeholder}
          value={values.username}
          onChange={(e) => updateField('username', e.target.value)}
          aria-invalid={!!fieldErrors.username}
        />
        {fieldErrors.username && (
          <p className="text-sm text-destructive">{fieldErrors.username}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="displayName">{fields.displayName.label}</Label>
        <Input
          id="displayName"
          placeholder={fields.displayName.placeholder}
          value={values.displayName}
          onChange={(e) => updateField('displayName', e.target.value)}
          aria-invalid={!!fieldErrors.displayName}
        />
        {fieldErrors.displayName && (
          <p className="text-sm text-destructive">{fieldErrors.displayName}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">{fields.password.label}</Label>
        <Input
          id="password"
          type="password"
          placeholder={fields.password.placeholder}
          value={values.password}
          onChange={(e) => updateField('password', e.target.value)}
          aria-invalid={!!fieldErrors.password}
        />
        {fieldErrors.password && (
          <p className="text-sm text-destructive">{fieldErrors.password}</p>
        )}
      </div>

      <Button type="submit" disabled={signup.isPending}>
        {signup.isPending ? submitting : submit}
      </Button>
    </form>
  );
}
