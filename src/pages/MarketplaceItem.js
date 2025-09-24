import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { marketplaceAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, 
  MapPin, 
  Eye, 
  Heart, 
  MessageCircle, 
  Share2,
  Flag,
  User
} from 'lucide-react';
import toast from 'react-hot-toast';

const MarketplaceItem = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [item, setItem] = useState(null);
  const [relatedItems, setRelatedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showContactForm, setShowContactForm] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchItem();
  }, [id]);

  const fetchItem = async () => {
    try {
      setLoading(true);
      const response = await marketplaceAPI.getItem(id);
      setItem(response.data.data.item);
      setRelatedItems(response.data.data.relatedItems || []);
    } catch (error) {
      toast.error('Item not found');
      navigate('/marketplace');
    } finally {
      setLoading(false);
    }
  };

  const handleExpressInterest = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to contact seller');
      navigate('/login');
      return;
    }

    try {
      await marketplaceAPI.expressInterest(id, message);
      toast.success('Interest expressed successfully!');
      setShowContactForm(false);
      setMessage('');
      // Refresh item to show updated interested users
      fetchItem();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to express interest');
    }
  };

  const getConditionBadge = (condition) => {
    const badges = {
      excellent: 'badge-green',
      good: 'badge-blue',
      fair: 'badge-yellow',
      poor: 'badge-red',
      for_parts: 'badge-gray'
    };
    return badges[condition] || 'badge-gray';
  };

  const formatPrice = (price, listingType) => {
    if (listingType === 'donate') return 'Free';
    if (listingType === 'exchange') return 'Exchange';
    return `₹${price?.toLocaleString('en-IN') || 0}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="spinner-lg"></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Item not found</h2>
          <button onClick={() => navigate('/marketplace')} className="btn-primary">
            Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/marketplace')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Marketplace
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Image Gallery */}
          <div>
            <div className="mb-4">
              <img
                src={item.images[selectedImage] || '/api/placeholder/600/400'}
                alt={item.title}
                className="w-full h-96 object-cover rounded-lg"
              />
            </div>

            {item.images.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto">
                {item.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded border-2 ${
                      selectedImage === index ? 'border-primary-600' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${item.title} ${index + 1}`}
                      className="w-full h-full object-cover rounded"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Item Details */}
          <div>
            <div className="card">
              <div className="flex justify-between items-start mb-4">
                <h1 className="text-2xl font-bold text-gray-900">{item.title}</h1>
                <div className="flex items-center space-x-2">
                  <button className="text-gray-400 hover:text-red-500">
                    <Heart size={24} />
                  </button>
                  <button className="text-gray-400 hover:text-gray-600">
                    <Share2 size={24} />
                  </button>
                  <button className="text-gray-400 hover:text-gray-600">
                    <Flag size={24} />
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-4 mb-6">
                <span className="text-3xl font-bold text-primary-600">
                  {formatPrice(item.price, item.listingType)}
                </span>
                <span className={`badge ${getConditionBadge(item.condition)}`}>
                  {item.condition}
                </span>
                <span className="badge badge-purple">
                  {item.listingType}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                  <span className="text-gray-600">Category:</span>
                  <span className="ml-2 font-medium">{item.category}</span>
                </div>
                <div>
                  <span className="text-gray-600">Views:</span>
                  <span className="ml-2 font-medium flex items-center">
                    <Eye size={14} className="mr-1" />
                    {item.views}
                  </span>
                </div>
                {item.brand && (
                  <div>
                    <span className="text-gray-600">Brand:</span>
                    <span className="ml-2 font-medium">{item.brand}</span>
                  </div>
                )}
                {item.model && (
                  <div>
                    <span className="text-gray-600">Model:</span>
                    <span className="ml-2 font-medium">{item.model}</span>
                  </div>
                )}
              </div>

              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600 whitespace-pre-wrap">{item.description}</p>
              </div>

              {item.specifications && Object.keys(item.specifications).length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Specifications</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                    {Object.entries(item.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-gray-600">{key}:</span>
                        <span className="font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center text-gray-600 mb-6">
                <MapPin size={16} className="mr-2" />
                {item.address.city}, {item.address.state}
              </div>

              {/* Contact Seller */}
              {isAuthenticated && item.seller._id !== user?.id ? (
                <div className="space-y-4">
                  {!showContactForm ? (
                    <button
                      onClick={() => setShowContactForm(true)}
                      className="w-full btn-primary flex items-center justify-center"
                    >
                      <MessageCircle size={20} className="mr-2" />
                      Contact Seller
                    </button>
                  ) : (
                    <div className="border rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-3">Send a message to seller</h4>
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Hi, I'm interested in your item..."
                        className="input-field mb-3"
                        rows={3}
                      />
                      <div className="flex space-x-2">
                        <button onClick={handleExpressInterest} className="btn-primary">
                          Send Message
                        </button>
                        <button
                          onClick={() => setShowContactForm(false)}
                          className="btn-secondary"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : !isAuthenticated ? (
                <button
                  onClick={() => navigate('/login')}
                  className="w-full btn-primary"
                >
                  Login to Contact Seller
                </button>
              ) : (
                <div className="text-center p-4 bg-gray-100 rounded-lg">
                  <p className="text-gray-600">This is your listing</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Seller Information */}
        <div className="card mb-8">
          <h3 className="font-semibold text-gray-900 mb-4">Seller Information</h3>
          <div className="flex items-center space-x-4">
            <img
              src={item.seller.profileImage || '/api/placeholder/60/60'}
              alt={item.seller.name}
              className="w-15 h-15 rounded-full"
            />
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">{item.seller.name}</h4>
              <p className="text-gray-600 flex items-center">
                <User size={14} className="mr-1" />
                {item.seller.ecoPoints} eco-points
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Member since</p>
              <p className="font-medium">2024</p>
            </div>
          </div>
        </div>

        {/* Related Items */}
        {relatedItems.length > 0 && (
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-6">Related Items</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedItems.map((relatedItem) => (
                <div key={relatedItem._id} className="card-hover">
                  <img
                    src={relatedItem.images[0] || '/api/placeholder/300/200'}
                    alt={relatedItem.title}
                    className="w-full h-40 object-cover rounded-lg mb-3"
                  />
                  <h4 className="font-medium text-gray-900 mb-2 line-clamp-2">
                    {relatedItem.title}
                  </h4>
                  <p className="text-primary-600 font-bold">
                    {formatPrice(relatedItem.price, relatedItem.listingType)}
                  </p>
                  <button
                    onClick={() => navigate(`/marketplace/${relatedItem._id}`)}
                    className="w-full btn-outline mt-3"
                  >
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketplaceItem;
