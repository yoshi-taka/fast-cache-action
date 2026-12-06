/**
 * Minimal GitHub Actions runtime.
 *
 * This replaces @actions/core with just the pieces the cache action needs.
 * Keeping it small matters: the bootstrap and compiled binary should not pull
 * a dependency tree in just to write a line to GITHUB_OUTPUT.
 */
import { appendFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

export interface InputOptions {
    required?: boolean;
    trimWhitespace?: boolean;
}

let failed = false;

function inputName(name: string): string {
    return `INPUT_${name.replace(/ /g, "_").toUpperCase()}`;
}

function escapeData(value: string): string {
    return value
        .replace(/%/g, "%25")
        .replace(/\r/g, "%0D")
        .replace(/\n/g, "%0A");
}

function escapeProperty(value: string): string {
    return escapeData(value).replace(/:/g, "%3A").replace(/,/g, "%2C");
}

/**
 * Write a name/value pair in the multiline-safe format used by
 * GITHUB_OUTPUT and GITHUB_STATE.
 */
function appendKeyValue(file: string | undefined, name: string, value: string): boolean {
    if (!file) {
        return false;
    }
    if (value.includes("\n") || value.includes("\r")) {
        const delimiter = `ghadelimiter_${randomUUID()}`;
        appendFileSync(file, `${name}<<${delimiter}\n${value}\n${delimiter}\n`, "utf8");
    } else {
        appendFileSync(file, `${name}=${value}\n`, "utf8");
    }
    return true;
}

export function getInput(name: string, options?: InputOptions): string {
    let value = process.env[inputName(name)] ?? "";
    if (options?.trimWhitespace !== false) {
        value = value.trim();
    }
    if (options?.required && !value) {
        throw new Error(`Input required and not supplied: ${name}`);
    }
    return value;
}

export function getBooleanInput(name: string): boolean {
    const value = getInput(name).toLowerCase();
    if (value === "true") {
        return true;
    }
    if (value === "false" || value === "") {
        return false;
    }
    throw new TypeError(
        `Input does not meet YAML 1.2 "Core Schema" specification: ${name}\n` +
            `Support boolean input list: \`true | True | TRUE | false | False | FALSE\``
    );
}

export function getIntInput(name: string): number | undefined {
    const value = parseInt(getInput(name), 10);
    if (isNaN(value) || value < 0) {
        return undefined;
    }
    return value;
}

export function setOutput(name: string, value: string): void {
    if (!appendKeyValue(process.env["GITHUB_OUTPUT"], name, value)) {
        // Local runs and old runners. The runner still understands this form.
        process.stdout.write(`::set-output name=${escapeProperty(name)}::${escapeData(value)}\n`);
    }
}

export function saveState(name: string, value: string): void {
    if (!appendKeyValue(process.env["GITHUB_STATE"], name, value)) {
        process.stdout.write(`::save-state name=${escapeProperty(name)}::${escapeData(value)}\n`);
    }
}

export function getState(name: string): string {
    return process.env[`STATE_${name}`] ?? "";
}

export function setSecret(value: string): void {
    if (value) {
        process.stdout.write(`::add-mask::${escapeData(value)}\n`);
    }
}

export function isDebug(): boolean {
    return process.env["RUNNER_DEBUG"] === "1";
}

export function info(message: string): void {
    process.stdout.write(`${message}\n`);
}

export function debug(message: string): void {
    if (isDebug()) {
        process.stdout.write(`${message}\n`);
    }
}

export function warning(message: string): void {
    process.stdout.write(`::warning::${escapeData(message)}\n`);
}

export function error(message: string): void {
    process.stdout.write(`::error::${escapeData(message)}\n`);
}

export function setFailed(message: string | Error): void {
    failed = true;
    error(message instanceof Error ? message.message : message);
}

export function hasFailed(): boolean {
    return failed;
}

/** Test helper; the action process itself never resets this flag. */
export function resetFailed(): void {
    failed = false;
}

export function startGroup(name: string): void {
    process.stdout.write(`::group::${escapeData(name)}\n`);
}

export function endGroup(): void {
    process.stdout.write(`::endgroup::\n`);
}

export async function group<T>(name: string, fn: () => Promise<T>): Promise<T> {
    startGroup(name);
    try {
        return await fn();
    } finally {
        endGroup();
    }
}
