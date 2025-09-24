import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pickupAPI } from '../services/api';
import { Package, Calendar, Clock, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

const PickupRequest = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    items: [{
      type: 'smartphone',
      brand: '',
      model: '',
      condition: 'working',
      quantity: 1,
      description: ''
    }],
    pickupAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      landmark: ''
    },
    preferredDate: '',
    preferredTimeSlot: 'morning',
    contactPhone: '',
    specialInstructions: ''
  });

  const itemTypes = [
    { value: 'smartphone', label: 'Smartphone' },
    { value: 'laptop', label: 'Laptop' },
    { value: 'tablet', label: 'Tablet' },
    { value: 'television', label: 'Television' },
    { value: 'desktop', label: 'Desktop' },
    { value: 'gaming_console', label: 'Gaming Console' },
    { value: 'camera', label: 'Camera' },
    { value: 'home_appliance', label: 'Home Appliance' },
    { value: 'other', label: 'Other' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await pickupAPI.createRequest(formData);
      toast.success(`Pickup request created! You earned ${response.data.ecoPointsEarned} eco-points.`);
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create pickup request');
    } finally {
      setLoading(false);
    }
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, {
        type: 'smartphone',
        brand: '',
        model: '',
        condition: 'working',
        quantity: 1,
        description: ''
      }]
    });
  };

  const removeItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Request E-Waste Pickup
          </h1>
          <p className="text-gray-600">
            Schedule doorstep pickup for your electronic waste and earn eco-points
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Items Section */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Package size={20} className="mr-2" />
                Items for Pickup
              </h3>

              {formData.items.map((item, index) => (
                <div key={index} className="border rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Item Type *</label>
                      <select
                        value={item.type}
                        onChange={(e) => handleItemChange(index, 'type', e.target.value)}
                        className="input-field"
                      >
                        {itemTypes.map(type => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="form-label">Condition *</label>
                      <select
                        value={item.condition}
                        onChange={(e) => handleItemChange(index, 'condition', e.target.value)}
                        className="input-field"
                      >
                        <option value="working">Working</option>
                        <option value="partially_working">Partially Working</option>
                        <option value="not_working">Not Working</option>
                      </select>
                    </div>

                    <div>
                      <label className="form-label">Brand</label>
                      <input
                        type="text"
                        value={item.brand}
                        onChange={(e) => handleItemChange(index, 'brand', e.target.value)}
                        className="input-field"
                        placeholder="e.g., Apple"
                      />
                    </div>

                    <div>
                      <label className="form-label">Quantity *</label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value))}
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="form-label">Description</label>
                    <textarea
                      value={item.description}
                      onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                      className="input-field"
                      rows={2}
                      placeholder="Additional details about the item..."
                    />
                  </div>

                  {formData.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="mt-2 text-red-600 hover:text-red-800 text-sm"
                    >
                      Remove Item
                    </button>
                  )}
                </div>
              ))}

              <button
                type="button"
                onClick={addItem}
                className="btn-outline"
              >
                Add Another Item
              </button>
            </div>

            {/* Address Section */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <MapPin size={20} className="mr-2" />
                Pickup Address
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="form-label">Street Address *</label>
                  <input
                    type="text"
                    required
                    value={formData.pickupAddress.street}
                    onChange={(e) => setFormData({
                      ...formData,
                      pickupAddress: { ...formData.pickupAddress, street: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    required
                    value={formData.pickupAddress.city}
                    onChange={(e) => setFormData({
                      ...formData,
                      pickupAddress: { ...formData.pickupAddress, city: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="form-label">State *</label>
                  <input
                    type="text"
                    required
                    value={formData.pickupAddress.state}
                    onChange={(e) => setFormData({
                      ...formData,
                      pickupAddress: { ...formData.pickupAddress, state: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="form-label">ZIP Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.pickupAddress.zipCode}
                    onChange={(e) => setFormData({
                      ...formData,
                      pickupAddress: { ...formData.pickupAddress, zipCode: e.target.value }
                    })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="form-label">Landmark</label>
                  <input
                    type="text"
                    value={formData.pickupAddress.landmark}
                    onChange={(e) => setFormData({
                      ...formData,
                      pickupAddress: { ...formData.pickupAddress, landmark: e.target.value }
                    })}
                    className="input-field"
                    placeholder="Near shopping mall, etc."
                  />
                </div>
              </div>
            </div>

            {/* Schedule Section */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Calendar size={20} className="mr-2" />
                Schedule Pickup
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Preferred Date *</label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={formData.preferredDate}
                    onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="form-label">Time Slot *</label>
                  <select
                    value={formData.preferredTimeSlot}
                    onChange={(e) => setFormData({ ...formData, preferredTimeSlot: e.target.value })}
                    className="input-field"
                  >
                    <option value="morning">Morning (9 AM - 12 PM)</option>
                    <option value="afternoon">Afternoon (12 PM - 5 PM)</option>
                    <option value="evening">Evening (5 PM - 8 PM)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Contact Phone *</label>
                  <input
                    type="tel"
                    required
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="form-label">Special Instructions</label>
                <textarea
                  value={formData.specialInstructions}
                  onChange={(e) => setFormData({ ...formData, specialInstructions: e.target.value })}
                  className="input-field"
                  rows={3}
                  placeholder="Any special instructions for pickup..."
                />
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary disabled:opacity-50"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="spinner-sm mr-2"></div>
                    Submitting...
                  </div>
                ) : (
                  'Request Pickup'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PickupRequest;