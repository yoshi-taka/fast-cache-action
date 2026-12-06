/** Errors whose names are part of the observable actions/cache contract. */
export class ValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ValidationError";
        Object.setPrototypeOf(this, ValidationError.prototype);
    }
}

export class ReserveCacheError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ReserveCacheError";
        Object.setPrototypeOf(this, ReserveCacheError.prototype);
    }
}

export class CacheWriteDeniedError extends ReserveCacheError {
    constructor(message: string) {
        super(message);
        this.name = "CacheWriteDeniedError";
        Object.setPrototypeOf(this, CacheWriteDeniedError.prototype);
    }
}

export class CacheReadDeniedError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "CacheReadDeniedError";
        Object.setPrototypeOf(this, CacheReadDeniedError.prototype);
    }
}

export class FinalizeCacheError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "FinalizeCacheError";
        Object.setPrototypeOf(this, FinalizeCacheError.prototype);
    }
}

export class HttpError extends Error {
    statusCode?: number;
    constructor(message: string, statusCode?: number) {
        super(message);
        this.name = "HttpError";
        this.statusCode = statusCode;
        Object.setPrototypeOf(this, HttpError.prototype);
    }
}

export class ArchiveError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ArchiveError";
        Object.setPrototypeOf(this, ArchiveError.prototype);
    }
}
