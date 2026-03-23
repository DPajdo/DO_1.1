# jCodeMunch Global Setup Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Configure `jcodemunch-mcp` globally for OpenCode and add workspace instructions so every session uses it first for code lookup.

**Architecture:** Register `jcodemunch` once at user-level OpenCode MCP config so all projects inherit it, then enforce behavior in workspace `AGENTS.md`. Validate setup through OpenCode MCP listing and a basic usage check. Keep secrets in environment variables only.

**Tech Stack:** OpenCode CLI, MCP stdio server config, `uvx`, Markdown policy docs

---

### Task 1: Verify runtime prerequisites

**Files:**
- Modify: None
- Test: Command output checks only

**Step 1: Check OpenCode is available**

Run: `opencode --help`
Expected: command list includes `mcp`

**Step 2: Check `uvx` is available**

Run: `uvx --version`
Expected: version output (non-error)

**Step 3: If missing, install uv (minimal)**

Run (Windows PowerShell): `winget install --id Astral-sh.uv -e`
Expected: successful install message

**Step 4: Re-check `uvx` availability**

Run: `uvx --version`
Expected: version output

**Step 5: Commit (if in git repo)**

```bash
git add .
git commit -m "chore: verify mcp setup prerequisites"
```

### Task 2: Register global MCP server in OpenCode

**Files:**
- Modify: global OpenCode config (resolved config path)
- Test: MCP server list command

**Step 1: Inspect current MCP server status**

Run: `opencode mcp list`
Expected: currently empty or existing list

**Step 2: Add `jcodemunch` MCP server**

Run interactive add and enter:
- name: `jcodemunch`
- command: `uvx`
- args: `jcodemunch-mcp`

Expected: confirmation that server was added

**Step 3: Validate config contains server entry**

Run: `opencode debug config`
Expected: `mcpServers.jcodemunch` with command `uvx` and args including `jcodemunch-mcp`

**Step 4: Validate server is listed**

Run: `opencode mcp list`
Expected: `jcodemunch` appears in configured MCP servers

**Step 5: Commit (if in git repo)**

```bash
git add .
git commit -m "chore: add global jcodemunch MCP server"
```

### Task 3: Add workspace usage policy in AGENTS.md

**Files:**
- Create: `AGENTS.md`
- Test: `AGENTS.md` content check

**Step 1: Write required policy content**

Create `AGENTS.md` with this exact policy block:

```md
# Agent Instructions

## jCodeMunch MCP is required

Use `jcodemunch-mcp` in every OpenCode session and in every project for code exploration.

1. Start with `list_repos`; if current project is not indexed, call `index_folder` with the current workspace path.
2. Prefer `search_symbols`, `get_symbol`, `get_repo_outline`, and `get_file_outline` for code lookup.
3. Use direct file reads only when editing files or when MCP is unavailable.
4. Keep credentials in environment variables only.
5. License note: `jcodemunch-mcp` is free for non-commercial use; commercial use requires a paid license.
```

**Step 2: Verify file exists and is readable**

Run: `type AGENTS.md` (Windows) or `cat AGENTS.md` (POSIX)
Expected: content includes “jCodeMunch MCP is required”

**Step 3: Commit (if in git repo)**

```bash
git add AGENTS.md
git commit -m "docs: require jcodemunch MCP in agent instructions"
```

### Task 4: Smoke test expected jCodeMunch workflow

**Files:**
- Modify: None
- Test: MCP tool availability and minimal flow

**Step 1: Restart OpenCode session**

Action: close and reopen OpenCode CLI
Expected: MCP server initializes on startup

**Step 2: Confirm MCP server appears after restart**

Run: `opencode mcp list`
Expected: `jcodemunch` is present and reachable

**Step 3: Perform first-tool workflow in a session**

In a prompt, request: “Use jCodeMunch to list indexed repos.”
Expected: assistant uses jCodeMunch MCP tools first (not broad file dumping)

**Step 4: Validate fallback behavior**

In a prompt, request an edit and verify assistant reads specific file only for patching.
Expected: symbol retrieval first for exploration, direct file reads for editing only

**Step 5: Commit (if in git repo)**

```bash
git add .
git commit -m "test: validate jcodemunch-first workflow"
```
