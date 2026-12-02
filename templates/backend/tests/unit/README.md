# `tests/unit/`

**Purpose:** unit tests check **one function** at a time, with several **scenarios** (input → expected result). Dependencies such as repositories are replaced with fakes (*mocks*), so no database is needed and tests run in about a second.

```bash
npm test
```

## Structure

The folders mirror `src/`:

```
src/services/auth.service.js     →  tests/unit/services/auth.service.test.js
src/middlewares/authorize.js     →  tests/unit/middlewares/authorize.test.js
src/utils/token.js               →  tests/unit/utils/token.test.js
```

## Examples in this folder

| File | Shows how to |
|---|---|
| `services/auth.service.test.js` | Mock repositories and a service, test errors and success, `toHaveBeenCalledWith` |
| `services/permission.service.test.js` | The smallest possible service test |
| `middlewares/authorize.test.js` | Test a middleware by calling it with a fake `req` and a `next` spy |
| `utils/token.test.js` | Freeze time with `vi.useFakeTimers()` |
| `utils/response.test.js` | Build a fake Express `res` object |

## Tutorial: test a service

Example: `tests/unit/services/product.service.test.js` for the `getProduct` function.

```js
import { describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '../../../src/errors/app-error.js';
import * as productRepository from '../../../src/repositories/product.repository.js';
import { getProduct } from '../../../src/services/product.service.js';

// Replace the repository with a fake: no database needed
vi.mock('../../../src/repositories/product.repository.js');

describe('getProduct', () => {
  it('throws NotFoundError when the product does not exist', async () => {
    // Arrange: decide what the fake repository returns
    vi.mocked(productRepository.findProductById).mockResolvedValue(undefined);

    // Act & Assert
    await expect(getProduct(99)).rejects.toThrow(NotFoundError);
  });

  it('returns the product when it exists', async () => {
    // Arrange
    vi.mocked(productRepository.findProductById).mockResolvedValue({ id: 1, name: 'Coffee' });

    // Act
    const result = await getProduct(1);

    // Assert
    expect(result).toEqual({ id: 1, name: 'Coffee' });
    expect(productRepository.findProductById).toHaveBeenCalledWith(1);
  });
});
```

## Rules

- One `describe` per function, one `it` per scenario.
- Test titles describe the behaviour: `'throws NotFoundError when the product does not exist'`.
- Cover the success path **and** every `throw` in the function.
- Structure each test as **Arrange → Act → Assert**.
- Mocks are reset before every test (`mockReset: true` in `vitest.config.js`), so tests never affect each other.
- The test environment variables are set in `vitest.config.js`; no `.env` is needed.

## Vitest cheat sheet

| Goal | Code |
|---|---|
| Fake an async result | `vi.mocked(repo.fn).mockResolvedValue(data)` |
| Fake a sync result | `vi.mocked(fn).mockReturnValue(data)` |
| Fake a failure | `vi.mocked(repo.fn).mockRejectedValue(new Error('DB down'))` |
| Was it called with...? | `expect(repo.fn).toHaveBeenCalledWith(arg)` |
| Was it NOT called? | `expect(repo.fn).not.toHaveBeenCalled()` |
| Exact value | `expect(result).toEqual({ ... })` |
| Partial object | `expect(result).toMatchObject({ ... })` |
| Any value of a type | `expect.any(String)` |
| Async function throws | `await expect(fn()).rejects.toThrow(NotFoundError)` |
| Sync function throws | `expect(() => fn()).toThrow('message')` |
| Freeze time | `vi.useFakeTimers(); vi.setSystemTime(new Date('2026-01-01'))` |

## Common errors

| Error | Fix |
|---|---|
| `vi.mocked(...).mockResolvedValue is not a function` | The module is not mocked: add `vi.mock('<same path as the import>')` |
| Test calls the real database | The repository path in `vi.mock(...)` differs from the import path |
| `ReferenceError: x is not defined` | The function is not imported in the test file |
