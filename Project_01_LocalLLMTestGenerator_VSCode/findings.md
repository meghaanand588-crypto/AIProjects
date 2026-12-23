# Findings

## Workspace Discovery
- The workspace initially contained only the `design/` directory.
- No existing application source or repository conventions were present.
- The design asset is `design/LocalLLMTestGen.jpg`.

## Product Discovery
- Product name: LocalLLMTestGenBuddy.
- Primary users: QE engineers.
- Inputs: Jira ID and requirement text.
- Output: tabular functional and non-functional test cases.
- The design shows history, requirement input, test output, provider settings, Save, and Test Connection controls.

## Provider Decisions
- MVP providers: Ollama, LM Studio, Groq, OpenAI, Claude, and Gemini.
- Groq is supported; Grok/xAI is not a separate MVP provider.
- Ollama and LM Studio use fixed local defaults.
- Cloud providers use fixed endpoint defaults with API key and model configuration.

## Jira Decisions
- Support manual Jira ID/reference entry.
- Support Jira Cloud issue retrieval.
- Jira Cloud uses email/username and Atlassian API token authentication.

## Output and Persistence Decisions
- Table columns: Test ID, Summary, Preconditions, Steps, Expected Result, Priority, and Type.
- Generated rows must be editable and deletable at the UI level.
- CSV export is required.
- Settings and history persist locally across VS Code restarts.
- Generated output is documentation only.
- Executable test framework generation and direct Jira publishing are out of MVP scope.

## Constraints
- No scripts or implementation should have been added before discovery approval.
- The extension must remain provider-independent through a shared provider contract.
- Credentials entered by the user must not be committed to source control.
