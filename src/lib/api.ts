import { QueryClient } from '@tanstack/react-query';

const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: (failureCount, error: any) => {
        if (error?.status === 401) return false;
        return failureCount < 3;
      },
    },
  },
});

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const error = await response.text();
    throw new ApiError(response.status, error || response.statusText);
  }
  return response.json();
};

// Mock data for development
const mockDatasets = [
  {
    id: '1',
    name: 'Company Knowledge Base',
    description: 'Internal documentation, policies, and procedures',
    status: 'done',
    doc_count: 127,
    token_count: 45678,
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-01-20T15:45:00Z'
  },
  {
    id: '2',
    name: 'Product Documentation',
    description: 'Technical specifications and user guides',
    status: 'embedding',
    doc_count: 89,
    token_count: 32451,
    created_at: '2024-01-18T09:15:00Z',
    updated_at: '2024-01-22T11:20:00Z'
  },
  {
    id: '3',
    name: 'Customer Support FAQ',
    description: 'Frequently asked questions and troubleshooting guides',
    status: 'done',
    doc_count: 203,
    token_count: 78923,
    created_at: '2024-01-10T14:20:00Z',
    updated_at: '2024-01-25T16:30:00Z'
  },
  {
    id: '4',
    name: 'Legal Documents',
    description: 'Contracts, agreements, and compliance documentation',
    status: 'parsing',
    doc_count: 45,
    token_count: 18765,
    created_at: '2024-01-25T08:45:00Z',
    updated_at: '2024-01-25T08:45:00Z'
  },
  {
    id: '5',
    name: 'Research Papers',
    description: 'Academic papers and research findings',
    status: 'error',
    doc_count: 67,
    token_count: 0,
    created_at: '2024-01-22T13:10:00Z',
    updated_at: '2024-01-24T09:30:00Z'
  }
];

const mockApiKeys = [
  {
    id: '1',
    name: 'Production API',
    status: 'active',
    created_at: '2024-01-15T10:30:00Z',
    last_used_at: '2024-01-25T14:20:00Z',
    usage_count: 15423
  },
  {
    id: '2',
    name: 'Mobile App Integration',
    status: 'active',
    created_at: '2024-01-18T09:15:00Z',
    last_used_at: '2024-01-24T16:45:00Z',
    usage_count: 8934
  },
  {
    id: '3',
    name: 'Testing Environment',
    status: 'inactive',
    created_at: '2024-01-20T11:20:00Z',
    last_used_at: null,
    usage_count: 0
  }
];

const mockBots = [
  {
    id: '1',
    wa_provider: 'twilio',
    wa_number: '+1234567890',
    dataset_id: '1',
    dataset_name: 'Company Knowledge Base',
    status: 'active',
    messages_count: 1250,
    created_at: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    wa_provider: 'meta',
    wa_number: '+0987654321',
    dataset_id: '3',
    dataset_name: 'Customer Support FAQ',
    status: 'active',
    messages_count: 3421,
    created_at: '2024-01-18T09:15:00Z'
  }
];

const isDevelopment = !import.meta.env?.VITE_API_BASE_URL || import.meta.env?.VITE_API_BASE_URL.includes('localhost');

export const api = {
  // Auth
  login: async (email: string, password: string) => {
    if (isDevelopment) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { token: 'mock-token-123', user: { email, name: 'Admin User' } };
    }
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(response);
  },

  // Datasets
  getDatasets: async () => {
    if (isDevelopment) {
      await new Promise(resolve => setTimeout(resolve, 800));
      return mockDatasets;
    }
    const response = await fetch(`${API_BASE_URL}/datasets`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  getDataset: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/datasets/${id}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  createDataset: async (data: { name: string; description?: string }) => {
    if (isDevelopment) {
      await new Promise(resolve => setTimeout(resolve, 1200));
      const newDataset = {
        id: Date.now().toString(),
        name: data.name,
        description: data.description || '',
        status: 'queued',
        doc_count: 0,
        token_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      mockDatasets.unshift(newDataset);
      return newDataset;
    }
    const response = await fetch(`${API_BASE_URL}/datasets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },



  addUrl: async (datasetId: string, url: string) => {
    const response = await fetch(`${API_BASE_URL}/datasets/${datasetId}/ingest/url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ url }),
    });
    return handleResponse(response);
  },

  getDatasetStatus: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/datasets/${id}/status`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  deleteDataset: async (id: string) => {
    if (isDevelopment) {
      await new Promise(resolve => setTimeout(resolve, 800));
      const index = mockDatasets.findIndex(d => d.id === id);
      if (index !== -1) {
        mockDatasets.splice(index, 1);
      }
      return { success: true };
    }
    const response = await fetch(`${API_BASE_URL}/datasets/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  uploadFiles: async (datasetId: string, files: FileList) => {
    if (isDevelopment) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const dataset = mockDatasets.find(d => d.id === datasetId);
      if (dataset) {
        dataset.doc_count += files.length;
        dataset.token_count += files.length * Math.floor(Math.random() * 1000) + 500;
        dataset.status = 'parsing';
        setTimeout(() => {
          dataset.status = 'embedding';
          setTimeout(() => {
            dataset.status = 'done';
          }, 3000);
        }, 2000);
      }
      return { success: true, files_processed: files.length };
    }
    const formData = new FormData();
    Array.from(files).forEach(file => formData.append('files', file));
    
    const response = await fetch(`${API_BASE_URL}/datasets/${datasetId}/ingest`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: formData,
    });
    return handleResponse(response);
  },

  // Chat
  chat: async (data: any) => {
    if (isDevelopment) {
      await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
      const responses = [
        {
          message: "Based on the documents in your dataset, I can help you with that question. Here's what I found...",
          sources: [
            {
              title: "Company Policy Manual",
              snippet: "This section outlines the key procedures and guidelines...",
              page: 15
            },
            {
              title: "Employee Handbook",
              snippet: "Additional context about the topic you asked about...",
              page: 23
            }
          ]
        },
        {
          message: "I found several relevant documents that address your question. Let me summarize the key points...",
          sources: [
            {
              title: "Technical Documentation",
              snippet: "The implementation details show that...",
              page: 7
            }
          ]
        },
        {
          message: "That's an interesting question! According to the knowledge base, here's what I can tell you...",
          sources: [
            {
              title: "FAQ Document",
              snippet: "This is a commonly asked question with the following answer...",
              page: 3
            },
            {
              title: "User Guide",
              snippet: "Step-by-step instructions for this process...",
              page: 12
            }
          ]
        }
      ];
      return responses[Math.floor(Math.random() * responses.length)];
    }
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  // Bots
  getBots: async () => {
    if (isDevelopment) {
      await new Promise(resolve => setTimeout(resolve, 700));
      return mockBots;
    }
    const response = await fetch(`${API_BASE_URL}/bots`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  createBot: async (data: { wa_provider: string; wa_number: string; dataset_id: string }) => {
    if (isDevelopment) {
      await new Promise(resolve => setTimeout(resolve, 1200));
      const dataset = mockDatasets.find(d => d.id === data.dataset_id);
      const newBot = {
        id: Date.now().toString(),
        wa_provider: data.wa_provider,
        wa_number: data.wa_number,
        dataset_id: data.dataset_id,
        dataset_name: dataset?.name || 'Unknown Dataset',
        status: 'active',
        messages_count: 0,
        created_at: new Date().toISOString()
      };
      mockBots.unshift(newBot);
      return newBot;
    }
    const response = await fetch(`${API_BASE_URL}/bots`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  mapNumber: async (data: { wa_number: string; dataset_id: string }) => {
    const response = await fetch(`${API_BASE_URL}/bots/map-number`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  // API Keys
  getApiKeys: async () => {
    if (isDevelopment) {
      await new Promise(resolve => setTimeout(resolve, 600));
      return mockApiKeys;
    }
    const response = await fetch(`${API_BASE_URL}/apikeys`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  createApiKey: async (data: { name: string }) => {
    if (isDevelopment) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const newApiKey = {
        id: Date.now().toString(),
        name: data.name,
        status: 'active',
        created_at: new Date().toISOString(),
        last_used_at: null,
        usage_count: 0
      };
      mockApiKeys.unshift(newApiKey);
      return { 
        ...newApiKey,
        key: `ak_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`
      };
    }
    const response = await fetch(`${API_BASE_URL}/apikeys`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  deleteApiKey: async (id: string) => {
    if (isDevelopment) {
      await new Promise(resolve => setTimeout(resolve, 500));
      const index = mockApiKeys.findIndex(k => k.id === id);
      if (index !== -1) {
        mockApiKeys.splice(index, 1);
      }
      return { success: true };
    }
    const response = await fetch(`${API_BASE_URL}/apikeys/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  // Webhooks
  getWebhooks: async () => {
    const response = await fetch(`${API_BASE_URL}/webhooks`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  createWebhook: async (data: { provider: string; url: string }) => {
    const response = await fetch(`${API_BASE_URL}/webhooks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  testWebhook: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/webhooks/${id}/test`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },

  // Logs
  getLogs: async (params?: { channel?: string; level?: string; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.channel) searchParams.set('channel', params.channel);
    if (params?.level) searchParams.set('level', params.level);
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    
    const response = await fetch(`${API_BASE_URL}/logs?${searchParams}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse(response);
  },
};

export { ApiError };