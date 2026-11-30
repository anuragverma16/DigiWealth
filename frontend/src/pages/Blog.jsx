import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, User, ArrowRight, Tag, Search, Filter } from 'lucide-react';
import { api } from '../lib/api';

const BLOGS_URL = '/api/public/blogs';

function Blog() {
  // Start from cached data if we have it, so revisits render instantly
  const cached = api.peek(BLOGS_URL);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [blogPosts, setBlogPosts] = useState(() => (cached?.success ? cached.data : []));
  const [loading, setLoading] = useState(!cached?.success);

  useEffect(() => {
    let cancelled = false;

    // Always revalidate in the background
    api.get(BLOGS_URL)
      .then((data) => {
        if (!cancelled && data.success) setBlogPosts(data.data);
      })
      .catch((error) => {
        console.error('Error fetching blogs:', error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const categories = [
    { id: 'all', label: 'All Posts', count: blogPosts.length },
    { id: 'technical-analysis', label: 'Technical Analysis', count: blogPosts.filter(b => b.category === 'Technical Analysis').length },
    { id: 'market-insights', label: 'Market Insights', count: blogPosts.filter(b => b.category === 'Market Insights').length },
    { id: 'trading-strategies', label: 'Trading Strategies', count: blogPosts.filter(b => b.category === 'Trading Strategies').length },
    { id: 'risk-management', label: 'Risk Management', count: blogPosts.filter(b => b.category === 'Risk Management').length },
    { id: 'educational', label: 'Educational', count: blogPosts.filter(b => b.category === 'Educational').length },
  ];

  const featuredPost = blogPosts.length > 0 ? blogPosts[0] : null;

  const filteredPosts = blogPosts.filter(post => {
    const matchesCategory = selectedCategory === 'all' || post.category.toLowerCase().replace(' ', '-') === selectedCategory;
    const excerpt = post.metaDescription || ''; // fallback since 'excerpt' is not in model, metaDescription acts like it
    const tags = post.tags || [];
    
    const matchesSearch = searchTerm === '' ||
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D]">

      {/* HEADER SECTION */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/10 via-transparent to-lime-300/10" />
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center">

            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
                Trading Insights & Blog
              </span>
            </h1>

            <p className="text-xl text-emerald-100/80 mb-8">
              Educational articles on market structure, technical analysis and risk management from Digi Wealth
            </p>

            {/* SEARCH BAR */}
            <div className="max-w-md mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-emerald-400" size={20} />
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white placeholder-emerald-300/60 focus:border-lime-300 focus:outline-none"
                />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* CATEGORY FILTERS */}
      <section className="px-4 pb-8">
        <div className="container mx-auto">
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950'
                    : 'bg-emerald-900/40 text-emerald-200 hover:bg-emerald-800/60 border border-emerald-700'
                }`}
              >
                {category.label} ({category.count})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED POST */}
      <section className="px-4 pb-12">
        <div className="container mx-auto max-w-6xl">
          {featuredPost && (
            <Link to={`/blog/${featuredPost.slug || featuredPost._id}`} className="block">
              <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl overflow-hidden shadow-xl shadow-black/40 hover:border-lime-300/50 transition-all duration-300">
                <div className="grid grid-cols-1 lg:grid-cols-2">
                <div className="relative h-64 lg:h-auto">
                  <img
                    src={featuredPost.image}
                    alt={featuredPost.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-lime-400 text-emerald-950 rounded-full text-sm font-semibold">
                      Featured
                    </span>
                  </div>
                </div>

                <div className="p-8">
                  <div className="flex items-center space-x-2 mb-3">
                    <Tag className="text-lime-300" size={16} />
                    <span className="text-lime-300 text-sm font-medium">{featuredPost.category}</span>
                  </div>

                  <h2 className="text-2xl font-bold mb-4 text-white leading-tight">
                    {featuredPost.title}
                  </h2>

                  <p className="text-emerald-100/80 mb-6 leading-relaxed">
                    {featuredPost.metaDescription || "Read more about this topic."}
                  </p>

                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-4 text-sm text-emerald-200/60">
                      <div className="flex items-center space-x-1">
                        <User size={16} />
                        <span>{featuredPost.author}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar size={16} />
                        <span>{featuredPost.publishedDate ? new Date(featuredPost.publishedDate).toLocaleDateString() : 'N/A'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock size={16} />
                        <span>{featuredPost.readTime || '5 min read'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-6">
                    {featuredPost.tags && featuredPost.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-emerald-900/60 border border-emerald-700 rounded-full text-xs text-emerald-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button className="group inline-flex items-center space-x-2 text-lime-300 hover:text-lime-200 transition-colors">
                    <span>Read More</span>
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
            </Link>
          )}
        </div>
      </section>

      {/* BLOG POSTS GRID */}
      <section className="px-4 pb-20">
        <div className="container mx-auto max-w-6xl">

          <h2 className="text-3xl font-bold mb-12 text-center">
            <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
              Latest Articles
            </span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.length === 0 ? (
              <div className="col-span-full text-center text-white py-8">
                <p>No posts found. Total posts: {blogPosts.length}</p>
              </div>
            ) : (
              filteredPosts.map((post) => (
                <Link
                  key={post._id}
                  to={`/blog/${post.slug || post._id}`}
                  className="group bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-xl overflow-hidden hover:border-lime-300/50 transition-all duration-300 hover:scale-[1.02] shadow-lg shadow-black/20 block"
                >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-2 py-1 bg-emerald-950/95 border border-lime-300/70 rounded-full text-lime-200 text-xs font-semibold shadow-lg backdrop-blur-sm">
                      {post.category}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold mb-3 text-white group-hover:text-lime-300 transition-colors leading-tight">
                    {post.title}
                  </h3>

                  <p className="text-emerald-100/80 text-sm mb-4 line-clamp-3">
                    {post.metaDescription || "Read more..."}
                  </p>

                  <div className="flex items-center justify-between mb-4 text-xs text-emerald-200/60">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-1">
                        <User size={14} />
                        <span>{post.author}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock size={14} />
                        <span>{post.readTime || '5 min read'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-400/60">
                      {post.publishedDate ? new Date(post.publishedDate).toLocaleDateString() : 'N/A'}
                    </span>
                    <button className="group inline-flex items-center space-x-1 text-lime-300 hover:text-lime-200 transition-colors text-sm">
                      <span>Read More</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </Link>
              ))
            )}
          </div>

          {/* LOAD MORE BUTTON */}
          <div className="text-center mt-12">
            <button className="px-8 py-4 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-emerald-300/40">
              Load More Articles
            </button>
          </div>

        </div>
      </section>

      {/* GET IN TOUCH SECTION */}
      <section className="px-4 pb-12">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-gradient-to-r from-emerald-600/20 to-lime-500/20 border border-emerald-500/40 rounded-2xl p-8 text-center shadow-xl shadow-emerald-900/40 mb-8">

            <h3 className="text-2xl font-bold mb-4 text-white">
              Get in Touch
            </h3>
            <p className="text-emerald-100/80 mb-8">
              Have questions? We'd love to hear from you. Send us a message and we'll get back shortly.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Email */}
              <div className="bg-emerald-950/40 border border-emerald-700/60 rounded-lg p-4 hover:border-lime-300/50 transition-colors">
                <h4 className="font-semibold text-lime-300 mb-2">Email Us</h4>
                <a
                  href="mailto:info@digiwealthhq.com"
                  className="text-emerald-100 hover:text-lime-300 transition-colors break-all"
                >
                  info@digiwealthhq.com
                </a>
                <p className="text-emerald-200/60 text-sm mt-1">We reply within 24 hours</p>
              </div>

              {/* Phone */}
              <div className="bg-emerald-950/40 border border-emerald-700/60 rounded-lg p-4 hover:border-lime-300/50 transition-colors">
                <h4 className="font-semibold text-lime-300 mb-2">Call Us</h4>
                <a
                  href="tel:+919289985183"
                  className="text-emerald-100 hover:text-lime-300 transition-colors"
                >
                  +91 919289985183
                </a>
                <p className="text-emerald-200/60 text-sm mt-1">Mon–Sat, 10 AM - 6 PM IST</p>
              </div>

              {/* Address */}
              <div className="bg-emerald-950/40 border border-emerald-700/60 rounded-lg p-4 hover:border-lime-300/50 transition-colors">
                <h4 className="font-semibold text-lime-300 mb-2">Visit Us</h4>
                <a
                  href="https://maps.google.com/?q=Digi Wealth Private Limited, Unit 716, ILD Trade Centre, Sector 47, Gurugram 122018"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-100 hover:text-lime-300 transition-colors text-sm leading-relaxed"
                >
                  Digi Wealth Private Limited,<br />
                  Unit 716, ILD Trade Centre, Sector 47, Gurugram 122018
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* NEWSLETTER SIGNUP */}
      <section className="px-4 pb-20">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-gradient-to-r from-emerald-600/20 to-lime-500/20 border border-emerald-500/40 rounded-2xl p-8 text-center shadow-xl shadow-emerald-900/40">

            <h3 className="text-2xl font-bold mb-4 text-white">
              Stay Updated with Trading Insights
            </h3>
            <p className="text-emerald-100/80 mb-6">
              Get the latest trading articles, market analysis, and educational content delivered to your inbox.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-emerald-900/40 border border-emerald-700 rounded-lg text-white placeholder-emerald-300/60 focus:border-lime-300 focus:outline-none"
              />
              <button className="px-6 py-3 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-lime-300/40">
                Subscribe
              </button>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}

export default Blog;
