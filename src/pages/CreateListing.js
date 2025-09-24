import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { marketplaceAPI } from '../services/api';
import { ArrowLeft, Upload, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const CLOUDINARY_UPLOAD_PRESET = "unsigned"; // Replace with your actual preset name
const CLOUDINARY_CLOUD_NAME = "dzorh6h4o"; // Replace with your Cloudinary cloud name

const CreateListing = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'smartphones',
    condition: 'good',
    listingType: 'sell',
    price: '',
    brand: '',
    model: '',
    images: [],
  });

  const categories = [
    { value: 'smartphones', label: 'Smartphones' },
    { value: 'laptops', label: 'Laptops' },
    { value: 'tablets', label: 'Tablets' },
    { value: 'televisions', label: 'Televisions' },
    { value: 'gaming_consoles', label: 'Gaming Consoles' },
    { value: 'headphones', label: 'Headphones' },
    { value: 'cameras', label: 'Cameras' },
    { value: 'spare_parts', label: 'Spare Parts' },
    { value: 'other', label: 'Other' }
  ];

  const conditions = [
    'excellent',
    'good',
    'fair',
    'poor',
    'for_parts'
  ];

  const listingTypes = [
    'sell',
    'donate',
    'exchange'
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Upload images to Cloudinary
  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaders = files.map(file => {
        const form = new FormData();
        form.append("file", file);
        form.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

        return fetch(
          `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
          {
            method: "POST",
            body: form
          }
        )
        .then(res => res.json());
      });
      const responses = await Promise.all(uploaders);
      const uploadedUrls = responses.map(res => res.secure_url);
      setImages(prev => [...prev, ...uploadedUrls]);
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls]
      }));
      toast.success(`${uploadedUrls.length} image(s) uploaded`);
    } catch {
      toast.error("Upload failed - please try again");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.listingType === 'sell' && !formData.price) {
      toast.error('Please enter a price');
      return;
    }
    setLoading(true);
    try {
      await marketplaceAPI.createItem({
        ...formData,
        images,
      });
      toast.success('Listing created successfully!');
      navigate('/marketplace');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/marketplace')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Marketplace
        </button>

        <div className="card">
          <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
            <Plus size={28} />
            <span>Create New Listing</span>
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="form-label">Title *</label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., iPhone 12 Pro - Excellent Condition"
                className="input-field"
              />
            </div>

            <div>
              <label className="form-label">Description *</label>
              <textarea
                name="description"
                required
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe your item in detail..."
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="input-field"
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Condition *</label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  className="input-field"
                >
                  {conditions.map(cond => (
                    <option key={cond} value={cond}>
                      {cond.charAt(0).toUpperCase() + cond.slice(1).replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Listing Type *</label>
                <select
                  name="listingType"
                  value={formData.listingType}
                  onChange={handleChange}
                  className="input-field"
                >
                  {listingTypes.map(type => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {formData.listingType === 'sell' && (
                <div>
                  <label className="form-label">Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    required={formData.listingType === 'sell'}
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="0"
                    className="input-field"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Brand</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="e.g., Apple"
                  className="input-field"
                />
              </div>

              <div>
                <label className="form-label">Model</label>
                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  placeholder="e.g., iPhone 12 Pro"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Photos</label>
              <input
                type="file"
                accept="image/*"
                className="input-field"
                onChange={handleImageChange}
                multiple
              />
              <div className="flex gap-2 mt-2 flex-wrap">
                {images.map((img, idx) => (
                  <img key={idx} src={img} alt={`upload-${idx}`} className="h-16 w-16 rounded" />
                ))}
              </div>
              {uploading && <div>Uploading images...</div>}
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/marketplace')}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || uploading}
                className="btn-primary disabled:opacity-50"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="spinner-sm mr-2"></div>
                    Creating...
                  </div>
                ) : (
                  'Create Listing'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateListing;
