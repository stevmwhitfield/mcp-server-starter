import type { Env, ErrorHandler } from 'hono';
import type { ErrorBody } from '#/schemas/error.js';
import { HTTPException } from 'hono/http-exception';
import { getReasonPhrase, ReasonPhrases, StatusCodes } from 'http-status-codes';
import { env } from '#/config/env.js';

export const errorHandler: ErrorHandler<Env> = (err, c) => {
    const requestId = c.get('requestId');

    let errorBody: ErrorBody;
    if (err instanceof HTTPException) {
        err.res?.headers.forEach((value, key) => {
            if (key !== 'content-type' && key !== 'content-length') {
                c.header(key, value);
            }
        });

        errorBody = {
            error: {
                message: err.message || getReasonPhrase(err.status),
                requestId,
            },
        };
        return c.json(errorBody, err.status);
    }

    errorBody = {
        error: {
            message: ReasonPhrases.INTERNAL_SERVER_ERROR,
            details: env.isProduction ? undefined : (err instanceof Error ? err.stack : undefined),
            requestId,
        },
    };
    return c.json(errorBody, StatusCodes.INTERNAL_SERVER_ERROR);
};
