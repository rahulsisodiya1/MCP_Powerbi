# MCP server setup

This workspace contains `LOCALFILESYSTEMMCP`, a TypeScript stdio MCP server for PBIR report layouts, and the Microsoft `powerbi-modeling-mcp` stdio package configuration.

## Build and run

From `LOCALFILESYSTEMMCP`, run `npm install`, `npm run build`, and `npm test`. The local server is launched from `.vscode/mcp.json`. Set `APPROVED_PROJECT_ROOTS` to a path-separated list of directories that contain PBIR or PBIP projects before using report tools. Without explicit roots, the current working directory is the only allowed root. Orchestration is enabled by `ORCHESTRATION_ENABLED=true`.

The orchestration entry point is feature flagged and bounded to one plan request. This implementation is a starter scaffold: its orchestration handler returns a plan envelope and does not execute project operations. Do not treat it as a code runner.

## Security and behavior notes

All project paths are checked against approved roots. Report layout changes are written atomically for page updates. Tool errors are returned as MCP error results. DXP analysis currently validates the extension and file size and reports a best-effort note; ZIP/XML extraction is not implemented yet.
