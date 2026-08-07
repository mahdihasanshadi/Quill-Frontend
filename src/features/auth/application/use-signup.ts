import { useMutation } from '@tanstack/react-query';
import { signupUser } from '../infrastructure/auth-api';

export function useSignup() {
  return useMutation({
    mutationFn: signupUser,
  });
}
