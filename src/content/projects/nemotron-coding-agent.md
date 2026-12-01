---
title: "Nemotron Coding Agent — AI Coding Assistant for VS Code"
description: "A workspace-aware AI coding agent for Visual Studio Code, powered by NVIDIA Nemotron. Explore project files, inspect editor context, propose reviewable code changes, execute terminal commands, and manage Git operations with configurable permissions."
technologies: ["Visual Studio Code Extension API", "NVIDIA Nemotron", "OpenAI-Compatible API", "Git", "Node.js"]
category: "Developer Tools"
status: "Maintained"
github: "https://github.com/RJRYT/vscode-coding-agent"
live: "https://marketplace.visualstudio.com/items?itemName=rjryt.nemotron-coding-agent"
image: "/images/projects/nemotron-coding-agent.png"
featured: true
date: "2026-11-5"
---

# Nemotron Coding Agent — AI Coding Assistant for VS Code

## Overview

**Nemotron Coding Agent** is a workspace-aware AI coding assistant built as a Visual Studio Code extension, powered by NVIDIA Nemotron through an OpenAI-compatible API.

It brings AI-assisted development directly into the editor, allowing developers to ask questions about their projects, explore workspace files, inspect editor context, and propose code changes without leaving VS Code.

Beyond conversational assistance, the agent can interact with workspace resources, execute terminal commands, and perform Git operations. Proposed file edits include an inline diff for review, while Git mutations and terminal commands require approval by default.

The extension combines AI-powered development assistance with configurable permissions and reviewable operations, giving developers control over how the agent interacts with their workspace.

## Key Features

- **Streaming AI Conversations:** Chat with NVIDIA Nemotron models through an OpenAI-compatible API, with optional reasoning support and configurable model endpoints.

- **Workspace Exploration:** List workspace files, search through project contents, read file contents, and inspect the active editor.

- **Editor Context Awareness:** Optionally provide the agent with active file contents, selected code, and VS Code diagnostics for more relevant responses.

- **Reviewable Code Changes:** Generate file modifications using exact text anchors and inspect proposed changes through an inline diff before applying them.

- **Unsaved Editor Buffer Support:** Apply edits against the live editor buffer, preserving unsaved changes before saving and verifying approved modifications.

- **File and Folder Management:** Create and delete workspace files and directories. Deletions use the operating-system trash when supported.

- **Git Repository Management:** Inspect repository status, diffs, history, branches, commits, remotes, stashes, tags, worktrees, and other common Git operations.

- **Integrated Terminal Execution:** Run terminal commands directly within the workspace, with an approval prompt displayed by default.

- **Persistent Chat History:** Save conversations in VS Code workspace state and return to previous discussions.

- **Personalization:** Configure the assistant's persona, response tone, expertise, preferred response language, and coding style.

- **Configurable Auto Mode:** Optionally skip individual operation approval prompts after explicitly enabling Auto mode.

- **AI-Generated Git Commit Messages:** Generate commit messages based on staged changes or tracked and untracked working-tree changes.

## Technical Architecture & Integrations

The extension connects the VS Code development environment with NVIDIA Nemotron through an OpenAI-compatible API.

| Component | Technology / Integration |
|---|---|
| Development Environment | Visual Studio Code |
| AI Model Provider | NVIDIA Nemotron |
| Model Communication | OpenAI-Compatible API |
| Workspace Integration | VS Code workspace and editor APIs |
| Version Control | Git |
| Credential Storage | VS Code Secret Storage |
| Command Execution | Integrated terminal |

### AI Model Integration

The extension communicates with configurable NVIDIA Nemotron models through an OpenAI-compatible API endpoint.

Developers can configure:

- Model identifier
- API base URL
- Maximum output tokens
- Reasoning support
- Maximum tool-calling rounds

The default API endpoint is `https://integrate.api.nvidia.com/v1`, and the documented default model is `nvidia/nemotron-3.5-super-vl-120b-a12b`.

### Workspace-Aware Agent Tools

The agent can interact with the currently opened workspace through dedicated tools.

Its capabilities include:

- Listing and searching workspace files
- Reading file contents
- Inspecting the active editor
- Accessing optional editor and diagnostic context
- Creating and deleting files and folders
- Applying reviewable file modifications
- Executing terminal commands
- Performing Git operations

Workspace file tools use workspace-relative paths and reject paths that resolve outside the opened workspace.

### Reviewable Code Editing

Code modifications are designed around explicit review rather than silently replacing project files.

The editing workflow:

1. The agent proposes modifications using exact text anchors.
2. The extension validates the anchors against a source snapshot.
3. Missing, ambiguous, overlapping, or stale edits are rejected.
4. Proposed changes are displayed through an inline diff.
5. The developer reviews and approves the changes.
6. Approved modifications are applied as one undoable VS Code workspace edit.
7. The extension saves and verifies the resulting changes.

This approach helps protect existing code and makes AI-generated modifications easier to inspect.

## Security & Permission Controls

A coding agent can interact with sensitive development resources, so controlling its permissions is an important part of this project.

Nemotron Coding Agent includes several safeguards:

- **Approval by Default:** File edits, terminal commands, and Git mutations require approval by default.
- **Secure API Key Storage:** NVIDIA API keys are stored using VS Code Secret Storage.
- **Workspace Boundary Validation:** Workspace file tools reject paths that resolve outside the opened workspace.
- **Sensitive File Exclusion:** Workspace file and context tools exclude detected secret files.
- **Git Mutation Protection:** Destructive Git operations such as hard reset and clean require explicit force flags.
- **Trusted Workspace Requirement:** Editing, terminal execution, and Git write operations require a trusted workspace.
- **Explicit Auto Mode Confirmation:** Enabling Auto mode requires additional confirmation because supported operations can skip individual approval prompts.

Terminal commands execute using the permissions of the current operating-system user. They are not sandboxed, so commands should be reviewed before approval.

## Personalization & Configuration

The extension provides configurable settings to adapt the assistant to different development workflows.

| Setting | Purpose |
|---|---|
| Model | Select the AI model identifier |
| Base URL | Configure the API endpoint |
| Max Tokens | Control maximum model output tokens |
| Reasoning | Enable reasoning when supported |
| Max Tool Rounds | Configure consecutive tool-calling rounds |
| Persona | Customize the assistant's role |
| Tone | Choose a preferred response tone |
| Expertise | Provide areas of technical expertise |
| Response Language | Select automatic, English, Malayalam, or Hindi |
| Code Style | Follow project conventions, focused changes, or language preferences |
| Memory | Include memory guidance in the assistant prompt |
| Auto-save Chats | Control conversation persistence |
| Auto Mode | Configure operation approval behavior |

## Commands & Developer Experience

The extension provides dedicated VS Code commands:

| Command | Description |
|---|---|
| `nemotronAgent.setApiKey` | Set the NVIDIA API key |
| `nemotronAgent.clearApiKey` | Clear the stored API key |
| `nemotronAgent.newChat` | Start a new conversation |
| `nemotronAgent.focus` | Focus the agent chat interface |

It also supports keyboard shortcuts and controls for sending messages, inserting new lines, and stopping active requests.

## Installation

Nemotron Coding Agent is published on the Visual Studio Marketplace.

1. Open Visual Studio Code.
2. Navigate to the Extensions view.
3. Search for **Nemotron Coding Agent**.
4. Install the extension.
5. Open a project folder and launch **Nemotron Agent** from the Activity Bar.
6. Configure your NVIDIA API key through the in-chat setup guide.

**Requirements:**
- Visual Studio Code 1.95 or newer.
- An NVIDIA API key with access to the selected model and endpoint.
- A trusted workspace for file editing, terminal commands, and Git write operations.
- Node.js 20 or newer when building the extension from source.

## Development & Quality

The repository includes development scripts for compiling, linting, testing, formatting, and packaging the extension.

```bash
npm install
npm run compile
npm run lint
npm test
```

Additional scripts include:

- `npm run watch`
- `npm run format`
- `npm run format:check`
- `npm run package`

The project can also be launched in a VS Code Extension Development Host using the F5 key.

## Project Notes

- Published as a Visual Studio Code extension under the publisher **rjryt**.
- Powered by NVIDIA Nemotron through an OpenAI-compatible API.
- Supports workspace-aware interactions and reviewable code modifications.
- Includes configurable approval controls for file, terminal, and Git operations.
- Distributed under the MIT License.
- The README documents a v0.3.0 development update; its listed changelog currently goes through v0.2.31.

## Links

- **VS Code Marketplace:** [Install Nemotron Coding Agent](https://marketplace.visualstudio.com/items?itemName=rjryt.nemotron-coding-agent)
- **GitHub Repository:** [RJRYT/vscode-coding-agent](https://github.com/RJRYT/vscode-coding-agent)
- **GitHub Releases:** [View Releases](https://github.com/RJRYT/vscode-coding-agent/releases)
- **Report Issues:** [GitHub Issues](https://github.com/RJRYT/vscode-coding-agent/issues)
- **License:** [MIT License](https://github.com/RJRYT/vscode-coding-agent/blob/main/LICENSE)