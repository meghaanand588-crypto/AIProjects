export interface JiraConfig {
  baseUrl: string;
  email: string;
  apiToken: string;
}

export interface JiraRequirement {
  id: string;
  summary: string;
  description: string;
}

function textFromAtlassian(value: unknown): string {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return '';
  const node = value as { text?: unknown; content?: unknown[] };
  if (typeof node.text === 'string') return node.text;
  if (Array.isArray(node.content)) return node.content.map(textFromAtlassian).join('\n');
  return '';
}

export async function fetchJiraRequirement(config: JiraConfig, issueKey: string): Promise<JiraRequirement> {
  const issue = encodeURIComponent(issueKey.trim());
  const baseUrl = config.baseUrl.replace(/\/$/, '');
  const token = Buffer.from(`${config.email}:${config.apiToken}`).toString('base64');
  const response = await fetch(`${baseUrl}/rest/api/3/issue/${issue}`, {
    headers: { Authorization: `Basic ${token}`, Accept: 'application/json' }
  });
  if (!response.ok) {
    throw new Error(`Jira fetch failed: ${response.status} ${response.statusText}`);
  }
  const data = await response.json() as any;
  return {
    id: String(data.key ?? issueKey),
    summary: String(data.fields?.summary ?? ''),
    description: textFromAtlassian(data.fields?.description)
  };
}
