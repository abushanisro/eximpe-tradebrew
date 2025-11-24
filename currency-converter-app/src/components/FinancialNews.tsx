import React, { useState, useEffect } from 'react';
import { NewsAPI, type NewsArticle } from '../services/newsApi';

const FinancialNews: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<'general' | 'currency' | 'banking' | 'markets'>('general');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    loadNews();
    
    // Set up real-time news updates
    const unsubscribe = NewsAPI.subscribeToNewsUpdates((data) => {
      if (activeCategory === 'currency') {
        setArticles(data.currency);
      } else if (activeCategory === 'banking') {
        setArticles(data.banking);
      } else if (activeCategory === 'markets') {
        setArticles(data.markets);
      } else {
        setArticles(data.financial);
      }
    });

    return unsubscribe;
  }, [activeCategory]);

  const loadNews = async () => {
    setLoading(true);
    setError('');

    try {
      let response;
      
      switch (activeCategory) {
        case 'currency':
          response = await NewsAPI.getCurrencyNews();
          break;
        case 'banking':
          response = await NewsAPI.getBankingNews();
          break;
        case 'markets':
          response = await NewsAPI.getMarketNews();
          break;
        default:
          response = await NewsAPI.getFinancialNews();
      }

      setArticles(response.articles);
    } catch (error) {
      setError('Failed to load news. Please try again later.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchQuery.trim()) {
      loadNews();
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await NewsAPI.searchNews(searchQuery, {
        sortBy: 'publishedAt',
        pageSize: 20
      });
      setArticles(response.articles);
    } catch (error) {
      setError('Search failed. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    loadNews();
  };

  const openArticle = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6">Financial News</h2>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search financial news..."
          />
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Search
          </button>
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: 'general', label: 'General Business' },
          { key: 'currency', label: 'Currency & Forex' },
          { key: 'banking', label: 'Banking' },
          { key: 'markets', label: 'Markets' }
        ].map((category) => (
          <button
            key={category.key}
            onClick={() => setActiveCategory(category.key as any)}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeCategory === category.key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading news...</p>
        </div>
      )}

      {/* News Articles */}
      {!loading && articles.length > 0 && (
        <div className="space-y-6">
          {articles.map((article, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => openArticle(article.url)}
            >
              <div className="flex gap-4">
                {/* Article Image */}
                {article.urlToImage && (
                  <div className="flex-shrink-0">
                    <img
                      src={article.urlToImage}
                      alt={article.title}
                      className="w-24 h-24 object-cover rounded-md"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                )}

                {/* Article Content */}
                <div className="flex-1 min-w-0">
                  {/* Source and Time */}
                  <div className="flex items-center text-sm text-gray-600 mb-2">
                    <span className="font-medium">{article.source.name}</span>
                    {article.author && (
                      <>
                        <span className="mx-2">•</span>
                        <span>{article.author}</span>
                      </>
                    )}
                    <span className="mx-2">•</span>
                    <span>{NewsAPI.getTimeAgo(article.publishedAt)}</span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                    {article.title}
                  </h3>

                  {/* Description */}
                  {article.description && (
                    <p className="text-gray-700 text-sm leading-relaxed line-clamp-3">
                      {NewsAPI.truncateText(article.description, 200)}
                    </p>
                  )}

                  {/* Read More Link */}
                  <div className="mt-3">
                    <span className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Read full article →
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {!loading && articles.length === 0 && !error && (
        <div className="text-center py-8 text-gray-500">
          <p>No news articles found.</p>
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="mt-2 text-blue-600 hover:text-blue-800"
            >
              Clear search and view all news
            </button>
          )}
        </div>
      )}

      {/* Footer Info */}
      <div className="mt-8 pt-4 border-t border-gray-200">
        <div className="flex justify-between items-center text-xs text-gray-500">
          <p>News powered by NewsAPI.org</p>
          <p>
            Showing {articles.length} articles
            {searchQuery && ` for "${searchQuery}"`}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FinancialNews;