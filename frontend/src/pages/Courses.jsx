import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import {
  Clock,
  Users,
  Star,
  BookOpen,
  TrendingUp,
  BarChart3,
  PieChart,
  Shield,
} from 'lucide-react';

// Mapping for icons from string names to LucideReact components
const iconMap = {
  TrendingUp,
  BarChart3,
  PieChart,
  Shield,
  // Add other icons if needed
};

const COURSES_URL = '/api/courses';

function Courses() {
  // Start from cached data if we have it, so revisits render instantly
  const cached = api.peek(COURSES_URL);
  const [courses, setCourses] = useState(() => (cached?.success ? cached.data : []));
  const [loading, setLoading] = useState(!cached?.success);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    // Always revalidate in the background
    api.get(COURSES_URL)
      .then((data) => {
        if (cancelled) return;
        if (data.success) {
          setCourses(data.data);
          setError(null);
        } else {
          setError(data.message || 'Failed to fetch courses');
        }
      })
      .catch((e) => {
        if (cancelled) return;
        console.error('Error fetching courses:', e);
        setError('Error fetching courses: ' + e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center">
        <div className="text-white text-xl">Loading Courses...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-24 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center">
        <div className="text-red-500 text-xl">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D]">
      <div className="container mx-auto">

        {/* PAGE HEADER */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            <span className="bg-gradient-to-r from-emerald-400 to-lime-300 bg-clip-text text-transparent">
              Our Courses
            </span>
          </h1>
          <p className="text-emerald-100/70 text-lg max-w-2xl mx-auto">
            Choose from our comprehensive range of courses designed for learners at every level.
          </p>
        </div>

        {/* COURSE GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {courses.map((course) => {
            const Icon = iconMap[course.icon];

            return (
              <div
                key={course._id}
                className="group bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-800/60 rounded-2xl overflow-hidden hover:border-lime-400/60 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-500/20"
              >

                {/* IMAGE */}
                <div className="relative h-64 overflow-hidden">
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

                  <div className="absolute bottom-4 left-4">
                    {Icon && (
                      <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-lime-300 rounded-lg flex items-center justify-center">
                        <Icon size={20} className="text-emerald-950" />
                      </div>
                    )}
                  </div>
                </div>

                {/* CONTENT */}
                <div className="p-6">

                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 bg-emerald-600/20 border border-emerald-500/40 rounded-full text-lime-300 text-xs font-medium">
                      {course.level}
                    </span>

                    <div className="flex items-center space-x-1">
                      <Star className="fill-green-500 text-green-500" size={16} />
                      <span className="text-white font-semibold">{course.rating ? course.rating.average : 'N/A'}</span>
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
                      <span>{course.duration || 'N/A'}</span>
                    </div>

                    {course.totalLessons && (
                      <div className="flex items-center space-x-1">
                        <BookOpen size={16} />
                        <span>{course.totalLessons || 'N/A'} lessons</span>
                      </div>
                    )}

                    <div className="flex items-center space-x-1">
                      <Users size={16} />
                      <span>{course.totalStudents ? course.totalStudents.toLocaleString() : 'N/A'}</span>
                    </div>
                  </div>

                  {/* FEATURES */}
                  {course.features && course.features.length > 0 && (
                    <div className="mb-4">
                      <p className="text-emerald-100/80 text-sm mb-2">What's included:</p>
                      <div className="grid grid-cols-2 gap-2">
                        {course.features.map((feature, idx) => (
                          <div
                            key={idx}
                            className="flex items-center space-x-1.5 text-xs text-emerald-50/80"
                          >
                            <div className="w-1.5 h-1.5 bg-lime-300 rounded-full" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* PRICE + BUTTONS */}
                  <div className="flex items-center justify-between pt-4 border-t border-emerald-800/60">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-3xl font-bold text-white">
                          ₹{course.price || 'N/A'}
                        </span>
                        <span className="text-lg text-emerald-200/60 line-through">
                          ₹{course.originalPrice || 'N/A'}
                        </span>
                      </div>
                      <p className="text-xs text-emerald-100/60">One-time payment</p>
                    </div>

                    <div className="flex flex-col space-y-2">
                      <Link
                        to={`/checkout/${course._id}`}
                        className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-lime-300 text-emerald-950 rounded-lg font-semibold text-sm hover:scale-105 text-center"
                      >
                        Enroll Now
                      </Link>

                      <Link
                        to={`/course/${course._id}`}
                        className="px-6 py-2.5 bg-emerald-950 border border-emerald-700 rounded-lg font-semibold text-sm hover:border-lime-300 text-emerald-100/90 text-center"
                      >
                        Learn More
                      </Link>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-16 p-8 bg-gradient-to-r from-emerald-600/20 to-lime-500/20 border border-emerald-500/40 rounded-2xl text-center max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold mb-3 text-white">
            Not sure which course is right for you?
          </h3>
          <p className="text-emerald-100/80 mb-6">
            Request a free orientation to find the course that suits your learning goals.
          </p>
          <Link
            to="/contact"
            className="inline-block px-8 py-3 bg-gradient-to-r from-emerald-500 to-lime-300 text-emerald-900 rounded-lg font-semibold hover:scale-105"
          >
            Book Free Consultation
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Courses;


// import { Link } from 'react-router-dom';
// import {
//   Clock,
//   Users,
//   Star,
//   BookOpen,
//   TrendingUp,
//   BarChart3,
//   PieChart,
//   Shield,
// } from 'lucide-react';

// function Courses() {
//   const courses = [
//     {
//   id: 'digicore-sd-pro-v12',
//   title: 'Digi Wealth SD Pro V12 – Advanced Trading Software',
//   description:
//     'High-precision TradingView-based advanced trading software built on deep mathematical logic, smart zone structure, and price behavior. Designed for traders seeking consistency and clarity in live markets.',
//   instructor: 'Digi Wealth Research Team',
//   rating: 4.9,
//   students: 1200,
//   duration: 'Lifetime Access',
//   lessons: '1200+ active users',
//   level: 'Intermediate to Advanced',
//   price: 29999,
//   originalPrice: 69999,
//   image:
//     'https://images.pexels.com/photos/6802042/pexels-photo-6802042.jpeg?auto=compress&cs=tinysrgb&w=600', // replace if needed
//   icon: TrendingUp,
//   features: [
//     'TradingView Invite-Only Access',
//     'Advanced Zone Logic',
//     'Works on Crypto, Forex & Indian Markets',
//     'All Timeframes Supported',
//     'Free Updates',
//     'Private Support Group',
//     'Setup Guide Provided',
//     'One-Time Payment (Lifetime Access)',
//   ],
// }
// ,
//     {
//       id: 'stock-market-mastery',
//       title: 'Stock Market Mastery with Digi Wealth',
//       description:
//         'Complete A-Z course covering everything from basics to advanced trading strategies. Perfect for beginners and intermediate traders.',
//       instructor: 'Dr. James Peterson',
//       rating: 4.9,
//       students: 8500,
//       duration: '40 hours',
//       lessons: 120,
//       level: 'Beginner to Advanced',
//       price: 2999,
//       originalPrice: 4999,
//       image:
//         'https://images.pexels.com/photos/7567486/pexels-photo-7567486.jpeg?auto=compress&cs=tinysrgb&w=600',
//       icon: TrendingUp,
//       features: [
//         'Lifetime Access',
//         'Certificate of Completion',
//         'Live Trading Sessions',
//         'Community Access',
//       ],
//     },
//     {
//       id: 'technical-analysis-pro',
//       title: 'Technical Analysis Pro',
//       description:
//         'Master chart patterns, indicators, and technical analysis tools used by professional traders to identify profitable opportunities.',
//       instructor: 'Sarah Mitchell',
//       rating: 4.8,
//       students: 6200,
//       duration: '25 hours',
//       lessons: 75,
//       level: 'Intermediate',
//       price: 1999,
//       originalPrice: 3499,
//       image:
//         'https://images.pexels.com/photos/7567443/pexels-photo-7567443.jpeg?auto=compress&cs=tinysrgb&w=600',
//       icon: BarChart3,
//       features: [
//         'Advanced Charting Tools',
//         'Real-time Analysis',
//         'Strategy Backtesting',
//         'Personal Mentorship',
//       ],
//     },
//     {
//       id: 'options-trading-mastery',
//       title: 'Options Trading Mastery',
//       description:
//         'Learn to trade options with confidence. Understand calls, puts, spreads, and advanced strategies for consistent profits.',
//       instructor: 'Michael Chen',
//       rating: 4.9,
//       students: 4800,
//       duration: '30 hours',
//       lessons: 90,
//       level: 'Intermediate to Advanced',
//       price: 2499,
//       originalPrice: 4299,
//       image:
//         'https://images.pexels.com/photos/7567532/pexels-photo-7567532.jpeg?auto=compress&cs=tinysrgb&w=600',
//       icon: PieChart,
//       features: [
//         'Options Calculator',
//         'Weekly Live Q&A',
//         'Strategy Templates',
//         'Risk Analytics',
//       ],
//     },
//     // {
//     //   id: 'risk-management',
//     //   title: 'Risk Management Essentials',
//     //   description:
//     //     'Protect your capital and maximize returns with proven risk management techniques and position sizing strategies.',
//     //   instructor: 'David Rodriguez',
//     //   rating: 4.7,
//     //   students: 5500,
//     //   duration: '15 hours',
//     //   lessons: 45,
//     //   level: 'All Levels',
//     //   price: 1499,
//     //   originalPrice: 2499,
//     //   image:
//     //     'https://images.pexels.com/photos/7567486/pexels-photo-7567486.jpeg?auto=compress&cs=tinysrgb&w=600',
//     //   icon: Shield,
//     //   features: [
//     //     'Risk Calculator',
//     //     'Portfolio Analysis',
//     //     'Case Studies',
//     //     'Trading Journal',
//     //   ],
//     // },
//   ];

//   return (
//     <div className="min-h-screen pt-24 pb-20 px-4 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D]">
//       <div className="container mx-auto">
        
//         {/* PAGE HEADER */}
//         <div className="text-center mb-16">
//           <h1 className="text-5xl md:text-6xl font-bold mb-4">
//             <span className="bg-gradient-to-r from-emerald-400 to-lime-300 bg-clip-text text-transparent">
//               Our Courses
//             </span>
//           </h1>
//           <p className="text-emerald-100/70 text-lg max-w-2xl mx-auto">
//             Choose from our comprehensive range of courses designed for learners at every level.
//           </p>
//         </div>

//         {/* COURSE CARD GRID */}
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
//           {courses.map((course) => {
//             const Icon = course.icon;
//             return (
//               <div
//                 key={course.id}
//                 className="group bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-800/60 rounded-2xl overflow-hidden hover:border-lime-400/60 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-emerald-500/20"
//               >
                
//                 {/* IMAGE */}
//                 <div className="relative h-64 overflow-hidden">
//                   <img
//                     src={course.image}
//                     alt={course.title}
//                     className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
//                   />
//                   <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/60 to-transparent" />

//                   <div className="absolute top-4 right-4 px-3 py-1.5 bg-lime-400 text-emerald-950 rounded-full text-sm font-semibold">
//                     {Math.round(
//                       ((course.originalPrice - course.price) / course.originalPrice) * 100
//                     )}% OFF
//                   </div>

//                   <div className="absolute bottom-4 left-4 flex items-center space-x-2">
//                     <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-lime-300 rounded-lg flex items-center justify-center">
//                       <Icon size={20} className="text-emerald-950" />
//                     </div>
//                   </div>
//                 </div>

//                 {/* CONTENT */}
//                 <div className="p-6">
                  
//                   {/* TAG + RATING */}
//                   <div className="flex items-center justify-between mb-3">
//                     <span className="px-3 py-1 bg-emerald-600/20 border border-emerald-500/40 rounded-full text-lime-300 text-xs font-medium">
//                       {course.level}
//                     </span>

//                     <div className="flex items-center space-x-1">
//                       <Star className="fill-yellow-400 text-yellow-400" size={16} />
//                       <span className="text-white font-semibold">{course.rating}</span>
//                       <span className="text-emerald-100/60 text-sm">
//                         ({course.students.toLocaleString()})
//                       </span>
//                     </div>
//                   </div>

//                   {/* TITLE */}
//                   <h3 className="text-2xl font-bold mb-2 text-white group-hover:text-lime-300 transition-colors">
//                     {course.title}
//                   </h3>

//                   {/* DESCRIPTION */}
//                   <p className="text-emerald-100/70 text-sm mb-4 line-clamp-2">
//                     {course.description}
//                   </p>

//                   {/* META */}
//                   <div className="flex items-center space-x-4 mb-4 text-sm text-emerald-100/60">
//                     <div className="flex items-center space-x-1">
//                       <Clock size={16} />
//                       <span>{course.duration}</span>
//                     </div>
//                     <div className="flex items-center space-x-1">
//                       <BookOpen size={16} />
//                       <span>{course.lessons} lessons</span>
//                     </div>
//                     <div className="flex items-center space-x-1">
//                       <Users size={16} />
//                       <span>{course.students.toLocaleString()}</span>
//                     </div>
//                   </div>

//                   {/* FEATURES */}
//                   <div className="mb-4">
//                     <p className="text-emerald-100/80 text-sm mb-2">What's included:</p>
//                     <div className="grid grid-cols-2 gap-2">
//                       {course.features.map((feature, idx) => (
//                         <div
//                           key={idx}
//                           className="flex items-center space-x-1.5 text-xs text-emerald-50/80"
//                         >
//                           <div className="w-1.5 h-1.5 bg-lime-300 rounded-full" />
//                           <span>{feature}</span>
//                         </div>
//                       ))}
//                     </div>
//                   </div>

//                   {/* PRICE + BUTTONS */}
//                   <div className="flex items-center justify-between pt-4 border-t border-emerald-800/60">
//                     <div>
//                       <div className="flex items-center space-x-2">
//                         <span className="text-3xl font-bold text-white">
//                           ₹{course.price}
//                         </span>
//                         <span className="text-lg text-emerald-200/60 line-through">
//                           ₹{course.originalPrice}
//                         </span>
//                       </div>
//                       <p className="text-xs text-emerald-100/60">One-time payment</p>
//                     </div>

//                     <div className="flex flex-col space-y-2">
//                       <Link
//                         to={`/checkout/${course.id}`}
//                         className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-lime-300 text-emerald-950 rounded-lg font-semibold text-sm transition-all duration-300 hover:shadow-xl hover:shadow-emerald-400/40 hover:scale-105 text-center"
//                       >
//                         Enroll Now
//                       </Link>

//                       <Link
//                         to={`/course/${course.id}`}
//                         className="px-6 py-2.5 bg-emerald-950 border border-emerald-700 rounded-lg font-semibold text-sm transition-all duration-300 hover:border-lime-300 text-emerald-100/90 text-center"
//                       >
//                         Learn More
//                       </Link>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         {/* CTA SECTION */}
//         <div className="mt-16 p-8 bg-gradient-to-r from-emerald-600/20 to-lime-500/20 border border-emerald-500/40 rounded-2xl text-center max-w-4xl mx-auto shadow-xl shadow-emerald-900/40">
//           <h3 className="text-2xl font-bold mb-3 text-white">
//             Not sure which course is right for you?
//           </h3>
//           <p className="text-emerald-100/80 mb-6">
//             Request a free orientation to find the course that suits your learning goals.
//           </p>
//           <Link
//             to="/contact"
//             className="inline-block px-8 py-3 bg-gradient-to-r from-emerald-500 to-lime-300 text-emerald-900 rounded-lg font-semibold transition-all duration-300 hover:shadow-xl hover:shadow-emerald-400/50 hover:scale-105"
//           >
//             Book Free Consultation
//           </Link>
//         </div>

//       </div>
//     </div>
//   );
// }

// export default Courses;
