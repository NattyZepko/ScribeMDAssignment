import { z } from 'zod';

export const urgencySchema = z.enum(['low', 'medium', 'high']);

export const parsedCallSchema = z.object({
	intent: z.string().min(1),
	name: z.string().min(1).nullable(),
	dob: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.nullable(),
	phone: z.string().min(3).nullable(),
	summary: z.string().min(1),
	urgency: urgencySchema,
});

export type ParsedCall = z.infer<typeof parsedCallSchema>;
