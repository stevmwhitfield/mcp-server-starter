import { env } from '#/config/env.js';

export interface Dependencies {
    version: string;
}

export function newDependencies(): Dependencies {
    return Object.freeze({ version: env.APP_VERSION });
}
