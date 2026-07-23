import React, { useEffect, useState, useRef } from "react";
import AdminService from "../../../service/AdminService";
import { UploadCloud, Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";

const AdminAddProductPage = () => {
  const { postProduct, getActiveCategories } = AdminService();
  const [hasVariants, setHasVariants] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const fileInputRef = useRef(null);


  const [formData, setFormData] = useState({
    title: "",
    price: "",
    salePrice: "",
    quantity: "",
    tags: "",
    category: "",
    offer: "",
    description: "",
  });

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      setImages((prev) => [...prev, ...selectedFiles]);
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const formattedTags = formData.tags
      ? formData.tags.split(",").map((tag) => tag.trim())
      : [];

  const formDataToSend = new FormData();

formDataToSend.append(
  "title",
  formData.title
);

formDataToSend.append(
  "price",
  Number(formData.price)
);

formDataToSend.append(
  "salePrice",
  formData.salePrice
);

formDataToSend.append(
  "quantity",
  Number(formData.quantity)
);

formDataToSend.append(
  "category",
  formData.category
);

formDataToSend.append(
  "description",
  formData.description
);

formDataToSend.append(
  "hasVariants",
  hasVariants
);




images.forEach((img)=>{
  formDataToSend.append(
    "images",
    img
  );
});

    try {
      await postProduct(formDataToSend);
      
      toast.success("Product added successfully!");
      setFormData({
        title: "",
        price: "",
        salePrice: "",
        quantity: "",
        tags: "",
        category: "",
        offer: "",
        description: "",
      });
      setHasVariants(true);
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to add product";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

useEffect(() => {
  const fetchCategories = async () => {
    try {
      const data = await getActiveCategories();

      setCategories(data);
    } catch (error) {
      console.log(error);
    }
  };

  fetchCategories();
}, []);

  return (
    <div className="bg-white rounded-md p-4 sm:p-8 shadow-sm border border-gray-200">
      <div className="text-center mb-10">
        <h2 className="text-xl font-semibold text-gray-800 mb-2">
          Add Product
        </h2>
        <p className="text-sm text-gray-400">
          Add your product and necessary information from here
        </p>
      </div>

      <div className="flex justify-end mb-6">
        <label className="flex items-center cursor-pointer gap-3">
          <span className="text-sm font-medium text-[#f05c4d]">
            Does this product have variants?
          </span>
          <div className="relative">
            <input
              type="checkbox"
              className="sr-only"
              checked={hasVariants}
              onChange={() => setHasVariants(!hasVariants)}
            />
            <div
              className={`block w-11 h-6 rounded-full transition-colors ${
                hasVariants ? "bg-[#f05c4d]" : "bg-gray-300"
              }`}
            ></div>
            <div
              className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${
                hasVariants ? "transform translate-x-5" : ""
              }`}
            ></div>
          </div>
        </label>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Title/Name
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Price
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              min="0"
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sale Price
            </label>
            <input
              type="number"
              name="salePrice"
              value={formData.salePrice}
              onChange={handleChange}
              min="0"
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Quantity
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              required
              min="0"
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
            >
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
         
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Description
          </label>
          <textarea
            rows={4}
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-[#0da461] focus:outline-none focus:ring-1 focus:ring-[#0da461]"
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Product Images
          </label>
          
          <div 
            onClick={handleUploadClick}
            className="border-2 border-dashed border-gray-300 hover:border-[#0da461] rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer bg-gray-50 hover:bg-green-50/20 transition-all duration-200 group"
          >
            <input 
              type="file" 
              multiple 
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
            <UploadCloud size={40} className="text-gray-400 group-hover:text-[#0da461] mb-3 transition-colors duration-200" />
            <span className="text-sm font-medium text-gray-700 group-hover:text-[#0da461] transition-colors duration-200">
              Click to upload product images
            </span>
            <span className="text-xs text-gray-400 mt-1">
              Supports PNG, JPG, JPEG, WEBP
            </span>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mt-6">
              {images.map((file, idx) => {
                const previewUrl = URL.createObjectURL(file);
                return (
                  <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200 bg-white shadow-sm transition-transform duration-200 hover:scale-[1.02]">
                    <img 
                      src={previewUrl} 
                      alt={`Preview ${idx + 1}`} 
                      className="w-full h-full object-cover"
                      onLoad={() => URL.revokeObjectURL(previewUrl)}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage(idx);
                      }}
                      className="absolute top-1.5 right-1.5 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150 shadow"
                      title="Remove image"
                    >
                      <Trash2 size={14} />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] truncate px-2 py-1">
                      {file.name}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className={`px-6 py-2 rounded-md text-white font-medium ${
              isLoading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-[#0da461] hover:bg-[#0b8e54]"
            } transition-colors`}
          >
            {isLoading ? "Adding Product..." : "Add Product"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminAddProductPage;
