import { expect } from '@jest/globals';

import { App } from '../../lib/app';
import { createApp } from './fixtures/app';
import { reply } from '../../lib/app/api/response';
import { createAgent, createJSONAgent } from './fixtures/agent';

let app: App | undefined;

const startApp = () =>
    createApp({
        app: {
            routing: {
                routes: () => [
                    {
                        method: 'get',
                        path: '/teapot',
                        handler: async () =>
                            reply(418, { message: "I'm a teapot" }),
                        tags: {}
                    },
                    {
                        method: 'get',
                        path: '/empty',
                        handler: async () => reply(202),
                        tags: {}
                    },
                    {
                        method: 'get',
                        path: '/unavailable',
                        handler: async () => reply(503, 'unavailable'),
                        tags: {}
                    }
                ]
            }
        }
    });

describe('response', () => {
    beforeEach(async () => {
        app = await startApp();
    });

    afterEach(async () => {
        if (app) await app.stop();
        app = undefined;
    });

    describe('reply', () => {
        it('should send an unmapped status code with a body', async () => {
            let res = await createJSONAgent().get('/teapot');
            expect(res.code).toBe(418);
            expect(res.body).toEqual({ message: "I'm a teapot" });
        });

        it('should send the status code without a body', async () => {
            let res = await createAgent().get('/empty');
            expect(res.code).toBe(202);
            expect(res.body).toBeFalsy();
        });

        it('should send error status codes with a body', async () => {
            let res = await createAgent().get('/unavailable');
            expect(res.code).toBe(503);
            expect(res.body).toBe('unavailable');
        });
    });
});
