import { Platform } from 'react-native';

export interface MobileApiConfig {
  baseUrl: string;
  token?: string | null;
  companyId?: string | null;
  activeRole?: string | null;
}

// Android emulator maps 10.0.2.2 to host machine localhost
const DEFAULT_HOST = Platform.OS === 'android' ? 'http://10.0.2.2:5001' : 'http://localhost:5001';

let mobileConfig: MobileApiConfig = {
  baseUrl: DEFAULT_HOST,
  token: null,
  companyId: null,
  activeRole: null,
};

export function setMobileApiConfig(update: Partial<MobileApiConfig>) {
  mobileConfig = { ...mobileConfig, ...update };
}

export function getMobileApiConfig(): MobileApiConfig {
  return { ...mobileConfig };
}

export async function mobileApiRequest<T>(
  endpoint: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    headers?: Record<string, string>;
  } = {}
): Promise<{ success: boolean; data: T; error?: any }> {
  const url = `${mobileConfig.baseUrl}${endpoint}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (mobileConfig.token) {
    headers['Authorization'] = `Bearer ${mobileConfig.token}`;
  }
  if (mobileConfig.companyId) {
    headers['X-Company-Id'] = mobileConfig.companyId;
  }
  if (mobileConfig.activeRole) {
    headers['X-Active-Role'] = mobileConfig.activeRole;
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
    console.warn(`[Mobile API Client] Network failure at ${url}:`, err);
    return {
      success: false,
      data: null as any,
      error: { code: 'NETWORK_ERROR', message: 'Failed to connect to local API server' },
    };
  }
}
