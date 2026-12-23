import { run } from "./runner.mjs";

// The post step: saves unless the restore had an exact hit (STATE_CACHE_RESULT).
await run("save");
