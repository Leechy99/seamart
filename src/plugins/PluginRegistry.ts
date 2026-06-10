import { PlatformPlugin } from './platform-core/PlatformPlugin';

export class PluginRegistry {
  private plugins = new Map<string, PlatformPlugin>();

  register(plugin: PlatformPlugin): void {
    this.plugins.set(plugin.platform, plugin);
  }

  get(platform: string): PlatformPlugin | undefined {
    return this.plugins.get(platform);
  }

  list(): PlatformPlugin[] {
    return [...this.plugins.values()];
  }

  listConfigured(): PlatformPlugin[] {
    return this.list().filter(p => p.isConfigured());
  }
}

export const pluginRegistry = new PluginRegistry();
