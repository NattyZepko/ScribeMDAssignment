import { Router } from 'express';
import { z } from 'zod';

import { parseCallFromTranscript } from '../services/llm/llmClient';
import { AppError } from '../utils/errors';
import {
	applyUrgencySafetyOverride,
	containsEmergencyKeywords,
} from '../utils/normalize';

const router = Router();

const bodySchema = z.object({
	transcript: z.string(),
});

const MAX_TRANSCRIPT_CHARS = 8000;

router.post('/parse', async (req, res, next) => {
	try {
		const parsedBody = bodySchema.safeParse(req.body);
		if (!parsedBody.success) {
			throw new AppError(
				'Invalid request body',
				400,
				'bad_request',
				parsedBody.error.flatten(),
			);
		}

		const transcript = parsedBody.data.transcript.trim();

		if (!transcript) {
			throw new AppError('Transcript is required', 400, 'empty_transcript');
		}

		if (transcript.length > MAX_TRANSCRIPT_CHARS) {
			throw new AppError('Transcript is too long', 400, 'transcript_too_long', {
				maxChars: MAX_TRANSCRIPT_CHARS,
			});
		}

		const result = await parseCallFromTranscript(transcript);

		const finalResult = containsEmergencyKeywords(transcript)
			? applyUrgencySafetyOverride(result)
			: result;

		res.json(finalResult);
	} catch (err) {
		next(err);
	}
});

export const parseRouter = router;
