import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, User, ArrowLeft, Tag, Share2, Facebook, Twitter, Instagram, Youtube, MessageCircle, Send } from 'lucide-react';
import { submitLead as submitLeadApi, buildWhatsAppLeadUrl } from '../services/leadsApi';
import { api } from '../lib/api';

function BlogPost() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState({ submitting: false, success: false, error: '' });
  const [waLeadPreview, setWaLeadPreview] = useState(null);
  const submitLockRef = useRef(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      // First try fetching by slug; a 404 throws, so fall back to the id lookup
      let data = await api.get(`/api/public/blogs/${id}`, { ttl: 60000 }).catch(() => ({ success: false }));

      if (!data.success) {
        // Fallback to fetch by ID if slug not found (for compatibility)
        data = await api.get(`/api/public/blogs/id/${id}`, { ttl: 60000 }).catch(() => ({ success: false }));
      }

      if (data.success) {
        setPost(data.data);
      }
    } catch (error) {
      console.error('Error fetching blog post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const submitLead = async (e) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    submitLockRef.current = true;
    setFormStatus({ submitting: true, success: false, error: '' });

    const phone = (formData.phone || '').replace(/\s+/g, '');
    if (!formData.name?.trim() || formData.name.trim().length < 2) {
      setFormStatus({ submitting: false, success: false, error: 'Please enter your name.' });
      submitLockRef.current = false;
      return;
    }
    if (phone.length < 10) {
      setFormStatus({ submitting: false, success: false, error: 'Please enter a valid phone number.' });
      submitLockRef.current = false;
      return;
    }
    if (!formData.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setFormStatus({ submitting: false, success: false, error: 'Please enter a valid email.' });
      submitLockRef.current = false;
      return;
    }

    try {
      const messageParts = [
        post?.title ? `Article: ${post.title}` : '',
        formData.message?.trim() || '',
      ].filter(Boolean);
      await submitLeadApi({
        name: formData.name.trim(),
        phone,
        email: formData.email.trim(),
        source: 'blog',
        interest: '',
        message: messageParts.join('\n\n'),
        city: '',
      });
      setWaLeadPreview({
        name: formData.name.trim(),
        interest: post?.title ? `Blog: ${post.title}` : 'Blog',
      });
      setFormStatus({ submitting: false, success: true, error: '' });
      setFormData({ name: '', phone: '', email: '', message: '' });
    } catch (error) {
      setFormStatus({
        submitting: false,
        success: false,
        error: error?.message || 'Network error. Please try again.',
      });
    } finally {
      submitLockRef.current = false;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Blog Post Not Found</h1>
          <Link to="/blog" className="text-lime-300 hover:text-lime-200">← Back to Blog</Link>
        </div>
      </div>
    );
  }

  const shareUrl = window.location.href;

  return (
    <div className="min-h-screen pt-24 pb-20 bg-gradient-to-b from-[#001E1A] via-[#003129] to-[#000F0D]">

      {/* BACK BUTTON */}
      <div className="container mx-auto px-4 mb-8">
        <Link
          to="/blog"
          className="inline-flex items-center space-x-2 text-emerald-200/80 hover:text-lime-300 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back to Blog</span>
        </Link>
      </div>

      {/* HERO IMAGE */}
      <div className="relative h-96 mb-12 overflow-hidden">
        <img
          src={post.image}
          alt={post.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
        <div className="absolute bottom-8 left-8 right-8">
          <div className="container mx-auto">
            <div className="max-w-4xl">
              <div className="inline-block px-3 py-1.5 bg-lime-400 text-emerald-950 rounded-full mb-4 text-sm font-semibold">
                {post.category}
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
                {post.title}
              </h1>
              <div className="flex items-center space-x-6 text-emerald-200/80">
                <div className="flex items-center space-x-2">
                  <User size={18} />
                  <span>{post.author}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar size={18} />
                  <span>{new Date(post.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock size={18} />
                  <span>{post.readTime}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3-COLUMN LAYOUT CONTENT */}
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Content Details / Headings */}
          <div className="lg:col-span-3 order-2 lg:order-1 space-y-8">
            <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-6 shadow-xl shadow-black/40 sticky top-24">
              <h3 className="text-xl font-bold text-white mb-4 border-b border-emerald-700/50 pb-2">About This Article</h3>
              
              <div className="space-y-4 mb-6">
                 <div>
                    <h4 className="text-sm text-emerald-400">Category</h4>
                    <p className="text-emerald-100 font-medium">{post.category}</p>
                 </div>
                 <div>
                    <h4 className="text-sm text-emerald-400">Author</h4>
                    <p className="text-emerald-100 font-medium">{post.author}</p>
                 </div>
                 <div>
                    <h4 className="text-sm text-emerald-400">Published</h4>
                    <p className="text-emerald-100 font-medium">{post.publishedDate ? new Date(post.publishedDate).toLocaleDateString() : 'N/A'}</p>
                 </div>
                 <div>
                    <h4 className="text-sm text-emerald-400">Read Time</h4>
                    <p className="text-emerald-100 font-medium">{post.readTime || '5 min'}</p>
                 </div>
              </div>

              {/* TAGS */}
              <div className="mb-4">
                 <h4 className="text-sm text-emerald-400 mb-2">Tags</h4>
                 <div className="flex flex-wrap gap-2">
                   {post.tags && post.tags.map((tag, index) => (
                     <span
                       key={index}
                       className="inline-flex items-center space-x-1 px-2 py-1 bg-emerald-900/60 border border-emerald-700 rounded text-xs text-emerald-200"
                     >
                       <Tag size={12} />
                       <span>{tag}</span>
                     </span>
                   ))}
                 </div>
              </div>
            </div>
          </div>

          {/* MIDDLE COLUMN: Article Content & Social Share */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <article className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-6 md:p-10 shadow-xl shadow-black/40 mb-8">
              <div
                className="prose prose-lg prose-invert max-w-none text-emerald-50 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            </article>

            {/* SHARE SECTION */}
            <div className="bg-gradient-to-r from-emerald-600/20 to-lime-500/20 border border-emerald-500/40 rounded-2xl p-6 mb-8 text-center">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center justify-center space-x-2">
                  <Share2 size={20} />
                  <span>Share this article</span>
                </h3>

                <div className="flex justify-center space-x-3">
                  <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center justify-center text-white transition-colors" aria-label="Share on Facebook">
                    <Facebook size={18} />
                  </a>
                  <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-blue-400 hover:bg-blue-500 rounded-lg flex items-center justify-center text-white transition-colors" aria-label="Share on Twitter">
                    <Twitter size={18} />
                  </a>
                  <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-blue-700 hover:bg-blue-800 rounded-lg flex items-center justify-center text-white transition-colors" aria-label="Share on LinkedIn">
                    <MessageCircle size={18} />
                  </a>
                </div>
            </div>
            
            {/* SOCIAL MEDIA LINKS */}
            <div className="bg-gradient-to-br from-emerald-950 to-slate-950 border border-emerald-700/60 rounded-2xl p-6 text-center">
              <h3 className="text-lg font-bold text-white mb-4">Follow Us</h3>
              <div className="flex justify-center space-x-4">
                <a href="https://www.instagram.com/digiwealthhq/" target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-xl flex items-center justify-center text-white transition-all shadow-lg">
                  <Instagram size={20} />
                </a>
                
                <a href="https://t.me/DigiwealthHQ" target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-blue-500 hover:bg-blue-600 rounded-xl flex items-center justify-center text-white transition-all shadow-lg">
                  <MessageCircle size={20} />
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Lead Generation Form */}
          <div className="lg:col-span-3 order-3 space-y-8">
            <div className="bg-gradient-to-br from-emerald-900 to-slate-900 border border-emerald-500/60 rounded-2xl p-6 shadow-2xl shadow-emerald-900/30 sticky top-24">
              <h3 className="text-xl font-bold mb-2 text-white text-center">Interested?</h3>
              <p className="text-sm text-emerald-200/80 mb-6 text-center">Submit your details and we will get back to you with more info.</p>

              <form onSubmit={submitLead} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-emerald-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    required
                    className="w-full px-3 py-2 bg-emerald-950/50 border border-emerald-700 rounded focus:border-lime-400 focus:outline-none focus:ring-1 focus:ring-lime-400 text-white text-sm"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-emerald-300 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    required
                    className="w-full px-3 py-2 bg-emerald-950/50 border border-emerald-700 rounded focus:border-lime-400 focus:outline-none focus:ring-1 focus:ring-lime-400 text-white text-sm"
                    placeholder="+91..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-emerald-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                    className="w-full px-3 py-2 bg-emerald-950/50 border border-emerald-700 rounded focus:border-lime-400 focus:outline-none focus:ring-1 focus:ring-lime-400 text-white text-sm"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-emerald-300 mb-1">Message (Optional)</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleFormChange}
                    rows="3"
                    className="w-full px-3 py-2 bg-emerald-950/50 border border-emerald-700 rounded focus:border-lime-400 focus:outline-none focus:ring-1 focus:ring-lime-400 text-white text-sm resize-none"
                    placeholder="I am interested in..."
                  ></textarea>
                </div>

                {formStatus.success && (
                  <div className="space-y-3 p-3 bg-emerald-800/50 border border-emerald-500 rounded text-emerald-200 text-xs text-center">
                    <p>Thank you! Your inquiry has been submitted successfully.</p>
                    {waLeadPreview && (
                      <a
                        href={buildWhatsAppLeadUrl(waLeadPreview)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center rounded-lg bg-[#25D366] py-2 font-semibold text-white hover:opacity-95"
                      >
                        Chat on WhatsApp
                      </a>
                    )}
                  </div>
                )}
                {formStatus.error && (
                  <div className="p-3 bg-red-900/50 border border-red-500 rounded text-red-200 text-xs text-center">
                    {formStatus.error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={formStatus.submitting}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-lime-400 hover:from-emerald-400 hover:to-lime-300 text-slate-900 font-bold rounded-lg transition-all shadow-lg flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {formStatus.submitting ? (
                    <span className="animate-pulse">Submitting...</span>
                  ) : (
                    <>
                      <span>Send Inquiry</span>
                      <Send size={16} />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}

export default BlogPost;