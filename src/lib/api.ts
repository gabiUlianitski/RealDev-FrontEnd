// Local API Client for RealDev
// Replaces Supabase client for local PostgreSQL backend

import { API_URL } from '@/config/api';

// Token management
let accessToken: string | null = localStorage.getItem('access_token');

export function setAccessToken(token: string | null) {
  accessToken = token;
  if (token) {
    localStorage.setItem('access_token', token);
  } else {
    localStorage.removeItem('access_token');
  }
}

export function getAccessToken(): string | null {
  return accessToken;
}

// API request helper
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T | null; error: Error | null }> {
  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      ...options.headers,
    };

    // Add timeout to prevent hanging
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
      return { data: null, error: new Error(errorData.error || 'Request failed') };
    }

    const data = await response.json();
    return { data, error: null };
  } catch (error) {
    return { data: null, error: error as Error };
  }
}

// Auth API
export const auth = {
  async signUp(email: string, password: string, metadata?: {
    name?: string;
    company_name?: string;
    phone?: string;
    role?: string;
  }) {
    const result = await apiRequest<{
      user: { id: string; email: string };
      profile: any;
      role: string;
      access_token: string;
    }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, ...metadata }),
    });

    if (result.data?.access_token) {
      setAccessToken(result.data.access_token);
    }

    return result;
  },

  async signIn(email: string, password: string) {
    const result = await apiRequest<{
      user: { id: string; email: string };
      profile: any;
      role: string;
      access_token: string;
    }>('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (result.data?.access_token) {
      setAccessToken(result.data.access_token);
    }

    return result;
  },

  async signOut() {
    setAccessToken(null);
    await apiRequest('/auth/signout', { method: 'POST' });
  },

  async getSession() {
    if (!accessToken) {
      return { data: null, error: null };
    }

    return await apiRequest<{
      user: { id: string; email: string } | null;
      profile: any;
      role: string | null;
    }>('/auth/me');
  },
};

// Projects API
export const projects = {
  async list() {
    return await apiRequest<any[]>('/projects');
  },

  async get(id: string) {
    return await apiRequest<any>(`/projects/${id}`);
  },

  async create(project: any) {
    return await apiRequest<any>('/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    });
  },

  async update(id: string, updates: any) {
    return await apiRequest<any>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async delete(id: string) {
    return await apiRequest<void>(`/projects/${id}`, { method: 'DELETE' });
  },
};

// Project Capital Stack API
export const projectCapitalStack = {
  async listByProject(projectId: string) {
    return await apiRequest<any[]>(`/project-capital-stack/project/${projectId}`);
  },

  async create(entry: any) {
    return await apiRequest<any>('/project-capital-stack', {
      method: 'POST',
      body: JSON.stringify(entry),
    });
  },

  async update(id: string, updates: any) {
    return await apiRequest<any>(`/project-capital-stack/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async delete(id: string) {
    return await apiRequest<void>(`/project-capital-stack/${id}`, { method: 'DELETE' });
  },
};

// Project Financial Model API
export const projectFinancialModel = {
  async get(projectId: string) {
    return await apiRequest<any>(`/project-financial-model/${projectId}`);
  },

  async update(projectId: string, data: any) {
    return await apiRequest<any>(`/project-financial-model/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async calculate(projectId: string, scenario?: any) {
    return await apiRequest<any>(`/project-financial-model/${projectId}/calculate`, {
      method: 'POST',
      body: JSON.stringify(scenario || {}),
    });
  },
};

// Project Units API
export const projectUnits = {
  async list(projectId: string) {
    return await apiRequest<any[]>(`/project-units/${projectId}`);
  },

  async get(projectId: string, unitId: string) {
    return await apiRequest<any>(`/project-units/${projectId}/units/${unitId}`);
  },

  async create(projectId: string, unit: any) {
    return await apiRequest<any>(`/project-units/${projectId}`, {
      method: 'POST',
      body: JSON.stringify(unit),
    });
  },

  async update(projectId: string, unitId: string, updates: any) {
    return await apiRequest<any>(`/project-units/${projectId}/units/${unitId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async delete(projectId: string, unitId: string) {
    return await apiRequest<void>(`/project-units/${projectId}/units/${unitId}`, {
      method: 'DELETE',
    });
  },

  async bulkImport(projectId: string, units: any[]) {
    return await apiRequest<any>(`/project-units/${projectId}/bulk-import`, {
      method: 'POST',
      body: JSON.stringify({ units }),
    });
  },
};

// Units API
export const units = {
  async listByProject(projectId: string) {
    return await apiRequest<any[]>(`/projects/${projectId}/units`);
  },

  async create(projectId: string, unit: any) {
    return await apiRequest<any>(`/projects/${projectId}/units`, {
      method: 'POST',
      body: JSON.stringify(unit),
    });
  },

  async update(projectId: string, unitId: string, updates: any) {
    return await apiRequest<any>(`/projects/${projectId}/units/${unitId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async delete(projectId: string, unitId: string) {
    return await apiRequest<void>(`/projects/${projectId}/units/${unitId}`, {
      method: 'DELETE',
    });
  },
};

// Project Updates API
export const projectUpdates = {
  async listByProject(projectId: string) {
    return await apiRequest<any[]>(`/projects/${projectId}/updates`);
  },

  async create(projectId: string, update: any) {
    return await apiRequest<any>(`/projects/${projectId}/updates`, {
      method: 'POST',
      body: JSON.stringify(update),
    });
  },

  async update(projectId: string, updateId: string, updates: any) {
    return await apiRequest<any>(`/projects/${projectId}/updates/${updateId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async delete(projectId: string, updateId: string) {
    return await apiRequest<void>(`/projects/${projectId}/updates/${updateId}`, {
      method: 'DELETE',
    });
  },
};

// Investor Positions API
export const investorPositions = {
  async getMyPositions() {
    return await apiRequest<any[]>('/investor-positions/me');
  },

  async getMyProjects() {
    return await apiRequest<any[]>('/investor-positions/my-projects');
  },

  async getByProject(projectId: string) {
    return await apiRequest<any[]>(`/investor-positions/project/${projectId}`);
  },
};

// Broker Mandates API
export const brokerMandates = {
  async getMyMandates() {
    return await apiRequest<any[]>('/broker-mandates/me');
  },

  async getMyProjects() {
    return await apiRequest<any[]>('/broker-mandates/my-projects');
  },

  async getByProject(projectId: string) {
    return await apiRequest<any[]>(`/broker-mandates/project/${projectId}`);
  },
};

// Stats API
export const stats = {
  async getDashboard() {
    return await apiRequest<any>('/stats/dashboard');
  },
};

// Admin API
export const admin = {
  async getUsers() {
    return await apiRequest<any[]>('/admin/users');
  },

  async getUser(id: string) {
    return await apiRequest<any>(`/admin/users/${id}`);
  },

  async updateUser(id: string, updates: any) {
    return await apiRequest<any>(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async deleteUser(id: string) {
    return await apiRequest<void>(`/admin/users/${id}`, { method: 'DELETE' });
  },

  async getProjects() {
    return await apiRequest<any[]>('/admin/projects');
  },
};

// Marketplace API
export const marketplace = {
  async getMyInvestments() {
    return await apiRequest<any[]>('/marketplace/my-investments');
  },

  async getAllInvestors() {
    return await apiRequest<any[]>('/marketplace/investors');
  },

  async getAllBrokers() {
    return await apiRequest<any[]>('/marketplace/brokers');
  },

  async getAllDevelopers() {
    return await apiRequest<any[]>('/marketplace/developers');
  },

  async getNotifications() {
    return await apiRequest<any[]>('/marketplace/notifications');
  },

  async sendMessage(recipientId: string, subject: string, message: string, threadId?: string, parentId?: string) {
    return await apiRequest<any>('/marketplace/messages', {
      method: 'POST',
      body: JSON.stringify({ 
        recipient_id: recipientId, 
        subject, 
        message,
        thread_id: threadId,
        parent_id: parentId
      }),
    });
  },

  async getMessages() {
    return await apiRequest<any[]>('/marketplace/messages');
  },

  async getThreadMessages(threadId: string) {
    return await apiRequest<any[]>(`/marketplace/messages/thread/${threadId}`);
  },

  async markMessageAsRead(messageId: string) {
    return await apiRequest<any>(`/marketplace/messages/${messageId}/read`, {
      method: 'PUT',
    });
  },

  async shareProject(recipientId: string, projectId: string, note?: string) {
    return await apiRequest<any>('/marketplace/share-project', {
      method: 'POST',
      body: JSON.stringify({ recipient_id: recipientId, project_id: projectId, note }),
    });
  },
};

export const gridImport = {
  // Parse file and get tabs/headers (step 1) - for wizard
  async parseFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = getAccessToken();
    const response = await fetch(`${API_URL}/grid-import/parse`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(errorData.error || 'Failed to parse file');
    }

    return await response.json();
  },

  // Parse specific sheet with header row (step 2-3) - for wizard
  async parseSheet(file: File, sheetName: string, headerRow: number = 0) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('sheetName', sheetName);
    formData.append('headerRow', headerRow.toString());
    
    const token = getAccessToken();
    const response = await fetch(`${API_URL}/grid-import/parse-sheet`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(errorData.error || 'Failed to parse sheet');
    }

    return await response.json();
  },

  // Import grid with user selections (final step) - for wizard
  async importGrid(
    file: File,
    tableName: string,
    projectId?: string,
    options?: {
      sheetName?: string;
      headerRow?: number;
      selectedColumns?: (number | string)[];
    }
  ) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('tableName', tableName);
    if (projectId) formData.append('projectId', projectId);
    if (options?.sheetName) formData.append('sheetName', options.sheetName);
    if (options?.headerRow !== undefined) formData.append('headerRow', options.headerRow.toString());
    if (options?.selectedColumns && options.selectedColumns.length > 0) {
      formData.append('selectedColumns', JSON.stringify(options.selectedColumns));
    }
    
    const token = getAccessToken();
    const response = await fetch(`${API_URL}/grid-import/import`, {
      method: 'POST',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = 'Failed to import grid';
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.details || errorMessage;
        console.error('Import error details:', errorData);
      } catch (e) {
        console.error('Failed to parse error response:', e);
        errorMessage = `Import failed: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    return await response.json();
  },

  // Old method - kept for backward compatibility but should use importGrid with wizard
  async importFromFile(file: File, tableName: string, projectId?: string) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('tableName', tableName);
    if (projectId) {
      formData.append('projectId', projectId);
    }

    const token = getAccessToken();
    try {
      const response = await fetch(`${API_URL}/grid-import/import`, {
        method: 'POST',
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: formData,
      });
      
      if (!response.ok) {
        let errorMessage = 'Import failed';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          if (response.status === 404) {
            errorMessage = 'Backend server not running or route not found. Please ensure the backend is running on port 3031.';
          } else {
            errorMessage = `Import failed: ${response.status} ${response.statusText}`;
          }
        }
        return { data: null, error: new Error(errorMessage) };
      }
      
      const data = await response.json();
      return { data, error: null };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  },

  async getGridData(tableName: string, projectId?: string) {
    const queryParams = projectId ? `?projectId=${projectId}` : '';
    return await apiRequest<any[]>(`/grid-import/${tableName}${queryParams}`);
  },

  async updateRow(tableName: string, rowId: string, updates: any) {
    return await apiRequest<any>(`/grid-import/${tableName}/${rowId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async insertRow(tableName: string, rowData: any) {
    return await apiRequest<any>(`/grid-import/${tableName}`, {
      method: 'POST',
      body: JSON.stringify(rowData),
    });
  },

  async deleteRow(tableName: string, rowId: string) {
    return await apiRequest<void>(`/grid-import/${tableName}/${rowId}`, { method: 'DELETE' });
  },

  async deleteTable(tableName: string) {
    return await apiRequest<{ success: boolean; message: string }>(`/grid-import/table/${tableName}`, {
      method: 'DELETE',
    });
  },
};

// AI Document Processing API
export const ai = {
  async parseDocument(file: File) {
    const formData = new FormData();
    formData.append('document', file);
    
    const token = getAccessToken();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout for AI

    try {
      const response = await fetch(`${API_URL}/ai/parse-document`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to parse document' }));
        throw new Error(errorData.error || 'Failed to parse document');
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  },

  async createProjectFromDocument(extractedData: any) {
    return await apiRequest<{ projectId: string; projectName: string }>('/ai/create-project-from-document', {
      method: 'POST',
      body: JSON.stringify({ extractedData }),
    });
  },

  async getStatus() {
    return await apiRequest<{ status: string; provider: string }>('/ai/status');
  },
};

// Export default API object
const api = {
  auth,
  projects,
  projectCapitalStack,
  projectFinancialModel,
  projectUnits,
  units,
  projectUpdates,
  investorPositions,
  brokerMandates,
  stats,
  admin,
  marketplace,
  gridImport,
  ai,
};

export default api;
