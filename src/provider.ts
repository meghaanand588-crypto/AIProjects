export type ProviderId = 'ollama' | 'lmstudio' | 'groq' | 'openai' | 'claude' | 'gemini';

export interface ProviderConfig {
  provider: ProviderId;
  apiKey?: string;
  baseUrl?: string;
  model?: string;
}

export interface TestCaseRow {
  testId: string;
  summary: string;
  preconditions: string;
  steps: string;
  expectedResult: string;
  priority: string;
  type: string;
}

export interface GenerationOptions {
  coverage: 'both' | 'functional' | 'non-functional';
  testCount: number;
  style: 'detailed' | 'concise';
  includeEdgeCases: boolean;
}

export const PROVIDER_DEFAULTS: Record<ProviderId, { baseUrl: string; model: string }> = {
  ollama: { baseUrl: 'http://localhost:11434', model: 'llama3.2' },
  lmstudio: { baseUrl: 'http://localhost:1234/v1', model: 'local-model' },
  groq: { baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile' },
  openai: { baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  claude: { baseUrl: 'https://api.anthropic.com/v1', model: 'claude-3-5-sonnet-latest' },
  gemini: { baseUrl: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-1.5-flash' }
};

function headers(config: ProviderConfig): Record<string, string> {
  const result: Record<string, string> = { 'Content-Type': 'application/json' };
  if (config.apiKey) {
    if (config.provider === 'claude') {
      result['x-api-key'] = config.apiKey;
      result['anthropic-version'] = '2023-06-01';
    } else if (config.provider === 'gemini') {
      result['x-goog-api-key'] = config.apiKey;
    } else {
      result.Authorization = `Bearer ${config.apiKey}`;
    }
  }
  return result;
}

export function buildPrompt(requirement: string, jiraId: string, options: GenerationOptions): string {
  return `Generate test cases for this requirement.\nJira ID: ${jiraId || 'Not provided'}\nRequirement: ${requirement}\nCoverage: ${options.coverage}\nMaximum test count: ${options.testCount}\nStyle: ${options.style}\nInclude edge cases: ${options.includeEdgeCases ? 'yes' : 'no'}\nReturn valid JSON only as an array of objects with exactly these keys: testId, summary, preconditions, steps, expectedResult, priority, type. Use step numbers in steps and put functional or non-functional in type.`;
}

export function parseTestCases(raw: string): TestCaseRow[] {
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf(']');
  const jsonText = start >= 0 && end >= start ? raw.slice(start, end + 1) : raw;
  const parsed = JSON.parse(jsonText);
  if (!Array.isArray(parsed)) {
    throw new Error('The provider did not return a test-case array.');
  }
  return parsed.map((item, index) => ({
    testId: String(item.testId ?? `TC-${index + 1}`),
    summary: String(item.summary ?? ''),
    preconditions: String(item.preconditions ?? ''),
    steps: String(item.steps ?? ''),
    expectedResult: String(item.expectedResult ?? ''),
    priority: String(item.priority ?? 'Medium'),
    type: String(item.type ?? 'Functional')
  }));
}

export async function testProviderConnection(config: ProviderConfig): Promise<string> {
  const defaults = PROVIDER_DEFAULTS[config.provider];
  const baseUrl = config.baseUrl || defaults.baseUrl;
  let url: string;

  if (config.provider === 'ollama') {
    url = `${baseUrl.replace(/\/$/, '')}/api/tags`;
  } else if (config.provider === 'lmstudio') {
    url = `${baseUrl.replace(/\/$/, '')}/models`;
  } else if (config.provider === 'claude') {
    url = `${baseUrl.replace(/\/$/, '')}/models`;
  } else if (config.provider === 'gemini') {
    url = `${baseUrl.replace(/\/$/, '')}/models`;
  } else {
    url = `${baseUrl.replace(/\/$/, '')}/models`;
  }

  const response = await fetch(url, { method: 'GET', headers: headers(config) });
  if (!response.ok) {
    throw new Error(`Connection failed: ${response.status} ${response.statusText}`);
  }
  return 'Connection successful';
}

export async function generateTestCases(config: ProviderConfig, requirement: string, jiraId: string, options: GenerationOptions): Promise<TestCaseRow[]> {
  const defaults = PROVIDER_DEFAULTS[config.provider];
  const baseUrl = (config.baseUrl || defaults.baseUrl).replace(/\/$/, '');
  const model = config.model || defaults.model;
  const prompt = buildPrompt(requirement, jiraId, options);
  let response: Response;

  if (config.provider === 'ollama') {
    response = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST', headers: headers(config),
      body: JSON.stringify({ model, prompt, stream: false, format: 'json' })
    });
  } else if (config.provider === 'claude') {
    response = await fetch(`${baseUrl}/messages`, {
      method: 'POST', headers: headers(config),
      body: JSON.stringify({ model, max_tokens: 6000, messages: [{ role: 'user', content: prompt }] })
    });
  } else if (config.provider === 'gemini') {
    response = await fetch(`${baseUrl}/models/${model}:generateContent`, {
      method: 'POST', headers: headers(config),
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
  } else {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST', headers: headers(config),
      body: JSON.stringify({ model, messages: [{ role: 'system', content: 'You are a QA test-case generator.' }, { role: 'user', content: prompt }], temperature: 0.2 })
    });
  }

  if (!response.ok) {
    throw new Error(`Generation failed: ${response.status} ${response.statusText}`);
  }
  const data = await response.json() as any;

  if (config.provider === 'ollama') {
    return parseTestCases(String(data.response ?? '[]'));
  }
  if (config.provider === 'claude') {
    return parseTestCases(String(data.content?.[0]?.text ?? '[]'));
  }
  if (config.provider === 'gemini') {
    return parseTestCases(String(data.candidates?.[0]?.content?.parts?.[0]?.text ?? '[]'));
  }
  return parseTestCases(String(data.choices?.[0]?.message?.content ?? '[]'));
}
