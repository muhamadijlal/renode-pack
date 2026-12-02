import { useDispatch } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router';
import { AuthCard, SubmitButton } from '../components/auth-card';
import { FormInput } from '../components/form-input';
import { useFormSubmit } from '../hooks/use-form-submit';
import { login } from '../store/slices/auth-slice';

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoading, errorMessage, fieldErrors, submit } = useFormSubmit(
    // unwrap() = when login fails, throw the error so the form can show it
    (credentials) => dispatch(login(credentials)).unwrap(),
  );

  // After login, go back to the page the user wanted to open
  const redirectPath = location.state?.from?.pathname || '/';

  return (
    <AuthCard title="Log in" errorMessage={errorMessage}>
      <form className="space-y-4" onSubmit={(event) => submit(event, () => navigate(redirectPath, { replace: true }))}>
        <FormInput label="Email" name="email" type="email" required error={fieldErrors.email} />
        <FormInput label="Password" name="password" type="password" required error={fieldErrors.password} />
        <SubmitButton isLoading={isLoading}>Log in</SubmitButton>
      </form>
      <p className="text-center text-sm text-gray-600">
        No account yet?{' '}
        <Link to="/register" className="text-blue-600 hover:underline">
          Register
        </Link>
      </p>
    </AuthCard>
  );
}
