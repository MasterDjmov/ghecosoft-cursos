// '@jest/globals' en la caja (D133, R04): en un proyecto de Expo las pruebas corren con Jest. En la caja corre el vitest
// propio (resources/react-caja/vitest.js), con los nombres de Jest: describe, it, test, expect y jest.fn.
import { describe, it, test, expect, beforeEach, afterEach, vi } from 'vitest';

export { describe, it, test, expect, beforeEach, afterEach };
export const jest = { fn: vi.fn };
