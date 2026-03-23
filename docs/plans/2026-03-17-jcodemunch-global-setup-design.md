## Goal

Set up `jcodemunch-mcp` so it is available in every OpenCode session and every project, and document this requirement in project agent instructions.

## Context

- OpenCode config directory is `C:\Users\vdami\.config\opencode`.
- No MCP servers are currently configured in OpenCode.
- Current workspace has no `AGENTS.md` file yet.
- `jcodemunch-mcp` recommends `uvx jcodemunch-mcp` for robust MCP command execution.

## Selected Approach

Use global OpenCode MCP configuration (user-level) and add a local `AGENTS.md` reminder in this workspace.

## Design

### 1. Global MCP configuration

- Add a global OpenCode `mcpServers` entry named `jcodemunch`.
- Configure it as stdio command execution using:
  - `command`: `uvx`
  - `args`: `["jcodemunch-mcp"]`
- Keep environment variables optional; only add when needed (`GITHUB_TOKEN`, model API keys, etc.).

### 2. Verification workflow

- Run `opencode mcp list` to confirm server registration.
- In a fresh session, verify discoverability by requesting repo list/index actions through jCodeMunch tools.

### 3. Workspace usage policy

- Create `AGENTS.md` in project root with explicit instruction to prefer jCodeMunch tools for code exploration.
- Define fallback behavior: use regular file reads only when editing or if MCP is unavailable.
- Include licensing note to avoid accidental policy violations in commercial contexts.

## Error Handling

- If `uvx` is missing, install `uv` and retry.
- If MCP interactive setup command blocks in non-TTY mode, write configuration directly in OpenCode config file.
- If server fails to start, enable debug logs and verify executable resolution.

## Testing and Validation

- Config-level validation: `opencode debug config` shows MCP server entry.
- Runtime validation: `opencode mcp list` shows `jcodemunch` as configured.
- Behavioral validation: session instructions in `AGENTS.md` explicitly require jCodeMunch-first lookup strategy.

## Security and Compliance Notes

- Do not store secrets in `AGENTS.md`.
- Keep tokens in environment variables only.
- `jcodemunch-mcp` is free for non-commercial use; commercial use requires paid license.
