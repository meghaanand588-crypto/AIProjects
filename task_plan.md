# Task Plan

## Status
Discovery complete. The MVP implementation is complete and ready for VS Code Extension Development Host testing.

## Phases
- [x] Phase 0: Initialization
- [x] Phase 1: Discovery interview
- [x] Phase 2: Requirements and scope alignment
- [x] Phase 3: Architecture and implementation blueprint
- [x] Phase 4: Approval and handoff
- [x] MVP implementation

## Product Goal
Build LocalLLMTestGenBuddy, a VS Code extension that generates functional and non-functional test cases from Jira IDs or requirement text.

## MVP Scope
- Providers: Ollama, LM Studio, Groq, OpenAI, Claude, and Gemini.
- Jira: manual Jira ID/reference entry and Jira Cloud issue retrieval.
- Jira Cloud authentication: email/username and Atlassian API token.
- Output columns: Test ID, Summary, Preconditions, Steps, Expected Result, Priority, and Type.
- Controls: coverage, test count, style, and edge-case inclusion.
- Editable table with local history and CSV export.
- Provider settings and test history persist across VS Code restarts.
- Documentation-only test cases; no executable test framework generation or Jira publishing.

## Implementation Checklist
- [x] Scaffold the VS Code extension.
- [x] Create the provider configuration and adapter abstraction.
- [x] Implement Ollama, LM Studio, Groq, OpenAI, Claude, and Gemini generation flows.
- [x] Implement Jira Cloud retrieval and manual Jira ID support.
- [x] Build the webview and editable test-case table.
- [x] Persist history and settings behavior.
- [x] Implement CSV export.
- [x] Add focused parser and CSV tests.

## Verification Checklist
- [x] TypeScript extension compiles.
- [x] VS Code diagnostics report no source errors.
- [x] Prompt and parser tests pass.
- [x] CSV escaping tests pass.
- [ ] Live Ollama/LM Studio/provider connection testing.
- [ ] Live Jira Cloud retrieval testing.
- [ ] End-to-end CSV export testing in the Extension Development Host.

## Run
Press `F5` and select **Run Extension**, or run the extension-development host from the project terminal. Then run **LocalLLMTestGenBuddy: Open Test Generator** from the Command Palette.
