import { z } from 'zod';

const errorDetailSchema = z.object({
    message: z.string(),
    details: z.unknown().optional(),
    requestId: z.string().optional(),
});

export const errorResponseSchema = z.object({ error: errorDetailSchema });

export type ErrorBody = z.infer<typeof errorResponseSchema>;
