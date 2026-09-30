import { assert } from '@quenk/test/lib/assert';

import {
    CookieStorage,
    MapCookieManager
} from '../../../../lib/app/api/cookie';

describe('cookie', () => {
    describe('CookieStorage', () => {
        describe('get', () => {
            it('should retrieve signed cookie values', () => {
                let cookies = new CookieStorage(
                    { value: 'foo' },
                    new MapCookieManager({})
                );
                let mvalue = cookies.get('value');

                assert(mvalue.isJust()).true();
                assert(mvalue.get()).equal('foo');
            });

            it('should ignore cookies that failed verification', () => {
                let cookies = new CookieStorage(
                    { value: false },
                    new MapCookieManager({})
                );

                assert(cookies.get('value').isNothing()).true();
                assert(cookies.exists('value')).false();
                assert(cookies.getOrElse('value', '?')).equal('?');
            });

            it('should ignore missing cookies', () => {
                let cookies = new CookieStorage({}, new MapCookieManager({}));

                assert(cookies.get('value').isNothing()).true();
                assert(cookies.exists('value')).false();
                assert(cookies.getOrElse('value', '?')).equal('?');
            });
        });

        describe('set', () => {
            it('should sign cookies', () => {
                let manager = new MapCookieManager({});
                let cookies = new CookieStorage({}, manager);

                cookies.set('value', 'foo', { httpOnly: true });

                assert(manager.data.value).equal('foo');
                assert(manager.opts.value).equate({
                    httpOnly: true,
                    signed: true
                });
            });

            it('should sign cookies even when told not to', () => {
                let manager = new MapCookieManager({});
                let cookies = new CookieStorage({}, manager);

                cookies.set('value', 'foo', { signed: false });

                assert(manager.opts.value).equate({ signed: true });
            });
        });

        describe('remove', () => {
            it('should clear cookies', () => {
                let manager = new MapCookieManager({ value: 'foo' });
                let cookies = new CookieStorage({ value: 'foo' }, manager);

                cookies.remove('value');

                assert(manager.data.value).undefined();
            });
        });
    });
});
