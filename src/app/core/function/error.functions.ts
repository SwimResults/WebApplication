/**
 * The entry doesn't exist; everything else means that loading failed. The services of @swimresults/angular pass on only
 * the body of an error, without the status: the API answers 404 with a message like "no entry with given id found".
 */
export function isNotFound(error: unknown): boolean {
    const message = (error as { message?: unknown } | null | undefined)?.message;
    return typeof message === 'string' && message.startsWith('no entry');
}
