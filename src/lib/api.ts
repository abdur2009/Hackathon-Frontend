const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000/api';

class ApiService {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    console.log('API Request:', { url, headers: config.headers });

    const response = await fetch(url, config);
    
    console.log('API Response:', { status: response.status, ok: response.ok });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      console.error('API Error:', error);
      throw new Error(error.error || 'Request failed');
    }

    const data = await response.json();
    console.log('API Data:', data);
    return data;
  }

  // Auth endpoints
  async register(userData: {
    email: string;
    password: string;
    fullName: string;
    dateOfBirth?: string;
    bloodGroup?: string;
    allergies?: string[];
    chronicConditions?: string[];
    emergencyContact?: string;
  }) {
    const response = await this.request<{
      message: string;
      token: string;
      user: any;
    }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    this.setToken(response.token);
    return response;
  }

  async login(email: string, password: string) {
    const response = await this.request<{
      message: string;
      token: string;
      user: any;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    this.setToken(response.token);
    return response;
  }

  async getProfile() {
    return this.request<{ user: any }>('/auth/profile');
  }

  async updateProfile(userData: any) {
    return this.request<{ message: string; user: any }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  // Chat endpoints
  async createChat(title?: string) {
    return this.request<{
      message: string;
      chat: any;
    }>('/chat', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  }

  async getChats(page = 1, limit = 10) {
    console.log('API: Getting chats with token:', this.token ? 'present' : 'missing');
    return this.request<{
      chats: any[];
      totalPages: number;
      currentPage: number;
      total: number;
    }>(`/chat?page=${page}&limit=${limit}`);
  }

  async getChat(chatId: string) {
    return this.request<{ chat: any }>(`/chat/${chatId}`);
  }

  async sendMessage(chatId: string, content: string) {
    return this.request<{
      message: string;
      userMessage: any;
      aiMessage: any;
    }>(`/chat/${chatId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    });
  }

  async updateChat(chatId: string, title: string) {
    console.log('API: Updating chat:', { chatId, title });
    return this.request<{ message: string; chat: any }>(`/chat/${chatId}`, {
      method: 'PUT',
      body: JSON.stringify({ title }),
    });
  }

  async deleteChat(chatId: string) {
    return this.request<{ message: string }>(`/chat/${chatId}`, {
      method: 'DELETE',
    });
  }

  async analyzeReport(reportId: string) {
    return this.request<{
      message: string;
      analysis: any;
    }>(`/chat/analyze-report/${reportId}`, {
      method: 'POST',
    });
  }

  // Report endpoints
  async uploadReport(formData: FormData) {
    const response = await fetch(`${API_BASE_URL}/reports/upload`, {
      method: 'POST',
      headers: {
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || 'Upload failed');
    }

    return response.json();
  }

  async getReports(page = 1, limit = 10, reportType?: string) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(reportType && { reportType }),
    });
    
    return this.request<{
      reports: any[];
      totalPages: number;
      currentPage: number;
      total: number;
    }>(`/reports?${params}`);
  }

  async getReport(reportId: string) {
    return this.request<{ report: any }>(`/reports/${reportId}`);
  }

  async updateReport(reportId: string, reportData: any) {
    return this.request<{ message: string; report: any }>(`/reports/${reportId}`, {
      method: 'PUT',
      body: JSON.stringify(reportData),
    });
  }

  async deleteReport(reportId: string) {
    return this.request<{ message: string }>(`/reports/${reportId}`, {
      method: 'DELETE',
    });
  }

  // Vitals endpoints
  async addVitals(vitalsData: {
    vitalDate: string;
    bloodPressureSystolic?: number;
    bloodPressureDiastolic?: number;
    bloodSugar?: number;
    weight?: number;
    temperature?: number;
    heartRate?: number;
    notes?: string;
  }) {
    return this.request<{
      message: string;
      vitals: any;
    }>('/vitals', {
      method: 'POST',
      body: JSON.stringify(vitalsData),
    });
  }

  async getVitals(page = 1, limit = 10, startDate?: string, endDate?: string) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(startDate && { startDate }),
      ...(endDate && { endDate }),
    });
    
    return this.request<{
      vitals: any[];
      totalPages: number;
      currentPage: number;
      total: number;
    }>(`/vitals?${params}`);
  }

  async getVital(vitalId: string) {
    return this.request<{ vital: any }>(`/vitals/${vitalId}`);
  }

  async updateVitals(vitalId: string, vitalsData: any) {
    return this.request<{ message: string; vital: any }>(`/vitals/${vitalId}`, {
      method: 'PUT',
      body: JSON.stringify(vitalsData),
    });
  }

  async deleteVitals(vitalId: string) {
    return this.request<{ message: string }>(`/vitals/${vitalId}`, {
      method: 'DELETE',
    });
  }

  async getVitalsStats(days = 30) {
    return this.request<{ stats: any }>(`/vitals/stats?days=${days}`);
  }
}

export const apiService = new ApiService();
