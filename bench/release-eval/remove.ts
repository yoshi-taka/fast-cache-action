import { chmodSync, existsSync, lstatSync, readdirSync, rmSync } from "node:fs";
import * as path from "node:path";

function extended(target: string): string {
    if (process.platform !== "win32") return target;
    const absolute = path.resolve(target);
    if (absolute.startsWith("\\\\?\\")) return absolute;
    return "\\\\?\\" + absolute;
}

function makeWritable(target: string): void {
    try {
        const info = lstatSync(target);
        if (info.isSymbolicLink()) return;
        try {
            chmodSync(target, info.isDirectory() ? 0o700 : 0o600);
        } catch {
            // best effort
        }
        if (info.isDirectory()) {
            for (const name of readdirSync(extended(target))) {
                makeWritable(path.join(target, name));
            }
        }
    } catch {
        // best effort
    }
}

function remove(target: string): void {
    if (!existsSync(target) && !existsSync(extended(target))) return;
    const attempt = () =>
        rmSync(extended(target), {
            recursive: true,
            force: true,
            maxRetries: 5,
            retryDelay: 100
        });
    try {
        attempt();
    } catch (first) {
        try {
            makeWritable(target);
            attempt();
        } catch (second) {
            console.error(`failed to remove ${target}: ${(second as Error).message} (first: ${(first as Error).message})`);
            throw second;
        }
    }
}

function findAndRemove(root: string, name: string): void {
    let entries: string[];
    try {
        entries = readdirSync(extended(root));
    } catch {
        return;
    }
    for (const entry of entries) {
        const full = path.join(root, entry);
        let info;
        try {
            info = lstatSync(extended(full));
        } catch {
            continue;
        }
        if (!info.isDirectory() || info.isSymbolicLink()) continue;
        if (entry === name) {
            remove(full);
        } else {
            findAndRemove(full, name);
        }
    }
}

const args = process.argv.slice(2);
if (args[0] === "--find") {
    const [, root, name] = args;
    if (!root || !name) {
        console.error("usage: remove.ts --find <root> <dir-name> | remove.ts <path>");
        process.exit(2);
    }
    findAndRemove(root, name);
} else if (args[0]) {
    remove(args[0]);
} else {
    console.error("usage: remove.ts --find <root> <dir-name> | remove.ts <path>");
    process.exit(2);
}
