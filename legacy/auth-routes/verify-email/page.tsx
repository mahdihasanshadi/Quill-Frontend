import { VerifyEmailScreen } from '@/src/features/auth/presentation/verify-email-screen';

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  return <VerifyEmailScreen token={searchParams.token ?? null} />;
}
