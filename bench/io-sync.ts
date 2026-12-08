/**
 * Temporary microbenchmark: current Bun sync write workers, creating the same
 * small-file tree as bench/io-bench.c.
 */
import { mkdirSync } from "node:fs";
import * as path from "node:path";
import { Worker } from "node:worker_threads";

const WORKER_CODE = `
const { parentPort } = require("node:worker_threads");
const fs = require("node:fs");
parentPort.on("message", ({ paths, dataSize, mtime, skipMtime, phased }) => {
    const data = Buffer.alloc(dataSize, 0x78);
    const flags = fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL |
        (fs.constants.O_NOFOLLOW || 0);
    if (phased) {
        const batch = 256;
        for (let i = 0; i < paths.length; i += batch) {
            const fds = [];
            const end = Math.min(i + batch, paths.length);
            for (let j = i; j < end; j++) fds.push(fs.openSync(paths[j], flags, 0o644));
            for (const fd of fds) fs.writeSync(fd, data, 0, data.length);
            if (!skipMtime) for (const fd of fds) fs.futimesSync(fd, mtime, mtime);
            for (const fd of fds) fs.closeSync(fd);
        }
    } else {
        for (const target of paths) {
            const fd = fs.openSync(target, flags, 0o644);
            try {
                fs.writeSync(fd, data, 0, data.length);
                if (!skipMtime) fs.futimesSync(fd, mtime, mtime);
            } finally {
                fs.closeSync(fd);
            }
        }
    }
    parentPort.postMessage({ ok: true });
});
`;

function arg(name: string, fallback: string): string {
    const index = process.argv.indexOf(`--${name}`);
    return index >= 0 && index + 1 < process.argv.length ? process.argv[index + 1] : fallback;
}

const root = path.resolve(arg("dir", "/tmp/io-bench-tree"));
const files = parseInt(arg("files", "300000"), 10);
const dirs = parseInt(arg("dirs", "15000"), 10);
const workers = Math.max(1, parseInt(arg("workers", "2"), 10));
const dataSize = parseInt(arg("data-size", "300"), 10);
const skipMtime = process.argv.includes("--skip-mtime");
const phased = process.argv.includes("--phased");
const mtime = 1704164645;

const pkgCount = 256;
const modulesPerPkg = Math.max(1, Math.ceil(dirs / pkgCount));
const totalModules = pkgCount * modulesPerPkg;
mkdirSync(root, { recursive: true });
for (let pkg = 0; pkg < pkgCount; pkg++) {
    for (let module = 0; module < modulesPerPkg; module++) {
        mkdirSync(path.join(root, `pkg-${pkg}`, `module-${module}`), { recursive: true });
    }
}

const targets: string[] = [];
for (let i = 0; i < files; i++) {
    const slot = i % totalModules;
    const pkg = Math.floor(slot / modulesPerPkg);
    const module = slot % modulesPerPkg;
    targets.push(path.join(root, `pkg-${pkg}`, `module-${module}`, `file-${i}.txt`));
}

const pool = Array.from({ length: workers }, () => new Worker(WORKER_CODE, { eval: true }));
await Promise.all(pool.map(worker => new Promise<void>(resolve => worker.once("online", resolve))));
const perWorker = Math.ceil(targets.length / workers);
const started = performance.now();
await Promise.all(
    pool.map((worker, index) => {
        const slice = targets.slice(index * perWorker, (index + 1) * perWorker);
        return new Promise<void>((resolve, reject) => {
            worker.once("message", () => resolve());
            worker.once("error", reject);
            worker.postMessage({ paths: slice, dataSize, mtime, skipMtime, phased });
        });
    })
);
const elapsed = performance.now() - started;
await Promise.all(pool.map(worker => worker.terminate()));
console.log(
    JSON.stringify({
        mode: `bun-sync${skipMtime ? "-nomtime" : ""}${phased ? "-phased" : ""}`,
        workers,
        files,
        dirs: totalModules,
        dataSize,
        ms: Math.round(elapsed * 1000) / 1000
    })
);
