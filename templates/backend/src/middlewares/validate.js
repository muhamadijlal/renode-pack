/**
 * Input validation middleware (zod).
 *
 * Usage in routes:
 *   router.post('/register', validate({ body: registerSchema }), authController.register);
 *   router.get('/:id', validate({ params: idParamSchema }), userController.getUser);
 *
 * Valid   -> clean data is available in req.validated.body / .params / .query
 * Invalid -> automatic 422 response listing every invalid field
 */
import { ValidationError } from '../errors/app-error.js';

const REQUEST_PARTS = ['body', 'params', 'query'];

export function validate(schemas) {
  return (req, res, next) => {
    req.validated = {};
    const fieldErrors = [];

    for (const part of REQUEST_PARTS) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part] ?? {});
      if (result.success) {
        req.validated[part] = result.data;
        continue;
      }

      for (const issue of result.error.issues) {
        fieldErrors.push({ field: issue.path.join('.'), message: issue.message });
      }
    }

    if (fieldErrors.length > 0) {
      return next(new ValidationError(fieldErrors));
    }
    return next();
  };
}
