'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button } from '@/src/shared/presentation/components/ui/button';
import { Input } from '@/src/shared/presentation/components/ui/input';
import { Label } from '@/src/shared/presentation/components/ui/label';
import { useSession } from '../application/session-context';
import { authCopy } from './copy';

interface FieldValues {
  email: string;
  password: string;
}

type FieldErrors = Partial<Record<keyof FieldValues, string>>;

function validate(values: FieldValues): FieldErrors {
  const errors: FieldErrors = {};
  const { errors: msg } = authCopy.login;

  if (!values.email.trim()) errors.email = msg.emailRequired;
  if (!values.password) errors.password = msg.passwordRequired;

  return errors;
}

export function LoginForm({ returnTo }: { returnTo: string | null }) {
  const router = useRouter();
  const { login } = useSession();
  const [values, setValues] = useState<FieldValues>({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof FieldValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBanner(null);

    const errors = validate(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    const result = await login(values.email, values.password);
    setIsSubmitting(false);

    if (result.ok) {
      router.push(returnTo && returnTo.startsWith('/') ? returnTo : '/');
      return;
    }

    const { errors: msg } = authCopy.login;
    if (result.error.code === 'INVALID_CREDENTIALS') {
      setBanner(msg.invalidCredentials);
    } else if (result.error.code === 'RATE_LIMITED') {
      setBanner(msg.rateLimited);
    } else {
      setBanner(msg.unknown);
    }
  }

  const { fields, submit, submitting, signupCta } = authCopy.login;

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

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? submitting : submit}
      </Button>

      <Link href="/signup" className="text-center text-sm text-primary underline-offset-4 hover:underline">
        {signupCta}
      </Link>
    </form>
  );
}
