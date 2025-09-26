export interface Dataset {
  id: string;
  name: string;
  description?: string;
  status: 'queued' | 'parsing' | 'embedding' | 'done' | 'error';
  doc_count: number;
  token_count: number;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  dataset_id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  details_json: Record<string, any>;
  created_at: string;
  finished_at?: string;
}

export interface Bot {
  id: string;
  wa_provider: 'twilio' | 'whatsapp-business' | 'meta';
  wa_number: string;
  dataset_id: string;
  status: 'active' | 'inactive' | 'error';
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  dataset_id: string;
  messages: ChatMessage[];
  options?: {
    temperature?: number;
    max_tokens?: number;
    use_rag?: boolean;
  };
}

export interface ChatSource {
  title: string;
  snippet: string;
  doc_id: string;
  page?: number;
}

export interface ChatResponse {
  message: string;
  sources?: ChatSource[];
}

export interface ApiKey {
  id: string;
  name: string;
  status: 'active' | 'inactive';
  created_at: string;
  last_used_at?: string;
  key?: string; // Only present when first created
}

export interface Webhook {
  id: string;
  provider: string;
  url: string;
  is_active: boolean;
  verification_secret: string;
  created_at: string;
  updated_at: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  channel: 'web' | 'whatsapp';
  message: string;
  dataset_id?: string;
  bot_id?: string;
  metadata?: Record<string, any>;
}

export interface DatasetStatus {
  queued: number;
  parsing: number;
  embedding: number;
  done: number;
  error: number;
}

export interface Organization {
  id: string;
  name: string;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  org_id: string;
  created_at: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
}