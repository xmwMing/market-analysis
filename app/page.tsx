'use client';

import { useState, useEffect } from 'react';
import { AMAZON_CATEGORIES, TIKTOK_CATEGORIES, fetchCategoryData } from '@/lib/api';
import { GlobalProduct, Platform } from '@/types';

export default function SelectionMaster() {
  const [platform, setPlatform] = useState<Platform>('TIKTOK');
  // 切换平台时重置类目
  const [activeCategory, setActiveCategory] = useState(TIKTOK_CATEGORIES[0]);
  
  const [activeType, setActiveType] = useState<'MOVERS_AND_SHAKERS' | 'NEW_RELEASES' | 'BEST_SELLERS'>('BEST_SELLERS');
  const [products, setProducts] = useState<GlobalProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 动态获取当前平台的类目列表
  const currentCategories = platform === 'AMAZON' ? AMAZON_CATEGORIES : TIKTOK_CATEGORIES;

  // 当平台切换时，重置选中类目为第一个
  useEffect(() => {
    setActiveCategory(currentCategories[0]);
  }, [platform]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      // 这里的 fetchCategoryData 现在支持 platform 参数
      // ts-ignore 因为我们在 fetchCategoryData 定义里用了字面量
      const data = await fetchCategoryData(activeCategory.id, activeType, platform);
      setProducts(data);
    } catch (err) {
      console.error(err);
      setError('数据加载失败，请检查网络或 API 配额。');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 确保 activeCategory 属于当前平台后再加载
    const isValidCategory = currentCategories.find(c => c.id === activeCategory.id);
    if (isValidCategory) {
      loadData();
    }
  }, [activeCategory, activeType, platform]);

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-900 overflow-hidden">
      
      {/* Sidebar: Categories */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 transition-all">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <div className={`p-1.5 rounded-md text-white ${platform === 'AMAZON' ? 'bg-orange-500' : 'bg-black'}`}>
            {platform === 'AMAZON' ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M15.93 17.09c-2.18 1.5-4.87 1.83-7.24 1.22l-.18-.05c-2.42-.6-4.57-2.13-5.96-4.22L2 13.16c1.69 2.94 4.54 5.04 7.89 5.8 3.1.7 6.37.17 9.1-1.39l-3.06-.48zM19.89 8.23l.11.02c1.4.2 2.76.65 4 1.32l-2.07 3.32c-1.23-.92-2.65-1.53-4.15-1.74-2.82-.4-5.69.46-8.03 2.37l-2.14-3.29c3.08-2.34 6.9-3.3 10.74-2.67l1.54.67z"/></svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.65-1.54-1.15v8.36c0 1.21-.19 2.43-.65 3.57-.96 2.36-3.27 4.02-5.9 4.19-2.64.16-5.26-1.16-6.66-3.41-1.4-2.25-1.28-5.18.25-7.3 1.54-2.13 4.17-3.27 6.78-2.9v4.17c-.89-.13-1.81.16-2.46.79-.66.63-.9 1.59-.62 2.46.28.87 1.05 1.51 1.96 1.63.92.12 1.82-.36 2.32-1.14.49-.78.61-1.73.32-2.61V.02h.4z"/></svg>
            )}
          </div>
          <span className="font-bold text-lg tracking-tight">
            {platform === 'AMAZON' ? 'Amazon Scout' : 'TikTok Hunter'}
          </span>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
          <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            {platform === 'AMAZON' ? '热门选品类目' : 'TikTok 爆款类目'}
          </div>
          {currentCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat)}
              className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors flex items-center gap-3
                ${activeCategory.id === cat.id 
                  ? (platform === 'AMAZON' ? 'bg-orange-50 text-orange-700 ring-1 ring-orange-200' : 'bg-gray-100 text-black ring-1 ring-gray-200')
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
              `}
            >
              <span className="text-lg">{cat.icon}</span>
              <span className="truncate">{cat.name.split(' (')[0]}</span>
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-gray-100 text-xs text-center text-gray-400">
          Double Engine • RapidAPI
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-gray-50/50">
        
        {/* Top Header & Filters */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm z-10">
          
          {/* Platform Switcher */}
          <div className="flex items-center bg-gray-100 p-1 rounded-lg">
             <button
                onClick={() => setPlatform('TIKTOK')}
                className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all flex items-center gap-2
                  ${platform === 'TIKTOK' 
                    ? 'bg-black text-white shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'}
                `}
              >
                <span className="text-lg">⚫</span> TikTok
              </button>
              <button
                onClick={() => setPlatform('AMAZON')}
                className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all flex items-center gap-2
                  ${platform === 'AMAZON' 
                    ? 'bg-white text-orange-600 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'}
                `}
              >
                <span className="text-lg">🟠</span> Amazon
              </button>
          </div>

          <div className="flex bg-gray-100 p-1 rounded-lg opacity-80">
            {/* TikTok 暂时只支持一种榜单模式，这里简化逻辑 */}
            {[
              { id: 'BEST_SELLERS', label: '🏆 畅销榜' },
              { id: 'NEW_RELEASES', label: '🆕 新品榜' },
              { id: 'MOVERS_AND_SHAKERS', label: '🚀 飙升榜' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveType(tab.id as any)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all
                  ${activeType === tab.id 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700'}
                `}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        {/* Data Table Area */}
        <div className="flex-1 overflow-auto p-6">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4">
              <div className={`w-12 h-12 border-4 border-t-transparent rounded-full animate-spin ${platform === 'AMAZON' ? 'border-orange-500' : 'border-black'}`}></div>
              <p className="text-gray-500 font-medium animate-pulse">正在从 {platform} 实时抓取数据...</p>
            </div>
          ) : error ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-md bg-white p-8 rounded-lg shadow-sm border border-red-100">
                <div className="text-red-500 text-5xl mb-4">⚠️</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">数据加载异常</h3>
                <p className="text-gray-600 mb-4">{error}</p>
                <button 
                  onClick={loadData}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                >
                  重试
                </button>
              </div>
            </div>
          ) : products.length === 0 ? (
            <div className="h-full flex items-center justify-center text-gray-400">
              暂无数据，请尝试切换类目或榜单类型。
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 w-16 text-center">#</th>
                      <th className="px-4 py-3 w-20">图片</th>
                      <th className="px-4 py-3 min-w-[300px]">商品标题</th>
                      <th className="px-4 py-3">价格</th>
                      
                      {/* 动态表头: 主指标 */}
                      <th className="px-4 py-3">
                        {platform === 'AMAZON' ? '评论数 (Reviews)' : '🔥 总销量 (Sold)'}
                      </th>

                      {/* 动态表头: 副指标 */}
                      <th className="px-4 py-3">
                         {platform === 'AMAZON' ? '评分' : '店铺评分'}
                      </th>
                      
                      <th className="px-4 py-3">标签</th>
                      <th className="px-4 py-3 text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {products.map((product, idx) => (
                      <tr key={product.id + idx} className="hover:bg-gray-50 transition-colors group">
                        <td className="px-4 py-3 text-center text-gray-400 font-mono">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3">
                          <div className="w-12 h-12 rounded bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center relative">
                            {product.image ? (
                              <img src={product.image} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-xs text-gray-300">No Img</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 max-w-[300px]">
                          <div className="truncate font-medium text-gray-900 group-hover:text-indigo-600 transition-colors" title={product.title}>
                            {product.title}
                          </div>
                          <div className="text-xs text-gray-400 mt-0.5 font-mono select-all">
                            {product.id}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-gray-900">
                          {product.price || '-'}
                        </td>
                        
                        {/* 核心指标: 评论数 / 销量 */}
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                             product.primaryMetric.color === 'green' ? 'bg-green-50 text-green-700 border-green-200' :
                             product.primaryMetric.color === 'red' ? 'bg-red-50 text-red-700 border-red-200' :
                             'bg-gray-50 text-gray-600 border-gray-200'
                          }`}>
                            {typeof product.primaryMetric.value === 'number' 
                              ? product.primaryMetric.value.toLocaleString() 
                              : product.primaryMetric.value}
                          </span>
                        </td>

                        {/* 副指标: 评分 */}
                        <td className="px-4 py-3">
                           <div className="flex items-center gap-1">
                            <span className="font-bold text-gray-700">{product.secondaryMetric.value}</span>
                            <span className="text-yellow-400">★</span>
                          </div>
                        </td>
                        
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            {product.tags.map(tag => (
                              <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <a 
                            href={product.link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-indigo-700 bg-indigo-100 hover:bg-indigo-200 transition-colors"
                          >
                            去查看 ↗
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
