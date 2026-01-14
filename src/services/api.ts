import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Equipment {
  id: number;
  country: string;
  type: string;
  destroyed: number;
  abandoned: number;
  captured: number;
  damaged: number;
  total: number;
  date: string;
}

export interface AllEquipment {
  id: number;
  country: string;
  type: string;
  destroyed: number;
  abandoned: number;
  captured: number;
  damaged: number;
  total: number;
}

export interface System {
  id: number;
  country: string;
  origin: string;
  system: string;
  status: string;
  url: string;
  date: string;
}

export interface AllSystem {
  id: number;
  country: string;
  system: string;
  destroyed: number;
  abandoned: number;
  captured: number;
  damaged: number;
  total: number;
}

export type Country = 'ukraine' | 'russia';
export type EquipmentType = string;
export type Status = 'destroyed' | 'captured' | 'abandoned' | 'damaged';

export interface EquipmentsRequest {
  types?: EquipmentType[];
  date?: [string, string];
}

export interface SystemsRequest {
  systems?: string[];
  status?: Status[];
  date?: [string, string];
}

export const apiService = {
  // Equipment endpoints
  async getEquipments(
    country: Country,
    filters?: EquipmentsRequest
  ): Promise<Equipment[]> {
    const response = await api.post<Equipment[]>(
      `/api/stats/equipments/${country}`,
      filters || {}
    );
    return response.data;
  },

  async getTotalEquipments(filters?: {
    country?: Country;
    types?: EquipmentType[];
  }): Promise<AllEquipment[]> {
    const response = await api.post<AllEquipment[]>(
      '/api/stats/equipments',
      filters || {}
    );
    return response.data;
  },

  async getEquipmentTypes(): Promise<Array<{ type: string }>> {
    const response = await api.get<Array<{ type: string }>>(
      '/api/stats/equipment-types'
    );
    return response.data;
  },

  // System endpoints
  async getSystems(
    country: Country,
    filters?: SystemsRequest
  ): Promise<System[]> {
    const response = await api.post<System[]>(
      `/api/stats/systems/${country}`,
      filters || {}
    );
    return response.data;
  },

  async getTotalSystems(filters?: {
    country?: Country;
    systems?: string[];
  }): Promise<AllSystem[]> {
    const response = await api.post<AllSystem[]>('/api/stats/systems', filters || {});
    return response.data;
  },

  async getSystemTypes(): Promise<Array<{ system: string }>> {
    const response = await api.get<Array<{ system: string }>>(
      '/api/stats/system-types'
    );
    return response.data;
  },

  // Health check
  async healthCheck(): Promise<{ status: string }> {
    const response = await api.get<{ status: string }>('/health');
    return response.data;
  },
};
