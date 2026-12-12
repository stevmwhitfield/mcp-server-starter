import type { AppEnv } from '../config/env.js';
import { createHash, timingSafeEqual } from 'node:crypto';
import { basicAuth } from 'hono/basic-auth';

function digest(data: string) {
    return createHash('sha256').update(data).digest();
}

function safeEqual(a: string, b: string) {
    return timingSafeEqual(digest(a), digest(b));
}

export function newAuth(env: AppEnv) {
    const users = [
        { username: env.MCP_AUTH_USER, password: env.MCP_AUTH_PASS },
    ];

    return basicAuth({
        realm: 'mcp',
        verifyUser(username: string, password: string) {
            let ok = false;
            for (const u of users) {
                const userOk = safeEqual(username, u.username);
                const passOk = safeEqual(password, u.password);
                if (userOk && passOk) {
                    ok = true;
                }
            }
            return ok;
        },
    });
}
