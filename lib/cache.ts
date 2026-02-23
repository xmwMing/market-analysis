const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

interface CacheItem {
  data: any;
  timestamp: number;
}

class SimpleCache {
  private cache: Map<string, CacheItem> = new Map();

  // 生成缓存 Key
  private generateKey(platform: string, category: string, type: string): string {
    return `${platform}-${category}-${type}`;
  }

  // 获取缓存
  get(platform: string, category: string, type: string): any | null {
    const key = this.generateKey(platform, category, type);
    const item = this.cache.get(key);

    if (!item) return null;

    // 检查是否过期
    if (Date.now() - item.timestamp > CACHE_DURATION) {
      console.log(`[Cache] Key ${key} expired.`);
      this.cache.delete(key);
      return null;
    }

    console.log(`[Cache] HIT for key: ${key}`);
    return item.data;
  }

  // 设置缓存
  set(platform: string, category: string, type: string, data: any): void {
    const key = this.generateKey(platform, category, type);
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
    console.log(`[Cache] SET for key: ${key}`);
  }

  // 手动清除所有缓存 (可选)
  clear(): void {
    this.cache.clear();
    console.log("[Cache] Cleared all.");
  }
}

export const cache = new SimpleCache();
