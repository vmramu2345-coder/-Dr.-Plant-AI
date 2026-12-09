const PRIMARY_SCAN_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_SCAN_MODEL = 'gemini-4-hydrogen';

export const generateWithModelFallback = async (ai, contents, logger = console) => {
  const generate = (model) => ai.models.generateContent({
    model,
    contents,
    config: { responseMimeType: 'application/json' }
  });

  try {
    return await generate(PRIMARY_SCAN_MODEL);
  } catch (error) {
    const status = Number(error?.status ?? error?.statusCode ?? error?.error?.code);
    if (status !== 429 && status !== 503 && error?.error?.status !== 'UNAVAILABLE') {
      throw error;
    }

    logger.warn(`Gemini model ${PRIMARY_SCAN_MODEL} is unavailable; retrying with ${FALLBACK_SCAN_MODEL}.`);
    return generate(FALLBACK_SCAN_MODEL);
  }
};
