import { modeFromArgv, runMain } from "./main";

runMain(modeFromArgv()).then(
    code => process.exit(code),
    error => {
        console.error(error);
        process.exit(1);
    }
);
