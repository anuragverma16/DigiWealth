import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { TrendingUp, Award, Users, BookOpen, Star, Download, ArrowRight, Clock, BarChart3, PieChart, Shield } from 'lucide-react';

function Home() {
  const features = [
    {
      icon: TrendingUp,
      title: 'Proven Strategies',
      description: 'Learn battle-tested trading strategies used by professional traders',
    },
    {
      icon: Award,
      title: 'Expert Instructors',
      description: 'Get mentored by industry veterans with decades of trading experience',
    },
    {
      icon: Users,
      title: 'Community Support',
      description: 'Join a thriving community of traders and share insights',
    },
    {
      icon: BookOpen,
      title: 'Comprehensive Content',
      description: 'Access 100+ hours of premium video content and resources',
    },
  ];

  const testimonials = [
    {
      name: 'Rajesh Kumar',
      role: 'Full-Time Trader',
      image:
        'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150',
      rating: 5,
      text: 'Digi Wealth transformed my trading career. The strategies taught here are practical and profitable. I went from a complete beginner to consistently profitable in just 6 months.',
    },
    {
      name: 'Priya Sharma',
      role: 'Investment Analyst',
      image:
        'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150',
      rating: 5,
      text: 'The best investment education platform out there. The technical analysis course alone is worth 10x the price. Highly recommended for serious traders.',
    },
    {
      name: 'Amit Patel',
      role: 'Options Trader',
      image:
        'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150',
      rating: 5,
      text: 'I have tried multiple courses, but Digi Wealth stands out. The instructors genuinely care about your success and the community is incredibly supportive.',
    },
  ];

  const freeResources = [
    { title: 'Stock Market Basics eBook', description: 'Complete guide for beginners', downloads: '50K+' },
    { title: 'Technical Indicators Cheat Sheet', description: 'Quick reference for traders', downloads: '35K+' },
    { title: 'Risk Management Calculator', description: 'Excel tool for position sizing', downloads: '28K+' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] text-white">

      {/* HERO SECTION */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/10 via-transparent to-lime-300/10" />
        <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgwLCAyNTUsIDE5MCwgMC4xKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')]" />

        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center">

            <div className="inline-block px-4 py-2 bg-emerald-400/20 border border-emerald-400/40 rounded-full mb-6 animate-pulse">
              <span className="text-lime-300 font-medium text-sm">🚀 Limited Time Offer - 40% Off</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              <span className="bg-gradient-to-r from-emerald-300 via-lime-300 to-emerald-400 bg-clip-text text-transparent">
                Master the Stock Market
              </span>
              <br />
              <span className="text-white">with Digi Wealth</span>
            </h1>

            <p className="text-xl text-emerald-100/80 mb-8 max-w-2xl mx-auto">
              Transform your trading journey with proven strategies, expert mentorship, and a
              comprehensive curriculum designed for success.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link
                to="/courses"
                className="group px-8 py-4 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-900 rounded-lg font-semibold text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-300/40 hover:scale-105 flex items-center justify-center space-x-2"
              >
                <span>Enroll Now</span>
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/contact"
                className="px-8 py-4 bg-emerald-900/40 border border-emerald-700 rounded-lg font-semibold text-lg transition-all duration-300 hover:border-lime-300 hover:scale-105"
              >
                Free Orientation
              </Link>
            </div>

            <div className="flex flex-wrap justify-center gap-8 text-center">
              <Stats number="8,000+" label="Active Students" />
              <Stats number="4.9/5" label="Average Rating" color="lime" />
              <Stats number="100+" label="Hours of Content" />
            </div>

          </div>
        </div>
      </section>

      {/* FEATURES */}
      <Features features={features} />

      {/* COURSES */}
      <CoursesSection />

      {/* TESTIMONIALS */}
      <Testimonials testimonials={testimonials} />

      {/* FREE RESOURCES */}
      <Resources freeResources={freeResources} />

      {/* LATEST INSIGHTS */}
      <LatestInsights />

      {/* FINAL CTA */}
      <FinalCTA />


    </div>
  );
}

function CoursesSection() {
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPopularCourses = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/courses?sort=popular&limit=3`);
        const data = await response.json();
        if (data.success) {
          setFeaturedCourses(data.data);
        }
      } catch (error) {
        console.error('Error fetching popular courses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPopularCourses();
  }, []);

  if (loading) {
    return (
      <section className="py-20 px-4 bg-gradient-to-b from-[#001A16] to-[#000F0D]">
        <div className="container mx-auto text-center text-white">Loading popular courses...</div>
      </section>
    );
  }

  if (featuredCourses.length === 0) return null;

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-[#001A16] to-[#000F0D]">
      <div className="container mx-auto">

        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
              Our Popular Courses
            </span>
          </h2>
          <p className="text-emerald-200/80 text-lg max-w-2xl mx-auto">
            Choose from our comprehensive range of courses designed to take you from beginner to expert trader
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {featuredCourses.map((course) => {
            // Default icon since we don't store icon name in DB yet in a way that maps easily to imports here without a map
            // For now, simpler to use a default or mapped icon if available
            const Icon = TrendingUp;

            return (
              <div
                key={course._id}
                className="group bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl overflow-hidden hover:border-lime-400/60 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-500/20"
              >

                {/* IMAGE */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/60 to-transparent" />

                  <div className="absolute top-4 right-4 px-3 py-1.5 bg-lime-400 text-emerald-950 rounded-full text-sm font-semibold">
                    {Math.round(
                      ((course.originalPrice - course.price) / course.originalPrice) * 100
                    )}% OFF
                  </div>

                  <div className="absolute bottom-4 left-4 flex items-center space-x-2">
                    <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-lime-300 rounded-lg flex items-center justify-center">
                      <Icon size={20} className="text-emerald-950" />
                    </div>
                  </div>
                </div>

                {/* CONTENT */}
                <div className="p-6">

                  {/* TAG + RATING */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 bg-emerald-600/20 border border-emerald-500/40 rounded-full text-lime-300 text-xs font-medium">
                      {course.level}
                    </span>

                    <div className="flex items-center space-x-1">
                      <Star className="fill-yellow-400 text-yellow-400" size={16} />
                      <span className="text-white font-semibold">{course.rating ? course.rating.average : 'N/A'}</span>
                      <span className="text-emerald-100/60 text-sm">
                        ({course.totalStudents ? course.totalStudents.toLocaleString() : '0'})
                      </span>
                    </div>
                  </div>

                  {/* TITLE */}
                  <h3 className="text-2xl font-bold mb-2 text-white group-hover:text-lime-300 transition-colors">
                    {course.title}
                  </h3>

                  {/* DESCRIPTION */}
                  <p className="text-emerald-100/70 text-sm mb-4 line-clamp-2">
                    {course.description}
                  </p>

                  {/* META */}
                  <div className="flex items-center space-x-4 mb-4 text-sm text-emerald-100/60">
                    <div className="flex items-center space-x-1">
                      <Clock size={16} />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users size={16} />
                      <span>{course.totalStudents ? course.totalStudents.toLocaleString() : '0'}</span>
                    </div>
                  </div>

                  {/* PRICE + BUTTON */}
                  <div className="flex items-center justify-between pt-4 border-t border-emerald-800/60">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-3xl font-bold text-white">
                          ₹{course.price}
                        </span>
                        <span className="text-lg text-emerald-200/60 line-through">
                          ₹{course.originalPrice}
                        </span>
                      </div>
                      <p className="text-xs text-emerald-100/60">One-time payment</p>
                    </div>

                    <Link
                      to={`/checkout/${course._id}`}
                      className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-lime-300 text-emerald-950 rounded-lg font-semibold text-sm transition-all duration-300 hover:shadow-xl hover:shadow-emerald-400/40 hover:scale-105"
                    >
                      Enroll Now
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <Link
            to="/courses"
            className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-emerald-300/40"
          >
            <span>View All Courses</span>
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

      </div>
    </section>
  );
}

function Stats({ number, label, color = "emerald" }) {
  const colorClass = color === "lime" ? "text-lime-300" : "text-emerald-300";
  return (
    <div>
      <div className={`text-3xl font-bold ${colorClass}`}>{number}</div>
      <div className="text-emerald-100/70 text-sm">{label}</div>
    </div>
  );
}

function Features({ features }) {
  return (
    <section className="py-20 px-4 bg-gradient-to-b from-[#000F0D] to-[#001A16]">
      <div className="container mx-auto">

        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
              Why Choose Digi Wealth?
            </span>
          </h2>
          <p className="text-emerald-200/80 text-lg">We provide everything you need to become a successful trader</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group p-6 bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/50 rounded-xl hover:border-lime-300/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-emerald-300/20"
              >
                <div className="w-14 h-14 bg-gradient-to-r from-emerald-400 to-lime-300 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icon size={28} className="text-emerald-900" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white group-hover:text-lime-300 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-emerald-200/80 text-sm">{feature.description}</p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

function Testimonials({ testimonials }) {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto">

        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
              What Our Students Say
            </span>
          </h2>
          <p className="text-emerald-200/80 text-lg">Real results from real traders</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="p-6 bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-xl hover:border-lime-300/50 transition-all duration-300 hover:scale-105"
            >
              <div className="flex items-center mb-4">
                <img src={t.image} alt={t.name} className="w-12 h-12 rounded-full object-cover mr-4" />
                <div>
                  <h4 className="font-semibold text-white">{t.name}</h4>
                  <p className="text-emerald-200/70 text-sm">{t.role}</p>
                </div>
              </div>

              <div className="flex mb-3">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} size={16} className="fill-yellow-500 text-yellow-500" />
                ))}
              </div>

              <p className="text-emerald-100/80 text-sm leading-relaxed">{t.text}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

function Resources({ freeResources }) {
  return (
    <section className="py-20 px-4 bg-gradient-to-b from-[#000F0D] to-[#001A16]">
      <div className="container mx-auto">

        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
              Free Resources
            </span>
          </h2>
          <p className="text-emerald-200/80 text-lg">Start learning today with our complimentary materials</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {freeResources.map((r, i) => (
            <div
              key={i}
              className="group p-6 bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-xl hover:border-lime-300/50 transition-all duration-300 hover:scale-105"
            >
              <div className="w-14 h-14 bg-emerald-300/20 rounded-lg flex items-center justify-center mb-4 group-hover:bg-gradient-to-r group-hover:from-emerald-400 group-hover:to-lime-300 transition-all">
                <Download size={28} className="text-lime-300 group-hover:text-emerald-900 transition-colors" />
              </div>

              <h3 className="text-xl font-semibold mb-2 text-white">{r.title}</h3>

              <p className="text-emerald-200/80 text-sm mb-3">{r.description}</p>

              <div className="flex items-center justify-between">
                <span className="text-xs text-emerald-400/60">{r.downloads} downloads</span>
                <a
                  href="#"
                  className="text-lime-300 hover:text-lime-200 text-sm font-medium group-hover:underline transition-all"
                  onClick={(e) => {
                    e.preventDefault();
                    // Placeholder for actual download functionality
                    alert(`Downloading ${r.title}...`);
                  }}
                >
                  Download Free
                </a>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

function LatestInsights() {
  const insights = [
    {
      title: 'Understanding Candlestick Patterns: A Complete Guide',
      excerpt: 'Master the language of price action with our comprehensive guide to candlestick patterns.',
      category: 'Technical Analysis',
      date: 'Dec 20, 2024',
      readTime: '8 min read',
      image: 'https://images.pexels.com/photos/6802042/pexels-photo-6802042.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
    {
      title: 'The Psychology Behind Successful Trading',
      excerpt: 'Trading isn\'t just about charts—it\'s about mastering your emotions and mindset.',
      category: 'Educational',
      date: 'Dec 18, 2024',
      readTime: '6 min read',
      image: 'https://images.pexels.com/photos/7567532/pexels-photo-7567532.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
    {
      title: 'Options Trading Strategies Explained',
      excerpt: 'Demystify options trading with clear explanations of calls, puts, and spread strategies.',
      category: 'Trading Strategies',
      date: 'Dec 15, 2024',
      readTime: '10 min read',
      image: 'https://images.pexels.com/photos/7567486/pexels-photo-7567486.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
  ];

  return (
    <section className="py-20 px-4 bg-gradient-to-b from-[#000F0D] to-[#001A16]">
      <div className="container mx-auto">

        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
              Latest Trading Insights
            </span>
          </h2>
          <p className="text-emerald-200/80 text-lg">Stay updated with expert analysis and market insights</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {insights.map((insight, index) => (
            <article
              key={index}
              className="group bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-xl overflow-hidden hover:border-lime-300/50 transition-all duration-300 hover:scale-[1.02] shadow-lg shadow-black/20"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={insight.image}
                  alt={insight.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-2 py-1 bg-emerald-600/20 border border-emerald-500/40 rounded-full text-lime-300 text-xs font-medium">
                    {insight.category}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-lg font-bold mb-3 text-white group-hover:text-lime-300 transition-colors leading-tight">
                  {insight.title}
                </h3>

                <p className="text-emerald-100/80 text-sm mb-4 line-clamp-2">
                  {insight.excerpt}
                </p>

                <div className="flex items-center justify-between text-xs text-emerald-200/60">
                  <span>{insight.date}</span>
                  <span>{insight.readTime}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            to="/blog"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-950 rounded-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-emerald-300/40"
          >
            <span>Read More Insights</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="py-20 px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-lime-300/20" />

      <div className="container mx-auto relative z-10">
        <div className="max-w-4xl mx-auto text-center">

          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to Start Your Trading Journey?</h2>

          <p className="text-xl text-emerald-100/80 mb-8">
            Join thousands of successful traders who transformed their financial future with Digi Wealth
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">

            <Link
              to="/courses"
              className="group px-8 py-4 bg-gradient-to-r from-emerald-400 to-lime-300 text-emerald-900 rounded-lg font-semibold text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-lime-300/40 flex items-center justify-center space-x-2"
            >
              <span>Enroll Today</span>
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/courses"
              className="px-8 py-4 bg-transparent border-2 border-emerald-400 rounded-lg font-semibold text-lg transition-all duration-300 hover:bg-emerald-400/10 hover:scale-105"
            >
              View All Courses
            </Link>

          </div>

        </div>
      </div>
    </section>
  );
}

export default Home;
