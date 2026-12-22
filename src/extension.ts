import * as vscode from 'vscode';
import { toCsv } from './csv';
import { fetchJiraRequirement } from './jira';
import { generateTestCases, testProviderConnection, ProviderConfig, GenerationOptions, TestCaseRow } from './provider';
import { getWebviewContent } from './webview';

interface HistoryEntry {
  jiraId: string;
  requirement: string;
  rows: TestCaseRow[];
  createdAt: string;
}

export function activate(context: vscode.ExtensionContext): void {
  const disposable = vscode.commands.registerCommand('localLLMTestGenBuddy.open', () => {
    const panel = vscode.window.createWebviewPanel(
      'localLLMTestGenBuddy',
      'LocalLLMTestGenBuddy',
      vscode.ViewColumn.One,
      { enableScripts: true, retainContextWhenHidden: true }
    );

    panel.webview.html = getWebviewContent();

    const sendHistory = async () => {
      const history = context.globalState.get<HistoryEntry[]>('testHistory', []);
      await panel.webview.postMessage({ type: 'history', history });
    };

    void sendHistory();

    panel.webview.onDidReceiveMessage(async (message: any) => {
      try {
        if (message.type === 'ready') {
          await sendHistory();
        } else if (message.type === 'testConnection') {
          const result = await testProviderConnection(message.config as ProviderConfig);
          await panel.webview.postMessage({ type: 'status', text: result });
        } else if (message.type === 'generate') {
          const rows = await generateTestCases(
            message.config as ProviderConfig,
            String(message.requirement ?? ''),
            String(message.jiraId ?? ''),
            message.options as GenerationOptions
          );
          await panel.webview.postMessage({ type: 'rows', rows });
        } else if (message.type === 'fetchJira') {
          const requirement = await fetchJiraRequirement(message.config, String(message.issueKey ?? '').trim());
          await panel.webview.postMessage({ type: 'jira', requirement });
        } else if (message.type === 'save') {
          const history = context.globalState.get<HistoryEntry[]>('testHistory', []);
          const entry: HistoryEntry = {
            jiraId: String(message.jiraId ?? ''),
            requirement: String(message.requirement ?? ''),
            rows: message.rows as TestCaseRow[],
            createdAt: new Date().toISOString()
          };
          await context.globalState.update('testHistory', [entry, ...history].slice(0, 50));
          await sendHistory();
          await panel.webview.postMessage({ type: 'status', text: 'Saved locally' });
        } else if (message.type === 'export') {
          const uri = await vscode.window.showSaveDialog({
            defaultUri: vscode.Uri.file('test-cases.csv'),
            filters: { 'CSV files': ['csv'] }
          });
          if (uri) {
            await vscode.workspace.fs.writeFile(uri, Buffer.from(toCsv(message.rows as TestCaseRow[]), 'utf8'));
            await panel.webview.postMessage({ type: 'status', text: 'CSV exported' });
          }
        }
      } catch (error) {
        const text = error instanceof Error ? error.message : String(error);
        await panel.webview.postMessage({ type: 'status', text });
      }
    });
  });

  context.subscriptions.push(disposable);
}

export function deactivate(): void {}
