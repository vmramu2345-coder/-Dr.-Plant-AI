import assert from 'node:assert/strict';
import test from 'node:test';
import { generateWithModelFallback } from '../gemini.js';

test('uses the fallback model when the primary model is unavailable', async () => {
  process.env.GEMINI_MODEL = '';
  const requestedModels = [];
  const ai = {
    models: {
      async generateContent({ model }) {
        requestedModels.push(model);
        if (model === 'gemini-2.5-flash-lite') {
          throw Object.assign(new Error('Model is busy'), { status: 503 });
        }
        return { text: '{}' };
      }
    }
  };

  const result = await generateWithModelFallback(ai, ['image', 'prompt'], { warn() {} });

  assert.deepEqual(requestedModels, [
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash'
  ]);
  assert.equal(result.text, '{}');
});

test('does not fall back for non-availability errors', async () => {
  process.env.GEMINI_MODEL = '';
  const error = Object.assign(new Error('Invalid request'), { status: 400 });
  const requestedModels = [];
  const ai = {
    models: {
      async generateContent({ model }) {
        requestedModels.push(model);
        throw error;
      }
    }
  };

  await assert.rejects(
    () => generateWithModelFallback(ai, ['image', 'prompt'], { warn() {} }),
    (caughtError) => caughtError === error
  );
  assert.deepEqual(requestedModels, ['gemini-2.5-flash-lite']);
});
