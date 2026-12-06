import { Filter, RequestContext } from './request';

/**
 * Before is a method decorator that executes one or more filters before the
 * decorated function is called.
 *
 * The decorated function receives the RequestContext as its first argument
 * which is passed to each filter in the order given. If a filter returns a
 * Response, the chain is aborted and that Response is returned instead of
 * calling the decorated function.
 *
 * Because the decorated function itself is wrapped, Before can be used on
 * any handler function. When combined with @Get, @Post etc, it must be
 * declared below them (closer to the method) so the route uses the wrapped
 * function. When applied more than once, filters execute in the order the
 * decorators are declared (top to bottom).
 *
 * Usage:
 *   class AdminController {
 *     @Get('/users')
 *     @Before(isAuthenticated, isAdmin)
 *     list(ctx: RequestContext) { ... }
 *   }
 *
 * @param filters - The filters to execute before the decorated function.
 */
export const Before =
    (...filters: Filter[]) =>
    <T extends Function>(value: T, _context: ClassMethodDecoratorContext): T =>
        async function (this: unknown, ...args: unknown[]) {
            let ctx = args[0] as RequestContext;

            for (let filter of filters) {
                let result = await filter(ctx);
                if (result) return result;
            }

            return value.apply(this, args);
        } as unknown as T;
