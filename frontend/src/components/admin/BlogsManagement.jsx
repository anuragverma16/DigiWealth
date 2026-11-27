import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, EyeOff, Tag } from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

function BlogsManagement() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [content, setContent] = useState('');
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    image: '',
    category: 'Uncategorized',
    author: '',
    metaTitle: '',
    metaDescription: '',
    tags: []
  });

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline'],
      [{ color: [] }, { background: [] }],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link', 'image'],
      ['clean']
    ]
  };

  const quillFormats = [
    'header',
    'bold',
    'italic',
    'underline',
    'color',
    'background',
    'list',
    'bullet',
    'link',
    'image'
  ];

  // Temporarily handling tags as comma-separated string for input
  const [tagsInput, setTagsInput] = useState('');

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/blogs`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setBlogs(data.data);
      }
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleEditClick = (blog) => {
    setEditingBlog(blog);
    setStatusMessage({ type: '', text: '' });
    setFormData({
        title: blog.title || '',
        slug: blog.slug || '',
        image: blog.image || '',
        category: blog.category || 'Uncategorized',
        author: blog.author || '',
        metaTitle: blog.metaTitle || '',
        metaDescription: blog.metaDescription || '',
        tags: blog.tags || []
    });
    setContent(blog.content || '');
    setTagsInput(blog.tags ? blog.tags.join(', ') : '');
    setShowCreateForm(true);
  };

  const handleCancelEdit = () => {
    setEditingBlog(null);
    setShowCreateForm(false);
    setStatusMessage({ type: '', text: '' });
    setFormData({
        title: '',
        slug: '',
        image: '',
        category: 'Uncategorized',
        author: '',
        metaTitle: '',
        metaDescription: '',
        tags: []
    });
    setContent('');
    setTagsInput('');
  };

  const getPlainTextFromHtml = (htmlString) => {
    return htmlString.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  };

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w ]+/g, '')
      .replace(/\s+/g, '-');
  };

  const createBlog = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: '', text: '' });

    if (!formData.title.trim()) {
      setStatusMessage({ type: 'error', text: 'Title is required.' });
      return;
    }
    if (!getPlainTextFromHtml(content)) {
      setStatusMessage({ type: 'error', text: 'Content is required.' });
      return;
    }

    setSaving(true);
    
    const submittedTags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
    const payload = {
      ...formData,
      slug: formData.slug.trim() || generateSlug(formData.title),
      content,
      tags: submittedTags
    };

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/blogs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (data.success) {
        setStatusMessage({ type: 'success', text: 'Blog created successfully.' });
        handleCancelEdit();
        fetchBlogs();
      } else {
        setStatusMessage({ type: 'error', text: data.message || 'Failed to create blog.' });
      }
    } catch (error) {
      console.error('Error creating blog:', error);
      setStatusMessage({ type: 'error', text: 'Something went wrong while creating the blog.' });
    } finally {
      setSaving(false);
    }
  };

  const updateBlog = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: '', text: '' });

    if (!formData.title.trim()) {
      setStatusMessage({ type: 'error', text: 'Title is required.' });
      return;
    }
    if (!getPlainTextFromHtml(content)) {
      setStatusMessage({ type: 'error', text: 'Content is required.' });
      return;
    }

    setSaving(true);

    const submittedTags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
    const payload = {
      ...formData,
      slug: formData.slug.trim() || generateSlug(formData.title),
      content,
      tags: submittedTags
    };

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/blogs/${editingBlog._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (data.success) {
        setStatusMessage({ type: 'success', text: 'Blog updated successfully.' });
        handleCancelEdit();
        fetchBlogs();
      } else {
        setStatusMessage({ type: 'error', text: data.message || 'Failed to update blog.' });
      }
    } catch (error) {
      console.error('Error updating blog:', error);
      setStatusMessage({ type: 'error', text: 'Something went wrong while updating the blog.' });
    } finally {
      setSaving(false);
    }
  };

  const deleteBlog = async (id) => {
    if (window.confirm('Are you sure you want to delete this blog post?')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/admin/blogs/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const data = await response.json();
        if (data.success) {
          fetchBlogs();
        }
      } catch (error) {
        console.error('Error deleting blog:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Blog Management</h2>
        <button
          onClick={editingBlog ? handleCancelEdit : () => setShowCreateForm(!showCreateForm)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center space-x-2 text-white"
        >
          <Plus size={20} />
          <span>{showCreateForm ? 'Cancel' : 'Add Blog Post'}</span>
        </button>
      </div>
      {statusMessage.text && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${statusMessage.type === 'success'
            ? 'bg-emerald-900/30 border-emerald-700 text-emerald-300'
            : 'bg-red-900/30 border-red-700 text-red-300'
            }`}
        >
          {statusMessage.text}
        </div>
      )}

      {showCreateForm && (
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h3 className="text-xl font-bold text-white mb-4">{editingBlog ? 'Edit Blog Post' : 'Create New Blog Post'}</h3>
          <form onSubmit={editingBlog ? updateBlog : createBlog} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Slug (auto-generated if empty)</label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  placeholder="e.g. my-first-blog"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Author</label>
                <input
                  type="text"
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Category</label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">Featured Image URL</label>
                <input
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  required
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">Blog Content (HTML Supported)</label>
                <div className="bg-white rounded text-black">
                  <ReactQuill
                    theme="snow"
                    value={content}
                    onChange={setContent}
                    modules={quillModules}
                    formats={quillFormats}
                    placeholder="Write your blog content here..."
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Use toolbar for headings, colors, formatting, links, and images.</p>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">Live Preview</label>
                <div className="bg-gray-900 border border-gray-600 rounded p-4 text-gray-100 max-h-96 overflow-y-auto">
                  <div dangerouslySetInnerHTML={{ __html: content }} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Meta Title</label>
                <input
                  type="text"
                  name="metaTitle"
                  value={formData.metaTitle}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Meta Description</label>
                <input
                  type="text"
                  name="metaDescription"
                  value={formData.metaDescription}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">Tags (Comma separated)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Trading, Forex, Tips"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : (editingBlog ? 'Update Blog' : 'Create Blog')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Blog List Grid */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Title/Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Author</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {blogs.map((blog) => (
                <tr key={blog._id} className="hover:bg-gray-700">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-white">{blog.title}</div>
                    <div className="text-xs text-gray-400">{new Date(blog.publishedDate).toLocaleDateString()}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300">{blog.author}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">
                      {blog.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-3">
                      <button
                        onClick={() => handleEditClick(blog)}
                        className="text-blue-400 hover:text-blue-300 transition-colors"
                        title="Edit Blog"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => deleteBlog(blog._id)}
                        className="text-red-400 hover:text-red-300 transition-colors"
                        title="Delete Blog"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {blogs.length === 0 && (
                  <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-gray-400">
                          No blog posts found.
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default BlogsManagement;
