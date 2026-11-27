const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const Blog = require('./src/models/Blog.js');

dotenv.config();

const logFile = path.join(__dirname, 'seed_log.txt');
fs.writeFileSync(logFile, `Seeding started at ${new Date().toISOString()}\n`);

function log(message) {
  console.log(message);
  fs.appendFileSync(logFile, `${message}\n`);
}

const staticBlogs = [
  {
    title: 'Understanding Candlestick Patterns: A Complete Guide for Traders',
    slug: 'understanding-candlestick-patterns-a-complete-guide-for-traders',
    content: `
      <p class="text-emerald-100/80 leading-relaxed mb-6">
        Candlestick patterns are one of the most powerful tools in a trader's arsenal. These visual representations of price action can provide valuable insights into market sentiment and potential price movements.
      </p>

      <h2 class="text-2xl font-bold text-white mb-4">What Are Candlestick Patterns?</h2>
      <p class="text-emerald-100/80 leading-relaxed mb-6">
        Candlestick patterns are formed by plotting the open, high, low, and close prices of a security over a specific time period. Each candlestick represents a battle between buyers (bulls) and sellers (bears) in the market.
      </p>

      <h2 class="text-2xl font-bold text-white mb-4">Key Candlestick Patterns Every Trader Should Know</h2>

      <h3 class="text-xl font-semibold text-lime-300 mb-3">1. Doji</h3>
      <p class="text-emerald-100/80 leading-relaxed mb-4">
        A Doji occurs when the open and close prices are virtually equal. This pattern indicates indecision in the market and often signals a potential reversal.
      </p>

      <h3 class="text-xl font-semibold text-lime-300 mb-3">2. Hammer</h3>
      <p class="text-emerald-100/80 leading-relaxed mb-4">
        The Hammer pattern has a small body at the top and a long lower wick. It suggests that buyers have stepped in after a period of selling pressure, potentially signaling a bullish reversal.
      </p>

      <h3 class="text-xl font-semibold text-lime-300 mb-3">3. Shooting Star</h3>
      <p class="text-emerald-100/80 leading-relaxed mb-4">
        Opposite to the Hammer, the Shooting Star has a small body at the bottom and a long upper wick. This bearish reversal pattern occurs at the top of uptrends.
      </p>

      <h2 class="text-2xl font-bold text-white mb-4">How to Trade Candlestick Patterns</h2>
      <p class="text-emerald-100/80 leading-relaxed mb-6">
        While candlestick patterns provide valuable signals, they should always be used in conjunction with other technical indicators and analysis methods. Remember that no pattern guarantees success, and proper risk management is essential.
      </p>

      <div class="bg-emerald-900/40 border border-emerald-700/60 rounded-lg p-6 mb-6">
        <h3 class="text-lg font-semibold text-lime-300 mb-3">Pro Tip</h3>
        <p class="text-emerald-100/80">
          Always wait for confirmation before entering a trade based on candlestick patterns. Use stop-loss orders to protect your capital.
        </p>
      </div>

      <h2 class="text-2xl font-bold text-white mb-4">Conclusion</h2>
      <p class="text-emerald-100/80 leading-relaxed">
        Mastering candlestick patterns takes time and practice, but the insights they provide can significantly improve your trading decisions. Start by learning a few key patterns and gradually expand your knowledge as you gain experience.
      </p>
    `,
    image: 'https://images.pexels.com/photos/6802042/pexels-photo-6802042.jpeg?auto=compress&cs=tinysrgb&w=800',
    category: 'Technical Analysis',
    author: 'Dr. James Peterson',
    publishedDate: new Date('2024-12-20'),
    readTime: '8 min read',
    tags: ['Candlesticks', 'Technical Analysis', 'Price Action'],
    metaTitle: 'Understanding Candlestick Patterns',
    metaDescription: 'Master the language of price action with our comprehensive guide to candlestick patterns. Learn to identify bullish and bearish signals that professional traders use daily.',
  },
  {
    title: 'The Psychology Behind Successful Trading: Mastering Your Mind',
    slug: 'the-psychology-behind-successful-trading-mastering-your-mind',
    content: `
      <p class="text-emerald-100/80 leading-relaxed mb-6">
        Trading isn't just about charts, indicators, and strategies—it's also about mastering your psychology. The mental aspect of trading is often what separates successful traders from those who struggle.
      </p>

      <h2 class="text-2xl font-bold text-white mb-4">The Trader's Mindset</h2>
      <p class="text-emerald-100/80 leading-relaxed mb-6">
        Successful trading requires discipline, patience, and emotional control. Many traders fail not because they lack knowledge, but because they can't control their emotions during market volatility.
      </p>

      <h2 class="text-2xl font-bold text-white mb-4">Common Psychological Pitfalls</h2>

      <h3 class="text-xl font-semibold text-lime-300 mb-3">Fear and Greed</h3>
      <p class="text-emerald-100/80 leading-relaxed mb-4">
        Fear can prevent you from taking profitable trades, while greed can lead to holding positions too long or risking too much capital.
      </p>

      <h3 class="text-xl font-semibold text-lime-300 mb-3">Overconfidence</h3>
      <p class="text-emerald-100/80 leading-relaxed mb-4">
        After a series of wins, traders often become overconfident and take unnecessary risks, leading to significant losses.
      </p>

      <h2 class="text-2xl font-bold text-white mb-4">Developing Mental Discipline</h2>
      <p class="text-emerald-100/80 leading-relaxed mb-6">
        Building mental discipline takes time and conscious effort. Here are some strategies to help you develop the right mindset:
      </p>

      <ul class="list-disc list-inside text-emerald-100/80 mb-6 space-y-2">
        <li>Follow a strict trading plan and stick to it</li>
        <li>Use proper risk management techniques</li>
        <li>Keep a trading journal to track your emotions and decisions</li>
        <li>Take breaks when you're feeling stressed or emotional</li>
        <li>Focus on the process, not just the profits</li>
      </ul>

      <h2 class="text-2xl font-bold text-white mb-4">Conclusion</h2>
      <p class="text-emerald-100/80 leading-relaxed">
        Trading psychology is a crucial aspect of success. By understanding your emotions and developing mental discipline, you'll be better equipped to make rational decisions in the heat of market action.
      </p>
    `,
    image: 'https://images.pexels.com/photos/7567532/pexels-photo-7567532.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Educational',
    author: 'Sarah Mitchell',
    publishedDate: new Date('2024-12-18'),
    readTime: '6 min read',
    tags: ['Psychology', 'Mindset', 'Trading Discipline'],
    metaTitle: 'The Psychology Behind Successful Trading',
    metaDescription: 'Trading isn\'t just about charts and indicators—it\'s about mastering your emotions. Discover the psychological frameworks that separate winning traders from the rest.',
  },
  {
    title: 'Options Trading Strategies: Calls, Puts, and Spreads Explained',
    slug: 'options-trading-strategies-calls-puts-and-spreads-explained',
    content: `
      <p class="text-emerald-100/80 leading-relaxed mb-6">
        Options trading offers traders sophisticated strategies to profit from various market conditions. Understanding the basics of calls, puts, and spreads is essential for any serious options trader.
      </p>

      <h2 class="text-2xl font-bold text-white mb-4">Understanding Options Basics</h2>
      <p class="text-emerald-100/80 leading-relaxed mb-6">
        Options are derivative contracts that give traders the right, but not the obligation, to buy or sell an underlying asset at a specified price within a certain time frame.
      </p>

      <h2 class="text-2xl font-bold text-white mb-4">Call and Put Options</h2>

      <h3 class="text-xl font-semibold text-lime-300 mb-3">Call Options</h3>
      <p class="text-emerald-100/80 leading-relaxed mb-4">
        A call option gives you the right to buy the underlying asset at the strike price. Call options are bullish instruments that profit when the underlying asset price rises.
      </p>

      <h3 class="text-xl font-semibold text-lime-300 mb-3">Put Options</h3>
      <p class="text-emerald-100/80 leading-relaxed mb-4">
        A put option gives you the right to sell the underlying asset at the strike price. Put options are bearish instruments that profit when the underlying asset price falls.
      </p>

      <h2 class="text-2xl font-bold text-white mb-4">Options Spread Strategies</h2>
      <p class="text-emerald-100/80 leading-relaxed mb-6">
        Spread strategies involve buying and selling multiple options contracts to create positions with defined risk and reward characteristics.
      </p>

      <h3 class="text-xl font-semibold text-lime-300 mb-3">Bull Call Spread</h3>
      <p class="text-emerald-100/80 leading-relaxed mb-4">
        This bullish strategy involves buying a call option and selling a higher strike call option. It limits both potential profit and loss.
      </p>

      <h3 class="text-xl font-semibold text-lime-300 mb-3">Bear Put Spread</h3>
      <p class="text-emerald-100/80 leading-relaxed mb-4">
        This bearish strategy involves buying a put option and selling a lower strike put option, creating a defined risk/reward profile.
      </p>

      <h2 class="text-2xl font-bold text-white mb-4">Risk Management in Options Trading</h2>
      <p class="text-emerald-100/80 leading-relaxed mb-6">
        Options trading can be complex and risky. Always use proper position sizing and never risk more than you can afford to lose. Start with paper trading to gain experience.
      </p>

      <h2 class="text-2xl font-bold text-white mb-4">Conclusion</h2>
      <p class="text-emerald-100/80 leading-relaxed">
        Options trading offers powerful strategies for sophisticated traders, but requires thorough understanding and careful risk management. Start with the basics and gradually build your knowledge and experience.
      </p>
    `,
    image: 'https://images.pexels.com/photos/7567486/pexels-photo-7567486.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Trading Strategies',
    author: 'Michael Chen',
    publishedDate: new Date('2024-12-15'),
    readTime: '10 min read',
    tags: ['Options', 'Derivatives', 'Advanced Strategies'],
    metaTitle: 'Options Trading Strategies',
    metaDescription: 'Demystify options trading with clear explanations of calls, puts, and various spread strategies. Learn when and how to use each strategy for maximum profit potential.',
  },
  {
    title: 'Risk Management 101: Protecting Your Trading Capital',
    slug: 'risk-management-101-protecting-your-trading-capital',
    content: '<p class="text-emerald-100/80">Coming soon.</p>',
    image: 'https://images.pexels.com/photos/6802042/pexels-photo-6802042.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Risk Management',
    author: 'David Rodriguez',
    publishedDate: new Date('2024-12-12'),
    readTime: '7 min read',
    tags: ['Risk Management', 'Position Sizing', 'Stop Loss'],
    metaTitle: 'Risk Management 101',
    metaDescription: 'Learn essential risk management techniques that will help you preserve capital and trade with confidence. Position sizing, stop losses, and portfolio allocation strategies.',
  },
  {
    title: 'Market Analysis: Current Trends and Future Outlook',
    slug: 'market-analysis-current-trends-and-future-outlook',
    content: '<p class="text-emerald-100/80">Coming soon.</p>',
    image: 'https://images.pexels.com/photos/7567532/pexels-photo-7567532.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Market Insights',
    author: 'Dr. James Peterson',
    publishedDate: new Date('2024-12-10'),
    readTime: '5 min read',
    tags: ['Market Analysis', 'Trends', 'Outlook'],
    metaTitle: 'Market Analysis',
    metaDescription: 'Stay ahead of the curve with our latest market analysis. Current trends, sector performance, and what to watch for in the coming months.',
  },
  {
    title: 'Support and Resistance: The Foundation of Technical Analysis',
    slug: 'support-and-resistance-the-foundation-of-technical-analysis',
    content: '<p class="text-emerald-100/80">Coming soon.</p>',
    image: 'https://images.pexels.com/photos/7567486/pexels-photo-7567486.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Technical Analysis',
    author: 'Sarah Mitchell',
    publishedDate: new Date('2024-12-08'),
    readTime: '6 min read',
    tags: ['Support & Resistance', 'Technical Analysis', 'Price Levels'],
    metaTitle: 'Support and Resistance',
    metaDescription: 'Master the concepts of support and resistance levels. Learn how to identify these crucial price levels and use them in your trading decisions.',
  },
  {
    title: 'Building a Winning Trading Plan: Step-by-Step Guide',
    slug: 'building-a-winning-trading-plan-step-by-step-guide',
    content: '<p class="text-emerald-100/80">Coming soon.</p>',
    image: 'https://images.pexels.com/photos/6802042/pexels-photo-6802042.jpeg?auto=compress&cs=tinysrgb&w=600',
    category: 'Educational',
    author: 'Michael Chen',
    publishedDate: new Date('2024-12-05'),
    readTime: '9 min read',
    tags: ['Trading Plan', 'Strategy', 'Goal Setting'],
    metaTitle: 'Building a Winning Trading Plan',
    metaDescription: 'A comprehensive guide to creating a trading plan that works. From goal setting to strategy selection, learn what every successful trader needs.',
  }
];

const seedBlogs = async () => {
  try {
    log('Attempting to connect to MongoDB...');
    await mongoose.connect(process.env.DATABASE_URL);
    log('Connected to MongoDB successfully');

    for (const blogData of staticBlogs) {
      const existing = await Blog.findOne({ slug: blogData.slug });
      if (!existing) {
        await Blog.create(blogData);
        log(`Seeded blog: ${blogData.title}`);
      } else {
        log(`Blog already exists: ${blogData.title}`);
      }
    }
    log('Seeding completed successfully');
  } catch (error) {
    log(`Seeding error: ${error.message}`);
    log(error.stack);
  } finally {
    await mongoose.connection.close();
    log('MongoDB connection closed');
    process.exit(0);
  }
};

seedBlogs();
