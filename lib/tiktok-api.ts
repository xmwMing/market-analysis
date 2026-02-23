import { GlobalProduct } from '@/types';

const RAPIDAPI_KEY = '9eb7fd9336msh0a8b21f1578ecd0p17a7aejsn7fd79d6f14cb';
const HOST = 'tiktok-shop2.p.rapidapi.com';

export async function fetchTikTokProducts(keyword: string): Promise<GlobalProduct[]> {
  
  // 正确的接口地址
  const url = `https://${HOST}/api/v1/shop/search?keyword=${encodeURIComponent(keyword)}&region=US&count=20`;
  
  console.log(`[TikTok API] Requesting: ${url}`);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-key': RAPIDAPI_KEY,
        'x-rapidapi-host': HOST
      }
    });

    if (!response.ok) {
      console.error(`[TikTok API] Error: ${response.status} ${response.statusText}`);
      const errorText = await response.text();
      console.error("Error details:", errorText);
      return getMockTikTokData(keyword);
    }

    const data = await response.json();
    console.log("[TikTok API] Success! Full Response:", JSON.stringify(data).slice(0, 500)); // 打印前500字符

    // 解析数据 - 根据实际返回结构调整
    // 关键字段: e_com_items
    let items = [];
    if (data.e_com_items) items = data.e_com_items;
    else if (data.data && Array.isArray(data.data.products)) items = data.data.products;
    else if (data.data && Array.isArray(data.data)) items = data.data;
    else if (data.products) items = data.products;

    console.log("[TikTok API] Parsed Items Count:", items.length);

    if (items.length === 0) {
      console.warn("[TikTok API] No products found in response.");
      return getMockTikTokData(keyword);
    }

    return mapToGlobalProducts(items);

  } catch (error) {
    console.error("[TikTok API] Fetch Exception:", error);
    return getMockTikTokData(keyword);
  }
}

// 数据映射函数 - 根据实际字段名调整
function mapToGlobalProducts(items: any[]): GlobalProduct[] {
  return items.slice(0, 20).map((item: any, idx: number) => {
    // 数据在 product_info 里面
    const pInfo = item.product_info || item;
    
    // 尝试获取销量字段
    const sales = item.sold_count || item.sales_volume || item.sold || item.total_sold || 0;
    
    return {
      id: pInfo.product_id || item.id || `tk-${idx}`,
      platform: 'TIKTOK',
      title: pInfo.title || item.name || 'Unknown Product',
      image: pInfo.cover || pInfo.image || 'https://placehold.co/400x400/e1e1e1/666666?text=No+Image',
      price: item.price?.min_price || item.price || item.format_price || 'See Link',
      link: pInfo.link || `https://shop.tiktok.com/view/product/${pInfo.product_id}`,
      
      primaryMetric: {
        label: '已售',
        value: typeof sales === 'string' ? parseInt(sales.replace(/[^0-9]/g, '')) : sales,
        type: 'SALES_COUNT',
        color: sales > 1000 ? 'red' : 'green'
      },
      
      secondaryMetric: {
        label: '店铺评分',
        value: item.shop_rating || item.rating || 'New Shop'
      },

      tags: item.tags || ['热卖'],
      rank: idx + 1
    };
  });
}

// Mock 数据 (保底用)
function getMockTikTokData(keyword: string): GlobalProduct[] {
  return Array.from({ length: 10 }).map((_, i) => ({
    id: `mock-tk-${i}`,
    platform: 'TIKTOK',
    title: `${keyword} (TikTok 热销爆款) - #${i+1}`,
    image: 'https://placehold.co/400x400/e1e1e1/666666?text=TikTok+Product', // 可靠的占位图
    price: `$${(15 + Math.random() * 20).toFixed(2)}`,
    link: '#',
    primaryMetric: {
      label: '已售',
      value: Math.floor(Math.random() * 50000) + 1000,
      type: 'SALES_COUNT',
      color: 'red'
    },
    secondaryMetric: {
      label: '店铺评分',
      value: (4.0 + Math.random()).toFixed(1)
    },
    tags: ['达人推荐'],
    rank: i + 1
  }));
}
