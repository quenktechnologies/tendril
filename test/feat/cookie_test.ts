import { expect } from '@jest/globals';

import { App } from '../../lib/app';
import { createApp } from './fixtures/app';
import { ok } from '../../lib/app/api/response';
import { RequestContext } from '../../lib/app/api/request';
import { createAgent } from './fixtures/agent';

let app: App | undefined;

const startApp = () =>
    createApp({
        app: {
            parsers: {
                cookie: {
                    enable: true,
                    secret: 'test-secret'
                }
            },

            routing: {
                routes: () => [
                    {
                        method: 'get',
                        path: '/value',
                        handler: async ({
                            request: { cookies }
                        }: RequestContext) =>
                            ok(cookies.getOrElse('value', '?')),
                        tags: {}
                    },
                    {
                        method: 'put',
                        path: '/value',
                        handler: async ({
                            request: { cookies }
                        }: RequestContext) => {
                            cookies.set('value', 'foo');
                            return ok();
                        },
                        tags: {}
                    }
                ]
            }
        }
    });

describe('cookie', () => {
    beforeEach(async () => {
        app = await startApp();
    });

    afterEach(async () => {
        if (app) await app.stop();
        app = undefined;
    });

    it('should read back cookies it has set', async () => {
        let agent = createAgent();

        let res = await agent.put('/value');
        expect(res.code).toBe(200);

        res = await agent.get('/value');
        expect(res.code).toBe(200);
        expect(res.body).toBe('foo');
    });

    it('should sign cookies it sets', async () => {
        let agent = createAgent();

        await agent.put('/value');

        let value = decodeURIComponent(
            agent.cookies.getCookie('value').get().value
        );

        expect(value.startsWith('s:foo.')).toBe(true);
    });

    it('should ignore unsigned cookies', async () => {
        let agent = createAgent();
        agent.cookies.setCookies(['value=foo; Path=/']);

        let res = await agent.get('/value');
        expect(res.code).toBe(200);
        expect(res.body).toBe('?');
    });

    it('should ignore cookies with an invalid signature', async () => {
        let agent = createAgent();

        await agent.put('/value');

        let signed = decodeURIComponent(
            agent.cookies.getCookie('value').get().value
        );
        let tampered = encodeURIComponent(signed.replace('s:foo.', 's:bar.'));

        agent.cookies.setCookies([`value=${tampered}; Path=/`]);

        let res = await agent.get('/value');
        expect(res.code).toBe(200);
        expect(res.body).toBe('?');
    });
});
