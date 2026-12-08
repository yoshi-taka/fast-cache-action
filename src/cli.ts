import { modeFromArgv, runMain } from "./main";

async function main(): Promise<void> {
    const frameIndex = process.argv.indexOf("--extract-frame");
    if (frameIndex >= 0) {
        const file = process.argv[frameIndex + 1];
        const destination = process.argv[frameIndex + 2];
        const roots = JSON.parse(process.env["FAST_CACHE_ALLOWED_ROOTS"] || "[]") as string[];
        const { extractFrame } = await import("./archive/framedRestore");
        await extractFrame(file, destination, roots);
        return;
    }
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
    process.exit(await runMain(modeFromArgv()));
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
