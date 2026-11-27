export interface ApiConfig {
  baseUrl: string;
  token?: string | null;
  companyId?: string | null;
  activeRole?: string | null;
}

let clientConfig: ApiConfig = {
  baseUrl: (import.meta as any).env?.VITE_API_URL || 'http://localhost:5001',
  token: localStorage.getItem('techverse_token'),
  companyId: localStorage.getItem('techverse_company_id'),
  activeRole: localStorage.getItem('techverse_active_role'),
};

export function setApiClientConfig(configUpdate: Partial<ApiConfig>) {
  clientConfig = { ...clientConfig, ...configUpdate };
  if (configUpdate.token !== undefined) {
    if (configUpdate.token) {
      localStorage.setItem('techverse_token', configUpdate.token);
    } else {
      localStorage.removeItem('techverse_token');
    }
  }
  if (configUpdate.companyId !== undefined) {
    if (configUpdate.companyId) {
      localStorage.setItem('techverse_company_id', configUpdate.companyId);
    } else {
      localStorage.removeItem('techverse_company_id');
    }
  }
  if (configUpdate.activeRole !== undefined) {
    if (configUpdate.activeRole) {
      localStorage.setItem('techverse_active_role', configUpdate.activeRole);
    } else {
      localStorage.removeItem('techverse_active_role');
    }
  }
}

export function getApiClientConfig(): ApiConfig {
  return { ...clientConfig };
}

export async function apiRequest<T>(
  endpoint: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    headers?: Record<string, string>;
  } = {}
): Promise<{ success: boolean; data: T; error?: any }> {
  const url = `${clientConfig.baseUrl}${endpoint}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (clientConfig.token) {
    headers['Authorization'] = `Bearer ${clientConfig.token}`;
  }
  if (clientConfig.companyId) {
    headers['X-Company-Id'] = clientConfig.companyId;
  }
  if (clientConfig.activeRole) {
    headers['X-Active-Role'] = clientConfig.activeRole;
  }

  try {
    const res = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const json = await res.json();
    if (!res.ok) {
      return { success: false, data: null as any, error: json.error || json };
    }
    return json;
  } catch (err) {
    console.warn(`[API Client] Network failure at ${url}:`, err);
    return {
      success: false,
      data: null as any,
      error: { code: 'NETWORK_ERROR', message: 'Failed to connect to local API server' },
    };
  }
}
