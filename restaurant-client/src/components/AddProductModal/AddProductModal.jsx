import React, { useState, useEffect } from 'react';
import axios from 'axios';
import imageCompression from 'browser-image-compression';  
import './AddProductModal.css';
import { FaTimes, FaUpload, FaSpinner } from 'react-icons/fa';

const AddProductModal = ({ item, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Burger',
    price: '',
    description: '',
    image: '',
    preparationTime: 10,
    ingredients: []
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [ingredientInput, setIngredientInput] = useState('');

  const categories = ['Burger', 'Pizza', 'Drinks', 'Dessert', 'Chinese', 'Fast Food'];


  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name || '',
        category: item.category || 'Burger',
        price: item.price || '',
        description: item.description || '',
        image: item.image || '',
        preparationTime: item.preparationTime || 10,
        ingredients: item.ingredients || []
      });
      setImagePreview(item.image || '');
    }
  }, [item]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  
  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        
        if (file.size > 10 * 1024 * 1024) {
          alert('Image size too large! Please select an image smaller than 10MB.');
          return;
        }

        
        if (!file.type.startsWith('image/')) {
          alert('Please select a valid image file (JPG, PNG, etc.)!');
          return;
        }

        // ✅ Compress image
        const options = {
          maxSizeMB: 0.5,          // Compress to max 500KB
          maxWidthOrHeight: 800,    // Max dimension 800px
          useWebWorker: true
        };
        
        console.log('Original size:', (file.size / 1024 / 1024).toFixed(2), 'MB');
        const compressedFile = await imageCompression(file, options);
        console.log('Compressed size:', (compressedFile.size / 1024 / 1024).toFixed(2), 'MB');
        
        setImageFile(compressedFile);
        
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.onerror = () => {
          alert('Failed to read image file!');
        };
        reader.readAsDataURL(compressedFile);
        
      } catch (error) {
        console.error('Error processing image:', error);
        alert('Failed to process image! Please try a different image.');
      }
    }
  };

  const handleAddIngredient = () => {
    if (ingredientInput.trim()) {
      setFormData(prev => ({
        ...prev,
        ingredients: [...prev.ingredients, ingredientInput.trim()]
      }));
      setIngredientInput('');
    }
  };

  const handleRemoveIngredient = (index) => {
    setFormData(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index)
    }));
  };

  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUploading(true);

    try {
      let imageUrl = formData.image;

      if (imageFile) {
        imageUrl = imagePreview;
      }

      const dataToSend = {
        ...formData,
        image: imageUrl,
        price: parseFloat(formData.price),
        preparationTime: parseInt(formData.preparationTime)
      };

      console.log('Sending data size:', JSON.stringify(dataToSend).length, 'bytes');

      if (item) {
        const response = await axios.patch(
          `http://localhost:5000/api/menu/${item._id}`, 
          dataToSend,
          {
            headers: {
              'Content-Type': 'application/json',
            },
            timeout: 30000 // 30 second timeout
          }
        );
        console.log('✅ Update Success:', response.data);
      } else {
        const response = await axios.post(
          'http://localhost:5000/api/menu', 
          dataToSend,
          {
            headers: {
              'Content-Type': 'application/json',
            },
            timeout: 30000
          }
        );
        console.log('✅ Create Success:', response.data);
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('❌ Error saving menu item:', error);
      
      // ✅ Better error messages
      if (error.response) {
        // Server responded with error
        const errorMsg = error.response.data.message || error.response.statusText || 'Server error';
        alert(`Failed to save menu item:\n${errorMsg}\n\nPlease check:\n- Backend is running\n- Image size is not too large\n- All required fields are filled`);
      } else if (error.request) {
        // Request made but no response
        alert('Failed to save: Server not responding.\n\nPlease check:\n- Backend server is running on port 5000\n- No firewall blocking the connection');
      } else {
        // Something else went wrong
        alert(`Failed to save: ${error.message}`);
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="add-product-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{item ? 'Edit Product' : 'Add a Product'}</h2>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-row">
            <div className="form-left">
              <div className="image-upload-section">
                <label className="image-upload-label">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" className="image-preview" />
                  ) : (
                    <div className="upload-placeholder">
                      <FaUpload />
                      <span>+ Add Image</span>
                      <small style={{ marginTop: '10px', fontSize: '11px', opacity: 0.7 }}>
                        Max 10MB (will be compressed)
                      </small>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>

            <div className="form-right">
              <div className="form-group">
                <label>Product Name*</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter product name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Product Category*</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-row-group">
                <div className="form-group">
                  <label>Price (₹)*</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Prep Time (min)*</label>
                  <input
                    type="number"
                    name="preparationTime"
                    value={formData.preparationTime}
                    onChange={handleInputChange}
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Product Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter product description"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Ingredients</label>
                <div className="ingredient-input-group">
                  <input
                    type="text"
                    value={ingredientInput}
                    onChange={(e) => setIngredientInput(e.target.value)}
                    placeholder="Add ingredient"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddIngredient())}
                  />
                  <button type="button" onClick={handleAddIngredient} className="add-ingredient-btn">
                    + Add
                  </button>
                </div>
                <div className="ingredients-list">
                  {formData.ingredients.map((ingredient, index) => (
                    <span key={index} className="ingredient-tag">
                      {ingredient}
                      <button type="button" onClick={() => handleRemoveIngredient(index)}>
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={isUploading}>
              {isUploading ? (
                <>
                  <FaSpinner className="spinner" /> Saving...
                </>
              ) : (
                'Save'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProductModal;

