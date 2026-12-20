import { expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import * as https from "node:https";
import type { AddressInfo } from "node:net";
import * as os from "node:os";
import * as path from "node:path";
import * as tls from "node:tls";

import { estimateArchiveWithinLimit } from "../src/archive/writer";
import {
    claimUploadPreconnect,
    putWithPreconnectedSocket,
    releaseUploadPreconnect,
    type UploadPreconnectHandle
} from "../src/cache/uploadPreconnect";

const key = readFileSync(new URL("./fixtures/localhost.key.pem", import.meta.url));
const cert = readFileSync(new URL("./fixtures/localhost.cert.pem", import.meta.url));

async function connectToServer(port: number): Promise<tls.TLSSocket> {
    const socket = tls.connect({
        host: "127.0.0.1",
        port,
        servername: "localhost",
        ca: cert,
        ALPNProtocols: ["http/1.1"]
    });
    await new Promise<void>((resolve, reject) => {
        socket.once("secureConnect", () => resolve());
        socket.once("error", reject);
    });
    return socket;
}

function makeHandle(socket: tls.TLSSocket): UploadPreconnectHandle {
    return {
        host: "localhost",
        socket,
        ready: Promise.resolve(),
        isReady: () => true,
        isUsable: () => !socket.destroyed,
        release: () => socket.destroy()
    };
}

test("preconnected upload sends a Put Blob over the existing TLS socket", async () => {
    let received: Buffer | undefined;
    let headers: Record<string, string | string[] | undefined> = {};
    const server = https.createServer({ key, cert }, (request, response) => {
        const chunks: Buffer[] = [];
        request.on("data", chunk => chunks.push(Buffer.from(chunk)));
        request.on("end", () => {
            received = Buffer.concat(chunks);
            headers = request.headers;
            response.writeHead(201);
            response.end();
        });
    });
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const port = (server.address() as AddressInfo).port;
    const socket = await connectToServer(port);
    const handle = makeHandle(socket);
    try {
        const body = Buffer.from("preconnected payload");
        const result = await putWithPreconnectedSocket(
            `https://localhost:${port}/blob?comp=block`,
            body,
            { "x-ms-blob-type": "BlockBlob", "Content-Type": "application/octet-stream" },
            handle
        );
        expect(result.status).toBe(201);
        expect(received).toEqual(body);
        expect(headers["content-length"]).toBe(String(body.byteLength));
        expect(headers["x-ms-blob-type"]).toBe("BlockBlob");
    } finally {
        handle.release();
        server.closeAllConnections?.();
        await new Promise<void>(resolve => server.close(() => resolve()));
    }
});

test("preconnected upload reports non-2xx status and body for fallback handling", async () => {
    const server = https.createServer({ key, cert }, (_request, response) => {
        response.writeHead(403, { "Content-Type": "text/plain" });
        response.end("denied");
    });
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const port = (server.address() as AddressInfo).port;
    const socket = await connectToServer(port);
    const handle = makeHandle(socket);
    try {
        const result = await putWithPreconnectedSocket(
            `https://localhost:${port}/blob`,
            Buffer.from("body"),
            {},
            handle
        );
        expect(result.status).toBe(403);
        expect(result.body).toBe("denied");
    } finally {
        handle.release();
        server.closeAllConnections?.();
        await new Promise<void>(resolve => server.close(() => resolve()));
    }
});

test("preconnected upload rejects a non-https URL before touching the socket", async () => {
    const socket = {} as tls.TLSSocket;
    const handle = makeHandle(socket);
    await expect(
        putWithPreconnectedSocket("http://localhost/blob", Buffer.from("x"), {}, handle)
    ).rejects.toThrow(/https/);
});

test("candidate TLS connection verifies the server hostname", async () => {
    const server = https.createServer({ key, cert }, (_request, response) => {
        response.writeHead(200);
        response.end();
    });
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const port = (server.address() as AddressInfo).port;
    const socket = tls.connect({
        host: "127.0.0.1",
        port,
        servername: "wrong.example",
        ca: cert,
        rejectUnauthorized: true
    });
    const error = await new Promise<unknown>(resolve => {
        socket.once("secureConnect", () => resolve(undefined));
        socket.once("error", resolve);
    });
    socket.destroy();
    server.closeAllConnections?.();
    await new Promise<void>(resolve => server.close(() => resolve()));
    expect(error).toBeInstanceOf(Error);
    expect(String((error as Error).message)).toContain("certificate");
});

test("preconnected upload times out and destroys its socket", async () => {
    const server = https.createServer({ key, cert }, () => {
        // Never respond so the idle timeout fires.
    });
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const port = (server.address() as AddressInfo).port;
    const socket = await connectToServer(port);
    const handle = makeHandle(socket);
    const previous = process.env["FAST_CACHE_SOCKET_TIMEOUT_MS"];
    process.env["FAST_CACHE_SOCKET_TIMEOUT_MS"] = "50";
    try {
        await expect(
            putWithPreconnectedSocket(
                `https://localhost:${port}/blob`,
                Buffer.from("body"),
                {},
                handle
            )
        ).rejects.toThrow(/timed out/);
        expect(socket.destroyed).toBe(true);
    } finally {
        if (previous === undefined) delete process.env["FAST_CACHE_SOCKET_TIMEOUT_MS"];
        else process.env["FAST_CACHE_SOCKET_TIMEOUT_MS"] = previous;
        handle.release();
        server.closeAllConnections?.();
        await new Promise<void>(resolve => server.close(() => resolve()));
    }
});

test("claiming without candidates is a no-op and release is idempotent", () => {
    releaseUploadPreconnect();
    expect(claimUploadPreconnect("productionresultssa0.blob.core.windows.net")).toBeUndefined();
    releaseUploadPreconnect();
    releaseUploadPreconnect();
});

test("archive size estimate stops once the single-block limit is exceeded", () => {
    const root = mkdtempSync(path.join(os.tmpdir(), "fast-cache-estimate-"));
    try {
        mkdirSync(path.join(root, "nested"));
        writeFileSync(path.join(root, "nested", "small.bin"), Buffer.alloc(2048, 1));
        expect(estimateArchiveWithinLimit([root], 16 * 1024)).toBe(true);
        writeFileSync(path.join(root, "nested", "large.bin"), Buffer.alloc(32 * 1024, 2));
        expect(estimateArchiveWithinLimit([root], 16 * 1024)).toBe(false);
        expect(estimateArchiveWithinLimit([root], 64 * 1024)).toBe(true);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});
