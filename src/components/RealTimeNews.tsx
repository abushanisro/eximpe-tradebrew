import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Newspaper, 
  ExternalLink, 
  RefreshCw, 
  TrendingUp, 
  Activity,
  Clock,
  Share2
} from "lucide-react";
import { NewsAPI, type NewsArticle } from "@/services/newsApi";

interface NewsCategory {
  id: string;
  name: string;
  articles: NewsArticle[];
}

const RealTimeNews = () => {
  const [newsCategories, setNewsCategories] = useState<NewsCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('trade');
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  useEffect(() => {
    // Initial load
    loadNews();
    
    // Real-time subscription - update every 2 minutes for news
    const unsubscribe = NewsAPI.subscribeToNewsUpdates((data) => {
      const categories: NewsCategory[] = [
        { id: 'trade', name: 'Trade', articles: data.financial || [] },
        { id: 'markets', name: 'Markets', articles: data.markets || [] },
        { id: 'currency', name: 'Currency', articles: data.currency || [] },
        { id: 'banking', name: 'Banking', articles: data.banking || [] }
      ];
      
      setNewsCategories(categories);
      setIsLive(true);
      setLastUpdate(new Date().toISOString());
    });

    return unsubscribe;
  }, []);

  const loadNews = async () => {
    setLoading(true);
    try {
      // Load different types of financial news
      const [tradeNews, marketsNews, currencyNews, bankingNews] = await Promise.all([
        NewsAPI.getTradeNews(),
        NewsAPI.getMarketNews(),
        NewsAPI.getCurrencyNews(),
        NewsAPI.getBankingNews()
      ]);

      const categories: NewsCategory[] = [
        { id: 'trade', name: 'Trade', articles: tradeNews.articles },
        { id: 'markets', name: 'Markets', articles: marketsNews.articles },
        { id: 'currency', name: 'Currency', articles: currencyNews.articles },
        { id: 'banking', name: 'Banking', articles: bankingNews.articles }
      ];

      setNewsCategories(categories);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      console.error('Failed to load news:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentCategoryArticles = (): NewsArticle[] => {
    const category = newsCategories.find(cat => cat.id === selectedCategory);
    return category?.articles?.slice(0, 6) || [];
  };

  const handleShare = (article: NewsArticle) => {
    const shareText = `${article.title}\n\nSource: ${article.source.name}\n${article.url}`;
    
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.description,
        url: article.url
      });
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Article link copied to clipboard!');
    }
  };

  const formatTimeAgo = (dateString: string): string => {
    const now = new Date();
    const publishDate = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - publishDate.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 24 * 60) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / (24 * 60))}d ago`;
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Newspaper className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Real-Time Financial News</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                <span className="text-xs text-muted-foreground font-medium">
                  {isLive ? 'LIVE' : 'OFFLINE'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {lastUpdate && (
              <Badge variant="outline" className="text-xs">
                Updated {formatTimeAgo(lastUpdate)}
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={loadNews}
              disabled={loading}
              className="h-8 px-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {newsCategories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="flex-shrink-0"
            >
              {category.name}
              <Badge variant="secondary" className="ml-2 text-xs">
                {category.articles?.length || 0}
              </Badge>
            </Button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center p-8">
            <div className="flex items-center gap-2 text-muted-foreground">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Loading latest news...
            </div>
          </div>
        )}

        {/* News Articles */}
        {!loading && (
          <div className="space-y-4">
            {getCurrentCategoryArticles().map((article, index) => (
              <div
                key={`${article.url}-${index}`}
                className="p-4 rounded-lg border border-border/50 hover:shadow-md transition-all group"
              >
                <div className="flex gap-4">
                  {/* Article Image */}
                  {article.urlToImage && (
                    <div className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                      <img
                        src={article.urlToImage}
                        alt={article.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  
                  {/* Article Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {article.title}
                      </h3>
                      <div className="flex gap-1 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleShare(article)}
                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Share2 className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <a href={article.url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </Button>
                      </div>
                    </div>
                    
                    {article.description && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                        {NewsAPI.truncateText(article.description, 120)}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline" className="text-xs">
                          {article.source.name}
                        </Badge>
                        {article.author && (
                          <span>• {NewsAPI.truncateText(article.author, 30)}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimeAgo(article.publishedAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {getCurrentCategoryArticles().length === 0 && !loading && (
              <div className="text-center p-8 text-muted-foreground">
                <Newspaper className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No recent news found for this category.</p>
                <Button variant="outline" onClick={loadNews} className="mt-3">
                  Try refreshing
                </Button>
              </div>
            )}
          </div>
        )}

        {/* News Summary Footer */}
        {newsCategories.length > 0 && (
          <div className="pt-4 border-t">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {newsCategories.map((category) => (
                <div key={category.id} className="text-center p-2 bg-muted/50 rounded-lg">
                  <div className="text-lg font-bold text-primary">
                    {category.articles?.length || 0}
                  </div>
                  <div className="text-xs text-muted-foreground">{category.name}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {lastUpdate && (
          <div className="text-center text-xs text-muted-foreground pt-2">
            Live news updates every 2 minutes • Last refresh: {new Date(lastUpdate).toLocaleTimeString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RealTimeNews;