/** Errors whose names are part of the observable actions/cache contract. */
export class ValidationError extends Error {
    override name = "ValidationError";
}

export class ReserveCacheError extends Error {
    override name = "ReserveCacheError";
}

export class CacheWriteDeniedError extends ReserveCacheError {
    override name = "CacheWriteDeniedError";
}

export class CacheReadDeniedError extends Error {
    override name = "CacheReadDeniedError";
}

export class FinalizeCacheError extends Error {
    override name = "FinalizeCacheError";
}

export class HttpError extends Error {
    override name = "HttpError";
    statusCode?: number;

    constructor(message: string, statusCode?: number) {
        super(message);
        this.statusCode = statusCode;
    }
}

export class ArchiveError extends Error {
    override name = "ArchiveError";
}
