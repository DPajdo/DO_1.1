# Agent Instructions

## jCodeMunch MCP is required

Use `jcodemunch-mcp` in every OpenCode session and every project for code exploration.

1. Start with `list_repos`; if the current project is not indexed, call `index_folder` with the current workspace path.
2. Prefer `search_symbols`, `get_symbol`, `get_repo_outline`, and `get_file_outline` for code lookup.
3. Use direct file reads only when editing files or when MCP is unavailable.
4. Keep credentials in environment variables only.
5. License note: `jcodemunch-mcp` is free for non-commercial use; commercial use requires a paid license.
