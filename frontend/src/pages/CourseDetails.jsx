import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  Users,
  Star,
  BookOpen,
  CheckCircle,
  Gift,
  Award,
  Video,
  FileText,
  Download,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';

function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedModule, setExpandedModule] = useState(0);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const data = await api.get(`/api/courses/${id}`, { ttl: 60000 });

        if (data.success) {
          setCourse(data.data);
        } else {
          setError(data.message || 'Course not found');
        }
      } catch (error) {
        console.error('Error fetching course:', error);
        setError('Failed to load course details');
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-[#003C42] flex items-center justify-center">
        <div className="text-white text-xl">Loading Course Details...</div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-[#003C42] flex items-center justify-center">
        <div className="text-red-500 text-xl">Error: {error || 'Course not found'}</div>
      </div>
    );
  }

  const totalBonusValue = course.bonuses ? course.bonuses.reduce(
    (sum, b) => sum + (parseInt(b.value.replace('₹', '')) || 0),
    0
  ) : 0;

  return (
    <div className="min-h-screen pt-24 pb-20 bg-[#003C42]">
      {/* HEADER BANNER */}
      <div className="relative h-96 bg-gradient-to-br from-green-900 to-black overflow-hidden">
        <img
          src={course.thumbnail || 'https://via.placeholder.com/150'}
          alt={course.title || 'Course Image'}
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />

        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl">
              <div className="inline-block px-3 py-1.5 bg-green-600/20 border border-green-500/30 rounded-full mb-4">
                <span className="text-green-300 font-medium text-sm">{course.level || 'N/A'}</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold mb-3 text-white">
                {course.title || 'Course Title'}
              </h1>

              <p className="text-xl text-gray-300 mb-6">{course.shortDescription || course.description || 'Course Description'}</p>

              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center space-x-2">
                  {course.instructorImage && (
                    <img
                      src={course.instructorImage}
                      alt={course.instructor || 'Instructor'}
                      className="w-10 h-10 rounded-full"
                    />
                  )}
                  <div>
                    <p className="text-white font-medium">{course.instructor || 'N/A'}</p>
                    <p className="text-gray-400 text-xs whitespace-pre-line">{course.instructorBio || 'N/A'}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-1">
                  <Star className="fill-green-500 text-green-500" size={18} />
                  <span className="text-white font-semibold">{course.rating ? course.rating.average : 'N/A'}</span>
                  <span className="text-gray-400">
                    ({course.rating ? course.rating.count.toLocaleString() : '0'} reviews)
                  </span>
                </div>

                <div className="flex items-center space-x-1 text-gray-300">
                  <Users size={18} />
                  <span>{course.totalStudents ? course.totalStudents.toLocaleString() : '0'} students</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="container mx-auto px-4 -mt-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT CONTENT */}
          <div className="lg:col-span-2">
            <div className="bg-[#002F34] border border-green-900 rounded-2xl p-8 mb-8">
              <h2 className="text-3xl font-bold mb-4 text-white">About This Course</h2>
              <p className="text-gray-300 leading-relaxed mb-6 whitespace-pre-line">{course.description || 'No description available.'}</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-green-700/20 rounded-lg">
                  <Clock className="mx-auto mb-2 text-green-300" size={24} />
                  <div className="text-xl font-bold text-white">{course.duration || 'N/A'}</div>
                  <div className="text-xs text-gray-400">Duration</div>
                </div>

                <div className="text-center p-4 bg-green-700/20 rounded-lg">
                  <BookOpen className="mx-auto mb-2 text-green-300" size={24} />
                  <div className="text-xl font-bold text-white">{course.totalLessons || 'N/A'}</div>
                  <div className="text-xs text-gray-400">Lessons</div>
                </div>
              </div>

              {course.highlights && course.highlights.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold mb-3 text-white">What You'll Learn</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {course.highlights.map((item, i) => (
                      <div key={i} className="flex items-start space-x-2">
                        <CheckCircle className="text-green-400" size={18} />
                        <span className="text-gray-300 text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* CURRICULUM */}
            {course.modules && course.modules.length > 0 && (
              <div className="bg-[#002F34] border border-green-900 rounded-2xl p-8 mb-8">
                <h2 className="text-3xl font-bold mb-6 text-white">Course Curriculum</h2>

                {course.modules.map((module, index) => (
                  <div
                    key={index}
                    className="border border-green-800 rounded-lg overflow-hidden"
                  >
                    <button
                      onClick={() =>
                        setExpandedModule(expandedModule === index ? -1 : index)
                      }
                      className="w-full flex items-center justify-between p-4 bg-green-900/20 hover:bg-green-900/30 transition"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-r from-green-600 to-emerald-500 rounded-lg flex items-center justify-center font-bold text-white">
                          {index + 1}
                        </div>

                        <div>
                          <h3 className="font-semibold text-white">{module.title || 'Module Title'}</h3>
                          <p className="text-sm text-gray-400">
                            {module.lessons || 'N/A'} lessons · {module.duration || 'N/A'}
                          </p>
                        </div>
                      </div>

                      {expandedModule === index ? (
                        <ChevronUp className="text-green-400" size={20} />
                      ) : (
                        <ChevronDown className="text-gray-400" size={20} />
                      )}
                    </button>

                    {expandedModule === index && module.topics && module.topics.length > 0 && (
                      <div className="p-4 bg-green-950/40 border-t border-green-800">
                        {module.topics.map((topic, i) => (
                          <div
                            key={i}
                            className="flex items-center space-x-3 text-gray-300 text-sm mb-2"
                          >
                            <FileText className="text-green-400" size={16} />
                            <span>{topic}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* BONUSES */}
            {course.bonuses && course.bonuses.length > 0 && (
              <div className="bg-gradient-to-br from-green-700/30 to-emerald-500/20 border border-green-900 rounded-2xl p-8">
                <div className="flex items-center space-x-2 mb-4">
                  <Gift className="text-green-400" size={28} />
                  <h2 className="text-3xl font-bold text-white">Exclusive Bonuses</h2>
                </div>

                <p className="text-gray-300 mb-6">
                  Get ₹{totalBonusValue} worth of bonuses absolutely FREE!
                </p>

                {course.bonuses.map((bonus, index) => (
                  <div
                    key={index}
                    className="p-4 bg-green-950/40 border border-green-800 rounded-lg mb-3"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-white">{bonus.title || 'Bonus Title'}</h4>
                      <span className="text-green-400 font-bold">{bonus.value || 'N/A'}</span>
                    </div>
                    <p className="text-gray-400 text-xs">{bonus.description || 'N/A'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div className="bg-[#002F34] border border-green-900 rounded-2xl p-6 shadow-xl">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-4xl font-bold text-white">
                        ₹{course.price || 'N/A'}
                      </span>
                      <span className="text-xl text-gray-500 line-through">
                        ₹{course.originalPrice || 'N/A'}
                      </span>
                    </div>

                    {course.originalPrice && course.price && course.originalPrice > course.price && (
                      <div className="px-3 py-1 bg-green-600 rounded-full">
                        <span className="text-white font-bold text-sm">
                          {Math.round(
                            ((course.originalPrice - course.price) /
                              course.originalPrice) *
                            100
                          )}
                          % OFF
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-gray-400 text-sm">Limited time offer</p>
                </div>

                {/* ENROLL BUTTON */}
                <Link
                  to={`/checkout/${course._id}`}
                  className="block w-full py-4 bg-gradient-to-r from-green-600 to-emerald-500 rounded-lg font-bold text-lg text-center text-white hover:scale-105 transition mb-3"
                >
                  Enroll Now
                </Link>

                {/* FREE ORIENTATION */}
                <Link
                  to="/contact"
                  className="block w-full py-4 bg-green-900 border border-green-700 rounded-lg text-white text-center hover:border-green-400 transition mb-6"
                >
                  Free Orientation
                </Link>

                {/* COURSE INCLUDES */}
                <div className="space-y-3 mb-6">
                  <h4 className="font-semibold text-white mb-3">
                    This course includes:
                  </h4>

                  {/* Dynamic Features from DB */}
                  {course.features && course.features.length > 0 ? (
                    course.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-3 text-gray-300">
                        <CheckCircle className="text-green-400" size={18} />
                        <span>{feature}</span>
                      </div>
                    ))
                  ) : (
                    /* Fallback Static Features */
                    [
                      { icon: Video, text: `${course.duration || 'N/A'} on-demand video` },
                      { icon: FileText, text: 'Downloadable resources' },
                      { icon: Award, text: 'Certificate of completion' },
                      { icon: Users, text: 'Community access' },
                      { icon: Download, text: 'Lifetime access' }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center space-x-3 text-gray-300">
                        <item.icon className="text-green-400" size={18} />
                        <span>{item.text}</span>
                      </div>
                    ))
                  )}
                </div>

                {/* GUARANTEE */}
                {/* <div className="pt-6 border-t border-green-900 text-center">
                  <p className="text-green-400 font-semibold mb-2">
                    30-Day Money-Back Guarantee
                  </p>
                  <p className="text-gray-400 text-xs">
                    No risk. Get a full refund if not satisfied.
                  </p>
                </div> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CourseDetails;
