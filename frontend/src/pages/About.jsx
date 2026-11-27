import { Target, Eye, Award, TrendingUp, Users, Globe, CheckCircle } from 'lucide-react';
import InstructorCard from '../components/InstructorCard';

function About() {
  const instructors = 
    [
  {
    name: 'Kamal Hooda',
    role: 'Chief Trading Strategist',
    image: 'Digi_1.jpeg',
    bio: 'Leads quantitative research and strategy development with a focus on mathematics-driven, probability-based trading systems. His work centers on market structure analysis, advanced technical frameworks, and risk-controlled execution across Indian and global markets.',
    specialization: 'Quantitative Trading, Market Structure & Risk-Controlled Execution',
    quote: 'Consistency is not luck — it is engineered.',
  },
  {
    name: 'Rakesh',
    role: 'Execution & Trade Operations',
    image: 'Digi_2.jpeg',
    bio: 'Responsible for trade execution, operational discipline, and process adherence across defined strategies. Ensures all trades are executed precisely as designed, with strict alignment to risk controls and execution rules.',
    specialization: 'Execution Discipline & Operational Accuracy',
  },
  {
    name: 'Dharmveer Singh',
    role: 'Capital Management & Opportunity Monitoring',
    image: 'Digi_3.jpeg',
    bio: 'Manages deployed capital and continuously monitors emerging opportunities. Acts as a control layer between available capital and actionable setups, escalating opportunities for strategic review and executing strictly as per approved frameworks.',
    specialization: 'Capital Protection & Opportunity Control',
  }
  ];

  const achievements = [
    { number: '8,000+', label: 'Active Students' },
    { number: '95%', label: 'Success Rate' },
    { number: '50+', label: 'Countries Reached' },
    { number: '4.9/5', label: 'Average Rating' },
  ];

  const values = [
    {
      icon: Target,
      title: 'Excellence',
      description: 'We maintain the highest standards in trading education and support.',
    },
    {
      icon: Users,
      title: 'Community',
      description: 'Building a supportive network of traders helping each other succeed.',
    },
    {
      icon: TrendingUp,
      title: 'Results-Driven',
      description: 'Focused on practical strategies that deliver real trading results.',
    },
    {
      icon: Award,
      title: 'Integrity',
      description: 'Honest, transparent, and ethical in all our educational practices.',
    },
  ];

  const certifications = [
    'Accredited by International Trading Education Council',
    'Certified by Financial Markets Association',
    'Member of Global Trading Educators Network',
    'ISO 9001:2015 Certified Educational Institution',
  ];

  return (
    <div className="min-h-screen pt-24 pb-20 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] text-white">

      {/* HERO SECTION */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/10 via-transparent to-lime-300/10" />
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-emerald-300 to-lime-300 bg-clip-text text-transparent">
                About Digi Wealth
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-emerald-100 leading-relaxed px-4 sm:px-0">
              We transform aspiring traders into consistently profitable professionals with world-class
              education, proven strategies, and premium mentorship.
            </p>
          </div>
        </div>
      </section>

      {/* ACHIEVEMENTS */}
      <section className="py-20 px-4 bg-gradient-to-b from-[#000F0D] to-[#001A16]">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8 max-w-5xl mx-auto">
            {achievements.map((achievement, idx) => (
              <div
                key={idx}
                className="text-center p-6 bg-gray-900 border border-gray-800 rounded-xl hover:border-emerald-400/40 transition-all duration-300 hover:scale-105"
              >
                <div className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-lime-300 bg-clip-text text-transparent mb-2">
                  {achievement.number}
                </div>
                <div className="text-emerald-200 text-sm">{achievement.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MISSION / VISION */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            
            {/* MISSION */}
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <Target className="text-emerald-400" size={32} />
                <h2 className="text-3xl font-bold">Our Mission</h2>
              </div>
              <p className="text-emerald-100 leading-relaxed mb-6">
                At Digi Wealth, our mission is to democratize financial education and empower individuals
                worldwide to master intelligent trading.
              </p>
              <p className="text-emerald-100 leading-relaxed">
                We combine cutting-edge technology, psychological discipline, and proven strategies to
                deliver the most advanced trading education available.
              </p>
            </div>

            {/* VISION */}
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <Eye className="text-lime-300" size={32} />
                <h2 className="text-3xl font-bold">Our Vision</h2>
              </div>
              <p className="text-emerald-100 leading-relaxed mb-6">
                To become the world’s most trusted trading education institute, producing disciplined,
                profitable, and confident traders.
              </p>
              <p className="text-emerald-100 leading-relaxed">
                Our vision is a financially educated world where everyone can participate intelligently in
                global markets.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="py-20 px-4 bg-gradient-to-b from-[#000F0D] to-[#001A16]">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-emerald-400 to-lime-300 bg-clip-text text-transparent">
                Our Core Values
              </span>
            </h2>
            <p className="text-emerald-200 text-lg">The principles that guide everything we do</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {values.map((value, idx) => {
              const Icon = value.icon;
              return (
                <div
                  key={idx}
                  className="p-6 bg-gray-900 border border-gray-800 rounded-xl hover:border-emerald-400/40 transition-all duration-300 hover:scale-105 text-center"
                >
                  <div className="w-16 h-16 bg-gradient-to-r from-emerald-400 to-lime-300 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <Icon size={32} className="text-black" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                  <p className="text-emerald-200 text-sm">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* INSTRUCTORS */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#000a0d] via-[#001a1f] to-[#000f0d]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.12),_transparent_55%)]" />
        <div className="container relative z-10 mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <h2 className="mb-4 text-4xl font-bold md:text-5xl">
              <span className="bg-gradient-to-r from-emerald-400 to-lime-300 bg-clip-text text-transparent">
                Meet Our Expert Instructors
              </span>
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-emerald-200/90">
              Learn from industry veterans with decades of combined market experience
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-8">
            {instructors.map((i, idx) => {
              const bullets = String(i.specialization || '')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              return (
                <InstructorCard
                  key={idx}
                  name={i.name}
                  role={i.role}
                  image={i.image}
                  bullets={bullets}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* CERTIFICATIONS */}
      <section className="py-20 px-4 bg-gradient-to-b from-[#000F0D] to-[#001A16]">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto">
            
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4">
                <span className="bg-gradient-to-r from-emerald-400 to-lime-300 bg-clip-text text-transparent">
                  Credentials & Recognition
                </span>
              </h2>
              <p className="text-emerald-200 text-lg">
                Trusted and certified by leading global trading education bodies
              </p>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {certifications.map((cert, idx) => (
                  <div key={idx} className="flex items-start space-x-3">
                    <CheckCircle className="text-lime-300 flex-shrink-0 mt-1" size={20} />
                    <span className="text-emerald-100">{cert}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-8 border-t border-gray-700 text-center">
                <Globe className="mx-auto mb-4 text-emerald-400" size={40} />
                <h3 className="text-xl font-semibold mb-2">Global Recognition</h3>
                <p className="text-emerald-200">
                  Our programs are recognized across 50+ countries, making Digi Wealth one of the world’s
                  most respected trading academies.
                </p>
              </div>

            </div>

          </div>
        </div>
      </section>

    </div>
  );
}

export default About;
