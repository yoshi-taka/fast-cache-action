import { modeFromArgv, runMain } from "./main";

const trace = process.env["FAST_CACHE_STARTUP_TRACE"] === "1";
const stamp = (label: string): void => {
    if (trace) process.stderr.write(`[startup] cli ${label} t=${process.uptime().toFixed(3)}s\n`);
};
stamp("entry");

async function main(): Promise<void> {
    const fragmentIndex = process.argv.indexOf("--write-fragment");
    if (fragmentIndex >= 0) {
        const output = process.argv[fragmentIndex + 1];
        const workspace = process.argv[fragmentIndex + 2];
        const roots = process.argv.slice(fragmentIndex + 3);
        const { writeFragment } = await import("./archive/fragment");
        await writeFragment(output, workspace, roots);
        return;
    }
    const entry = process.argv[1];
    process.env["FAST_CACHE_FRAGMENT_SCRIPT"] =
        entry && /\.[cm]?[jt]s$/.test(entry) ? entry : "";
    process.env["FAST_CACHE_FRAGMENT_READY"] = "1";
    stamp("before runMain");
    const code = await runMain(modeFromArgv());
    stamp("after runMain");
    process.exit(code);
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
