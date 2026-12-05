import { BASE_URL } from '../constants/apiUrl';
import { tokenStorage } from '../redux/mmkvStorage';

type RequestOptions = {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  timeout?: number;
};

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(status: number, data: unknown, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    method: string,
    endpoint: string,
    data?: unknown,
    options: RequestOptions = {},
  ): Promise<T> {
    const { headers = {}, params, timeout = 30000 } = options;

    let url = `${this.baseUrl}${endpoint}`;

    // Append query parameters
    if (params) {
      const query = new URLSearchParams(
        Object.entries(params).map(([key, value]) => [key, String(value)]),
      ).toString();

      if (query) {
        url += `?${query}`;
      }
    }

    const isFormData = data instanceof FormData;

    // Retrieve access token
    const token = tokenStorage.getToken();

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        method,
        headers: {
          Accept: 'application/json',

          // Don't manually set Content-Type for FormData
          ...(isFormData ? {} : { 'Content-Type': 'application/json' }),

          // Automatically attach token
          ...(token ? { Authorization: `Bearer ${token}` } : {}),

          // Allow custom headers to override defaults
          ...headers,
        },
        body:
          data === undefined
            ? undefined
            : isFormData
            ? (data as FormData)
            : JSON.stringify(data),
        signal: controller.signal,
      });

      const responseText = await response.text();

      let responseData: unknown = null;

      if (responseText) {
        try {
          responseData = JSON.parse(responseText);
        } catch {
          responseData = responseText;
        }
      }

      if (!response.ok) {
        throw new ApiError(
          response.status,
          responseData,
          `Request failed with status ${response.status}`,
        );
      }

      return responseData as T;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timed out');
      }

      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  get<T>(endpoint: string, options?: RequestOptions) {
    return this.request<T>('GET', endpoint, undefined, options);
  }

  post<T>(endpoint: string, data?: unknown, options?: RequestOptions) {
    return this.request<T>('POST', endpoint, data, options);
  }

  put<T>(endpoint: string, data?: unknown, options?: RequestOptions) {
    return this.request<T>('PUT', endpoint, data, options);
  }

  patch<T>(endpoint: string, data?: unknown, options?: RequestOptions) {
    return this.request<T>('PATCH', endpoint, data, options);
  }

  delete<T>(endpoint: string, options?: RequestOptions) {
    return this.request<T>('DELETE', endpoint, undefined, options);
  }
}

const apiService = new ApiService(BASE_URL);

export default apiService;
