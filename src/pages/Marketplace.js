import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { marketplaceAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Filter,
  Heart,
  Eye,
  MapPin,
  Plus,
  Grid,
  List,
  SlidersHorizontal
} from 'lucide-react';
import toast from 'react-hot-toast';

const Marketplace = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    condition: 'all',
    listingType: 'all',
    minPrice: '',
    maxPrice: '',
    sortBy: 'newest'
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'smartphones', label: 'Smartphones' },
    { value: 'laptops', label: 'Laptops' },
    { value: 'tablets', label: 'Tablets' },
    { value: 'televisions', label: 'Televisions' },
    { value: 'gaming_consoles', label: 'Gaming Consoles' },
    { value: 'smart_watches', label: 'Smart Watches' },
    { value: 'headphones', label: 'Headphones' },
    { value: 'cameras', label: 'Cameras' },
    { value: 'home_appliances', label: 'Home Appliances' },
    { value: 'spare_parts', label: 'Spare Parts' },
    { value: 'accessories', label: 'Accessories' },
    { value: 'other', label: 'Other' }
  ];

  const conditions = [
    { value: 'all', label: 'All Conditions' },
    { value: 'excellent', label: 'Excellent' },
    { value: 'good', label: 'Good' },
    { value: 'fair', label: 'Fair' },
    { value: 'poor', label: 'Poor' },
    { value: 'for_parts', label: 'For Parts' }
  ];

  const listingTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'sell', label: 'For Sale' },
    { value: 'donate', label: 'Free/Donate' },
    { value: 'exchange', label: 'Exchange' }
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'price_low', label: 'Price: Low to High' },
    { value: 'price_high', label: 'Price: High to Low' },
    { value: 'featured', label: 'Featured' },
    { value: 'views', label: 'Most Viewed' }
  ];

  useEffect(() => {
    fetchItems();
  }, [filters, pagination.page]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      };

      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === 'all') {
          delete params[key];
        }
      });

      const response = await marketplaceAPI.getItems(params);
      setItems(response.data.data.items);
      setPagination(prev => ({
        ...prev,
        total: response.data.pagination.total,
        pages: response.data.pagination.pages
      }));
    } catch (error) {
      toast.error('Failed to load marketplace items');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchItems();
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: 'all',
      condition: 'all',
      listingType: 'all',
      minPrice: '',
      maxPrice: '',
      sortBy: 'newest'
    });
    setPagination(prev => ({ ...prev, page: 1 }));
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

  const getListingTypeBadge = (type) => {
    const badges = {
      sell: 'badge-blue',
      donate: 'badge-green',
      exchange: 'badge-purple'
    };
    return badges[type] || 'badge-gray';
  };

  const formatPrice = (price, listingType) => {
    if (listingType === 'donate') return 'Free';
    if (listingType === 'exchange') return 'Exchange';
    return `₹${price?.toLocaleString('en-IN') || 0}`;
  };

  const ItemCard = ({ item }) => (
    <div className={`card-hover ${viewMode === 'list' ? 'flex space-x-4' : ''}`}>
      <div className={`${viewMode === 'list' ? 'w-48 flex-shrink-0' : ''}`}>
        <div className="relative">
          <img
            src={item.images[0] || '/api/placeholder/300/200'}
            alt={item.title}
            className={`w-full object-cover rounded-lg ${viewMode === 'list' ? 'h-32' : 'h-48'}`}
          />
          <div className="absolute top-2 left-2">
            <span className={`badge ${getListingTypeBadge(item.listingType)}`}>
              {item.listingType}
            </span>
          </div>
          <div className="absolute top-2 right-2 bg-white rounded-full p-1">
            <button className="text-gray-600 hover:text-red-500 transition-colors">
              <Heart size={16} />
            </button>
          </div>
          <div className="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded flex items-center">
            <Eye size={12} className="mr-1" />
            {item.views}
          </div>
        </div>
      </div>

      <div className={`${viewMode === 'list' ? 'flex-1' : 'mt-4'}`}>
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-gray-900 line-clamp-2 hover:text-primary-600 cursor-pointer">
            <Link to={`/marketplace/${item._id}`}>
              {item.title}
            </Link>
          </h3>
          <span className={`badge ${getConditionBadge(item.condition)} ml-2`}>
            {item.condition}
          </span>
        </div>

        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {item.description}
        </p>

        <div className="flex items-center text-sm text-gray-500 mb-3">
          <MapPin size={14} className="mr-1" />
          {item.address.city}, {item.address.state}
        </div>

        <div className="flex justify-between items-center">
          <div>
            <span className="text-lg font-bold text-primary-600">
              {formatPrice(item.price, item.listingType)}
            </span>
            {item.brand && <p className="text-sm text-gray-500">{item.brand}</p>}
          </div>

          <div className="flex items-center space-x-2">
            <img
              src={item.seller.profileImage || 'https://static.vecteezy.com/system/resources/previews/036/744/532/non_2x/user-profile-icon-symbol-template-free-vector.jpg'}
              alt={item.seller.name}
              className="w-8 h-8 rounded-full"
            />
            <div className="text-sm">
              <p className="font-medium text-gray-900">{item.seller.name}</p>
              <p className="text-gray-500">{item.seller.ecoPoints} pts</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex space-x-2">
          <Link to={`/marketplace/${item._id}`} className="btn-primary text-sm">View Details</Link>
          {isAuthenticated && <button className="btn-outline text-sm">Contact Seller</button>}
        </div>

      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Electronics Marketplace
            </h1>
            <p className="text-gray-600">
              Buy, sell, and donate electronics sustainably
            </p>
          </div>

          {isAuthenticated && (
            <Link to="/create-listing" className="btn-primary mt-4 md:mt-0">Create Listing</Link>
          )}
        </div>

        {/* Search and Filters */}
        <div className="card mb-8">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search electronics..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    className="input-field pl-10"
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary">
                Search
              </button>
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="btn-outline flex items-center"
              >
                <SlidersHorizontal size={16} className="mr-2" />
                Filters
              </button>
            </div>
          </form>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="border-t pt-4 animate-slide-in">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div>
                  <label className="form-label">Category</label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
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
                  <label className="form-label">Condition</label>
                  <select
                    value={filters.condition}
                    onChange={(e) => handleFilterChange('condition', e.target.value)}
                    className="input-field"
                  >
                    {conditions.map(cond => (
                      <option key={cond.value} value={cond.value}>
                        {cond.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">Listing Type</label>
                  <select
                    value={filters.listingType}
                    onChange={(e) => handleFilterChange('listingType', e.target.value)}
                    className="input-field"
                  >
                    {listingTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">Sort By</label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                    className="input-field"
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filters.listingType === 'sell' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="form-label">Min Price (₹)</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="form-label">Max Price (₹)</label>
                    <input
                      type="number"
                      placeholder="100000"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-gray-600 hover:text-gray-800"
                >
                  Clear all filters
                </button>
                <span className="text-sm text-gray-500">
                  {pagination.total} items found
                </span>
              </div>
            </div>
          )}
        </div>

        {/* View Mode and Results */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <span className="text-gray-600">
              Showing {items.length} of {pagination.total} items
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-primary-100 text-primary-600' : 'text-gray-400'}`}
            >
              <Grid size={20} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-primary-100 text-primary-600' : 'text-gray-400'}`}
            >
              <List size={20} />
            </button>
          </div>
        </div>

        {/* Items Grid/List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="spinner-lg mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading marketplace items...</p>
          </div>
        ) : items.length > 0 ? (
          <>
            <div className={`grid gap-6 mb-8 ${viewMode === 'grid'
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              : 'grid-cols-1'
              }`}>
              {items.map((item) => (
                <ItemCard key={item._id} item={item} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                    disabled={pagination.page === 1}
                    className="btn-secondary disabled:opacity-50"
                  >
                    Previous
                  </button>

                  {[...Array(pagination.pages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPagination(prev => ({ ...prev, page: i + 1 }))}
                      className={`px-4 py-2 rounded ${pagination.page === i + 1
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.pages, prev.page + 1) }))}
                    disabled={pagination.page === pagination.pages}
                    className="btn-secondary disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search size={64} className="mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No items found
            </h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your search criteria or filters
            </p>
            {isAuthenticated && (
              <Link to="/create-listing" className="btn-primary">
                Create the first listing
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;
