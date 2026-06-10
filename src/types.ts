/**
 * Core type definitions for xiaolongxia
 */

export interface AppConfig {
  name: string;
  version: string;
  environment: 'development' | 'production' | 'test';
}

export const DEFAULT_CONFIG: AppConfig = {
  name: 'xiaolongxia',
  version: '1.0.0',
  environment: 'development',
};
