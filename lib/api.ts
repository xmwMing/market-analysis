import { GlobalProduct } from '@/types';
import { fetchTikTokProducts } from './tiktok-api';
import { cache } from './cache';

export const RAPIDAPI_KEY = '9eb7fd9336msh0a8b21f1578ecd0p17a7aejsn7fd79d6f14cb';
export const RAPIDAPI_HOST = 'real-time-amazon-data.p.rapidapi.com';

// Amazon 类目
export const AMAZON_CATEGORIES = [
  { id: 'Home & Kitchen', name: '家居厨房 (Home & Kitchen)', icon: '🏠' },
  { id: 'Beauty & Personal Care', name: '美妆个护 (Beauty)', icon: '💄' },
  { id: 'Pet Supplies', name: '宠物用品 (Pet Supplies)', icon: '🐶' },
  { id: 'Electronics', name: '电子产品 (Electronics)', icon: '💻' },
  { id: 'Toys & Games', name: '玩具游戏 (Toys)', icon: '🧸' },
  { id: 'Sports & Outdoors', name: '运动户外 (Sports)', icon: '⚽' },
  { id: 'Arts, Crafts & Sewing', name: '工艺用品 (Arts & Crafts)', icon: '🎨' },
  { id: 'Grocery & Gourmet Food', name: '农副食品 (Grocery)', icon: '🌾' },
];

// TikTok 类目 (更偏向时尚/美妆/快消)
export const TIKTOK_CATEGORIES = [
  { id: 'Womenswear', name: '女装 (Womenswear)', icon: '👗' },
  { id: 'Beauty & Personal Care', name: '美妆护肤 (Beauty)', icon: '💄' },
  { id: 'Phone & Electronics', name: '手机数码 (Phone)', icon: '📱' },
  { id: 'Home Supplies', name: '居家百货 (Home)', icon: '🏠' },
  { id: 'Kitchenware', name: '厨房用品 (Kitchen)', icon: '🍳' },
  { id: 'Food & Beverages', name: '食品饮料 (Food)', icon: '🥤' },
];

export async function fetchCategoryData(
  category: string, 
  type: 'MOVERS_AND_SHAKERS' | 'NEW_RELEASES' | 'BEST_SELLERS' = 'BEST_SELLERS',
  platform: 'AMAZON' | 'TIKTOK' = 'AMAZON'
): Promise<GlobalProduct[]> {
  
  // 1. 检查缓存 (Cache Check)
  const cachedData = cache.get(platform, category, type);
  if (cachedData) {
    console.log(`[API] Returning cached data for ${platform} - ${category}`);
    return cachedData;
  }

  // 2. TikTok 分支 (如果缓存未命中)
  if (platform === 'TIKTOK') {
    const data = await fetchTikTokProducts(category);
    // 写入缓存
    cache.set(platform, category, type, data);
    return data;
  }

  // 3. Amazon 分支 (如果缓存未命中)
  let query = category;
  let sort_by = 'RELEVANCE';

  if (type === 'NEW_RELEASES') {
    query = `New Releases in ${category}`;
    sort_by = 'NEWEST'; 
  } else if (type === 'MOVERS_AND_SHAKERS') {
    query = `Trending ${category}`;
    sort_by = 'RELEVANCE';
  } else {
    query = `Best Sellers in ${category}`;
    sort_by = 'REVIEWS';
  }

  const url = `https://${RAPIDAPI_HOST}/search?query=${encodeURIComponent(query)}&country=US&sort_by=${sort_by}&page=1`;
  
  const options = {
    method: 'GET',
    headers: {
      'x-rapidapi-key': RAPIDAPI_KEY,
      'x-rapidapi-host': RAPIDAPI_HOST
    }
  };

  try {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    
    let rawProducts = [];
    if (data.data && Array.isArray(data.data.products)) {
      rawProducts = data.data.products;
    } else if (data.data && Array.isArray(data.data)) {
      rawProducts = data.data;
    } else if (data.products) {
      rawProducts = data.products;
    }

    // Map to GlobalProduct
    const results = rawProducts.slice(0, 50).map((p: any, idx: number) => {
      const isPrime = p.is_prime || p.delivery?.includes('Amazon') || false;
      const reviewCount = p.product_num_ratings || p.reviews_count || 0;
      
      return {
        id: p.asin || p.product_id || `amz-${idx}`,
        platform: 'AMAZON',
        title: p.product_title || p.title || 'Unknown Product',
        image: p.product_photo || p.thumbnail || '',
        price: p.product_price || p.price || 'Currently Unavailable',
        link: p.product_url || `https://www.amazon.com/dp/${p.asin}`,
        
        primaryMetric: {
          label: '评论数',
          value: reviewCount,
          type: 'REVIEW_COUNT',
          color: reviewCount < 100 ? 'green' : reviewCount > 5000 ? 'red' : 'gray'
        },
        
        secondaryMetric: {
          label: '评分',
          value: p.product_star_rating || p.rating || '0'
        },

        tags: isPrime ? ['Prime (FBA)'] : ['FBM'],
        rank: p.rank
      };
    });

    // 写入缓存
    cache.set(platform, category, type, results);
    return results;

  } catch (error) {
    console.error("Failed to fetch Amazon data:", error);
    return []; 
  }
}
