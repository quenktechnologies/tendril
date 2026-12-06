/**
 * The APIs here are used in app routes to send a response to clients.
 */

import { Value } from '@quenk/noni/lib/data/jsonx';

import { resolveRoutePath } from '../common/routing';
import type { RequestContext } from './request';

export const PRS_VIEW_CONTEXT = '$view.context';

export const OK = 200;
export const ACCEPTED = 202;
export const NO_CONTENT = 204;
export const CREATED = 201;
export const MOVED_PERMANENTLY = 301;
export const FOUND = 302;
export const SEE_OTHER = 303;
export const BAD_REQUEST = 400;
export const UNAUTHORIZED = 401;
export const FORBIDDEN = 403;
export const NOT_FOUND = 404;
export const CONFLICT = 409;
export const INTERNAL_SERVER_ERROR = 500;

/**
 * Status type representing an http status code.
 */
export type Status = number;

export type BodyValue = Value | object;

/**
 * Response is the parent of all the response classes.
 *
 * This class implements the logic for sending the response allowing child
 * classes to override the status and shape of the body if desired.
 */
export abstract class Response {
    constructor(public body?: BodyValue) {}

    /**
     * status code to send with the response.
     */
    abstract status: Status;

    getBody(): BodyValue {
        return this.body;
    }

    async send(ctx: RequestContext) {
        let { status } = this;

        let body = this.getBody();

        let { response } = ctx.framework;

        response.status(status);

        //TODO: add headers
        if (body) response.send(body);

        response.end();
    }
}

/**
 * Accepted response.
 */
export class Accepted extends Response {
    status = ACCEPTED;
}

/**
 * BadRequest response.
 */
export class BadRequest extends Response {
    status = BAD_REQUEST;
}

/**
 * Conflict response.
 */
export class Conflict extends Response {
    status = CONFLICT;
}

/**
 * Created response.
 */
export class Created extends Response {
    status = CREATED;
}

/**
 * NoContent response.
 */
export class NoContent extends Response {
    status = NO_CONTENT;
}
/**
 * Forbiddden response.
 */
export class Forbidden extends Response {
    status = FORBIDDEN;
}

/**
 * Unauthorized response.
 */
export class Unauthorized extends Response {
    status = UNAUTHORIZED;
}

/**
 * NotFound response.
 */
export class NotFound extends Response {
    status = NOT_FOUND;
}

/**
 * Ok action.
 */
export class Ok extends Response {
    status = OK;
}

/**
 * Reply is a generic response that sends an arbitrary status code.
 */
export class Reply extends Response {
    constructor(
        public status: Status,
        body?: BodyValue
    ) {
        super(body);
    }
}

/**
 * RedirectConf provides additional configuration for a Redirect response.
 */
export interface RedirectConf {
    /**
     * code is the HTTP status code to redirect with.
     */
    code: Status;
}

/**
 * RedirectOptions is either the HTTP status code to redirect with or a
 * RedirectConf providing it along with additional configuration.
 */
export type RedirectOptions = Status | RedirectConf;

/**
 * Redirect action.
 *
 * The url may reference a tag on the handling module (see resolveRoutePath),
 * resolved when the response is sent.
 */
export class Redirect extends Response {
    public status: Status;

    constructor(
        public url: string,
        options: RedirectOptions
    ) {
        super();

        this.status =
            typeof options === 'number' ? options : options.code;
    }

    async send(ctx: RequestContext) {
        let url = resolveRoutePath(ctx.module.tags, this.url);

        ctx.framework.response.redirect(url, this.status);
    }
}

/**
 * INTERNAL_SERVER_ERROR_MESSAGE is the generic body sent to clients in place
 * of the details of an internal error.
 */
export const INTERNAL_SERVER_ERROR_MESSAGE = 'Internal Server Error!';

/**
 * InternalServerError response.
 *
 * The body is treated as the error details and is only logged, never sent to
 * the client, to avoid leaking internal information. Clients receive
 * INTERNAL_SERVER_ERROR_MESSAGE instead.
 */
export class InternalServerError extends Response {
    status = INTERNAL_SERVER_ERROR;

    getBody(): BodyValue {
        return INTERNAL_SERVER_ERROR_MESSAGE;
    }

    async send(ctx: RequestContext) {
        if (this.body !== undefined) ctx.app.log.error(this.body);

        return super.send(ctx);
    }
}

/**
 * accepted sends the "ACCEPTED" status to the client with optional body.
 * @param body        - Serializable data to be used as the response body.
 */
export const accepted = (body?: BodyValue) => new Accepted(body);

/**
 * badRequest sends the "BAD REQUEST" status to the client with optional body.
 *
 * @param body        - Serializable data to be used as the response body.
 */
export const badRequest = (body?: BodyValue) => new BadRequest(body);

/**
 * conflict sends the "CONFLICT" status to the client with optional body.
 * @param body        - Serializable data to be used as the response body.
 */
export const conflict = (body?: BodyValue) => new Conflict(body);

/**
 * created sends the "CREATED" status to the client with optional body.
 * @param body        - Serializable data to be used as the response body.
 */
export const created = (body?: BodyValue) => new Created(body);

/**
 * unauthorized sends the "UNAUTHORIZED" status to the client with optional body.
 *
 * @param body        - Serializable data to be used as the response body.
 */
export const unauthorized = (body?: BodyValue) => new Unauthorized(body);

/**
 * internalError sends the "INTERNAL SERVER ERROR" status with a generic body,
 * logging the error details via the app log.
 *
 * @param body        - The error details to log, not sent to the client.
 */
export const internalError = (body?: BodyValue) =>
    new InternalServerError(body);

export { internalError as error };

/**
 * forbidden sends the "FORBIDDEN" status to the client with optional body.
 *
 * @param body        - Serializable data to be used as the response body.
 */
export const forbidden = (body?: BodyValue) => new Forbidden(body);

/**
 * noContent sends the "NO CONTENT" status to the client.
 */
export const noContent = () => new NoContent();

/**
 * notFound sends the "NOT FOUND" status to the client with optional body.
 * @param body        - Serializable data to be used as the response body.
 */
export const notFound = (body?: BodyValue) => new NotFound(body);

/**
 * ok sends the "OK" status to the client with optional body.
 * @param body        - Serializable data to be used as the response body.
 */
export const ok = (body?: BodyValue) => new Ok(body);

/**
 * reply sends the given status code to the client with optional body.
 *
 * Unlike fromStatusCode, any status code is sent as is.
 *
 * @param status      - The HTTP status code to send.
 * @param body        - Serializable data to be used as the response body.
 */
export const reply = (status: Status, body?: BodyValue) =>
    new Reply(status, body);

/**
 * redirect the client to a new resource.
 *
 * @param url         - The URL to redirect to.
 * @param options     - The HTTP status code to redirect with, or a
 *                      RedirectConf providing it.
 */
export const redirect = (url: string, options: RedirectOptions = 301) =>
    new Redirect(url, options);

/**
 * statuses maps status codes to the Response function used to construct the
 * Response for that code.
 */
const statuses = new Map<Status, (body?: BodyValue) => Response>([
    [OK, ok],
    [ACCEPTED, accepted],
    [NO_CONTENT, noContent],
    [CREATED, created],
    [BAD_REQUEST, badRequest],
    [UNAUTHORIZED, unauthorized],
    [FORBIDDEN, forbidden],
    [NOT_FOUND, notFound],
    [CONFLICT, conflict],
    [INTERNAL_SERVER_ERROR, internalError]
]);

/**
 * fromStatusCode invokes the Response function mapped to the given status
 * code, optionally passing along a body.
 *
 * Sends an InternalServerError (500) if the status code has no mapped
 * Response function.
 *
 * @param code        - The HTTP status code to lookup.
 * @param body        - Serializable data to be used as the response body.
 */
export const fromStatusCode = (code: Status, body?: BodyValue): Response => {
    let f = statuses.get(code);

    return f ? f(body) : internalError(body);
};
