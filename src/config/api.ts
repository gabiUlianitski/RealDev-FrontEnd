// API Configuration
// Reads from environment variables with fallback defaults

const getApiUrl = (): string => {
  // Vite uses import.meta.env for environment variables
  // Variables must be prefixed with VITE_ to be exposed to the client
  const envUrl = import.meta.env.VITE_API_URL;
  
  if (envUrl) {
    return envUrl;
  }
  
  // Fallback to default development URL
  const protocol = import.meta.env.VITE_API_PROTOCOL || 'http';
  const host = import.meta.env.VITE_API_HOST || 'localhost';
  const port = import.meta.env.VITE_API_PORT || '3031';
  const basePath = import.meta.env.VITE_API_BASE_PATH || '/api';
  
  return `${protocol}://${host}:${port}${basePath}`;
};

export const API_CONFIG = {
  url: getApiUrl(),
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || '10000', 10),
} as const;

// Export for convenience
export const API_URL = API_CONFIG.url;
