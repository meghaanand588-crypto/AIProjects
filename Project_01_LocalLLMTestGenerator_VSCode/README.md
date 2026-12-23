# LocalLLMTestGenBuddy

A VS Code extension that generates functional and non-functional test cases from Jira IDs or requirement text.

## Run

1. Run `npm install`.
2. Press `F5` or use **Run and Debug** with the `Run Extension` configuration.
3. Run `LocalLLMTestGenBuddy: Open Test Generator` from the Command Palette.

## Supported providers

- Ollama
- LM Studio
- Groq
- OpenAI
- Claude
- Gemini

## Features

- Jira Cloud fetching by issue key using username and API token.
- Manual Jira ID and requirement entry.
- Functional, non-functional, and edge-case test generation controls.
- Editable seven-column test-case table.
- Local history persistence.
- CSV export.
- Provider connection testing.

## Project Protocol Documents

- [task_plan.md](task_plan.md)
- [findings.md](findings.md)
- [progress.md](progress.md)
- [context.md](context.md)
