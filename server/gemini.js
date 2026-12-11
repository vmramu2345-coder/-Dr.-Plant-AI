const DEFAULT_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash'
];

export const getGeminiModels = () => {
  const configured = (process.env.GEMINI_MODEL || '').trim();
  return [...new Set([configured, ...DEFAULT_MODELS].filter(Boolean))];
};

const isTemporaryProviderError = (error) => {
  const status = Number(error?.status ?? error?.statusCode ?? error?.error?.code);
  return status === 429
    || status === 503
    || error?.error?.status === 'UNAVAILABLE'
    || /high demand|overload|temporar(il)?y unavailable/i.test(error?.message || '');
};

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

export const generateWithModelFallback = async (ai, contents, logger = console) => {
  const models = getGeminiModels();
  let lastError;

  for (const model of models) {
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        return await ai.models.generateContent({
          model,
          contents,
          config: { responseMimeType: 'application/json' }
        });
      } catch (error) {
        lastError = error;
        if (!isTemporaryProviderError(error)) throw error;

        if (attempt < 3) {
          const delay = 1000 * (2 ** (attempt - 1));
          logger.warn(`Gemini model ${model} is temporarily unavailable (attempt ${attempt}/3); retrying in ${delay}ms.`);
          await sleep(delay);
        }
      }
    }

    logger.warn(`Gemini model ${model} is unavailable; trying the next model.`);
  }

  throw lastError;
};
