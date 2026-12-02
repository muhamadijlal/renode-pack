import { Link, useNavigate } from 'react-router';
import { AuthCard, SubmitButton } from '../components/auth-card';
import { FormInput } from '../components/form-input';
import { useFormSubmit } from '../hooks/use-form-submit';
import * as authService from '../services/auth.service';

export function RegisterPage() {
  const navigate = useNavigate();
  const { isLoading, errorMessage, fieldErrors, submit } = useFormSubmit(authService.register);

  function handleRegisterSuccess() {
    navigate('/login', { replace: true });
  }

  return (
    <AuthCard title="Create an account" errorMessage={errorMessage}>
      <form className="space-y-4" onSubmit={(event) => submit(event, handleRegisterSuccess)}>
        <FormInput label="Name" name="name" required error={fieldErrors.name} />
        <FormInput label="Email" name="email" type="email" required error={fieldErrors.email} />
        <FormInput label="Password" name="password" type="password" required error={fieldErrors.password} />
        <SubmitButton isLoading={isLoading}>Register</SubmitButton>
      </form>
      <p className="text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="text-blue-600 hover:underline">
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
