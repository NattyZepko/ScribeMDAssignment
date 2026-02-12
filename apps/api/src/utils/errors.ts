import type { NextFunction, Request, Response } from 'express';

export class AppError extends Error {
	public readonly statusCode: number;
	public readonly code: string;
	public readonly details?: unknown;

	constructor(
		message: string,
		statusCode = 500,
		code = 'internal_error',
		details?: unknown,
	) {
		super(message);
		this.statusCode = statusCode;
		this.code = code;
		this.details = details;
	}
}

export function errorHandler(
	err: unknown,
	_req: Request,
	res: Response,
	_next: NextFunction,
) {
	if (err instanceof AppError) {
		res.status(err.statusCode).json({
			message: err.message,
			code: err.code,
			details: err.details,
		});
		return;
	}

	const message = err instanceof Error ? err.message : 'Unknown error';

	res.status(500).json({
		message,
		code: 'internal_error',
	});
}
