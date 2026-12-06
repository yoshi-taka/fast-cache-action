# Fast Cache Action

A cache action for GitHub Actions, written in TypeScript and built on Bun.

Archives are streamed while they are saved and restored, so large caches
stay fast and memory use stays bounded.

The action entry points are `action.yml`, `restore/action.yml` and
`save/action.yml`.
