/**
 * Hook untuk submit form: urus loading, pesan error, dan error per field.
 * Dipakai di halaman login & register supaya tidak menulis logika yang sama (DRY).
 *
 *   const { isLoading, errorMessage, fieldErrors, submit } = useFormSubmit(submitAction);
 *   <form onSubmit={(event) => submit(event, onSuccess)}>
 */
import { useState } from 'react';
import { parseApiError } from '../lib/http-client';

export function useFormSubmit(submitAction) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  async function submit(event, onSuccess) {
    event.preventDefault();
    const formValues = Object.fromEntries(new FormData(event.currentTarget));

    setIsLoading(true);
    setErrorMessage('');
    setFieldErrors({});

    try {
      const result = await submitAction(formValues);
      onSuccess?.(result);
    } catch (error) {
      const { message, fieldErrors: errorsPerField } = parseApiError(error);
      setErrorMessage(message);
      setFieldErrors(errorsPerField);
    } finally {
      setIsLoading(false);
    }
  }

  return { isLoading, errorMessage, fieldErrors, submit };
}
