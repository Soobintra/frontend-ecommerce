import React, { useEffect, useState } from "react";
import {
  getAllProducts,
  getProductById,
  addToCart,
  updateCartQuantity,
  addToWishlist,
} from "../api/productService";
import { getCart } from "../api/cartService";
import { getWishlist, removeFromWishlist } from "../api/wishlistService";
import { getAllCategories } from "../api/categoryService";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaHeart, FaRegHeart, FaRegListAlt } from "react-icons/fa";
import { HiMiniShoppingCart } from "react-icons/hi2";
import { FiPlus, FiMinus, FiSearch } from "react-icons/fi";
import { useLocation } from "react-router-dom";

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [brandName, setBrandName] = useState("");

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const brandId = queryParams.get("brand_id");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);

        // ✅ Fetch all in parallel
        const [productData, categoryData, cartData, wishlistData] =
          await Promise.all([
            getAllProducts(brandId),
            getAllCategories(),
            getCart(),
            getWishlist(),
          ]);

        setProducts(productData);
        setFilteredProducts(productData);
        setCategories(categoryData);
        setCartItems(cartData || []);
        setWishlist(wishlistData || []);

        if (brandId && productData.length > 0) {
          const first = productData[0].brand?.name;
          setBrandName(first || "Selected Brand");
        } else {
          setBrandName("");
        }
      } catch (err) {
        console.error("Error loading data:", err);
        toast.error("❌ Failed to load products or categories.");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [brandId]);

  // ✅ Filter by category
  const handleFilterByCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    if (!categoryId) return setFilteredProducts(products);

    const filtered = products.filter((p) => {
      const prodCatId =
        p.category_id || (p.category && p.category.id ? p.category.id : null);
      return parseInt(prodCatId) === parseInt(categoryId);
    });
    setFilteredProducts(filtered);
  };

  // ✅ Search handler
  const handleSearch = (query) => {
    setSearchQuery(query);
    let filtered = [...products];

    if (selectedCategory) {
      filtered = filtered.filter((p) => {
        const prodCatId =
          p.category_id || (p.category && p.category.id ? p.category.id : null);
        return parseInt(prodCatId) === parseInt(selectedCategory);
      });
    }

    if (query.trim()) {
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(query.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  };

  // ✅ Add to cart
  const handleAddToCart = async (productId) => {
    try {
      setAdding(productId);
      await addToCart(productId);
      const updatedCart = await getCart();
      setCartItems(updatedCart);
      toast.success("🛒 Added to cart successfully!");
    } catch {
      toast.error("❌ Failed to add to cart.");
    } finally {
      setAdding(null);
    }
  };

  // ✅ Update quantity
  const handleUpdateQuantity = async (productId, newQty) => {
    if (newQty < 1) return toast.info("Minimum quantity is 1");
    try {
      await updateCartQuantity(productId, newQty);
      const updated = await getCart();
      setCartItems(updated);
      toast.success("✅ Quantity updated!");
    } catch {
      toast.error("❌ Failed to update quantity.");
    }
  };

  // ✅ Wishlist toggle
  const handleWishlistToggle = async (productId) => {
    try {
      const isInWishlist = wishlist.some((w) => w.product_id === productId);
      if (isInWishlist) {
        const item = wishlist.find((w) => w.product_id === productId);
        await removeFromWishlist(item.wishlist_id);
        setWishlist((prev) => prev.filter((w) => w.product_id !== productId));
        toast.info("💔 Removed from wishlist");
      } else {
        await addToWishlist(productId);
        const updatedWishlist = await getWishlist();
        setWishlist(updatedWishlist);
        toast.success("❤️ Added to wishlist");
      }
    } catch {
      toast.error("❌ Wishlist action failed");
    }
  };

  // ✅ Helpers
  const getCartQuantity = (productId) =>
    cartItems.find((c) => c.product_id === productId)?.quantity || 0;

  const isInCart = (productId) =>
    cartItems.some((c) => c.product_id === productId);

  const isInWishlist = (productId) =>
    wishlist.some((w) => w.product_id === productId);

  // ✅ Product details modal
  const handleViewDetails = async (productId) => {
    try {
      const data = await getProductById(productId);
      setSelectedProduct(data);
      setModalOpen(true);
    } catch {
      toast.error("❌ Failed to load product details");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-80">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-blue-500"></div>
        <p className="ml-3 text-gray-600">Loading products...</p>
      </div>
    );
  }

  const API_BASE_URL =
    process.env.NODE_ENV === "development"
      ? "http://localhost:8000"
      : "https://api.khmer23shop.store";

  return (
    <div className="container mx-auto max-w-7xl px-4 py-6">
      <ToastContainer position="top-right" autoClose={2500} />

      <h2 className="text-3xl font-bold mb-8 text-blue-600 flex items-center gap-2">
        🛍️ {brandName ? `Products from ${brandName}` : "Our Products"}
      </h2>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full lg:w-48 bg-white border border-gray-200 rounded-xl shadow-sm p-5 h-fit">
          <h3 className="text-md font-semibold mb-4 text-gray-700">
            Categories
          </h3>
          <div className="relative mb-4">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search product name..."
              className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <ul className="space-y-2 ">
            <li
              onClick={() => handleFilterByCategory(null)}
              className={`cursor-pointer px-2 py-2 rounded-lg transition ${
                selectedCategory === null
                  ? "bg-blue-600 text-white"
                  : "hover:bg-gray-100 text-gray-700"
              }`}
            >
              All Products
            </li>
            {categories.map((cat) => (
              <li
                key={cat.id}
                onClick={() => handleFilterByCategory(cat.id)}
                className={`cursor-pointer px-3 py-2 rounded-lg transition ${
                  selectedCategory === cat.id
                    ? "bg-blue-600 text-white"
                    : "hover:bg-gray-100 text-gray-700"
                }`}
              >
                {cat.name}
              </li>
            ))}
          </ul>
        </aside>

        {/* Product Grid */}
        <main className="flex-1">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">
            {selectedCategory
              ? `Category: ${
                  categories.find((c) => c.id === selectedCategory)?.name || ""
                }`
              : brandName
              ? `Showing ${brandName}`
              : "All Products"}
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const inCart = isInCart(product.id);
              const inWishlist = isInWishlist(product.id);
              const qty = getCartQuantity(product.id);

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all"
                >
                  <div className="relative">
                    <img
                      src={
                        product.image?.startsWith("http")
                          ? product.image
                          : `${API_BASE_URL}${product.image}`
                      }
                      alt={product.name}
                      className="h-48 w-full object-cover"
                    />
                  </div>

                  <div className="p-4 flex flex-col h-full">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-gray-800 truncate">
                        {product.name}
                      </h3>

                      <button
                        onClick={() => handleWishlistToggle(product.id)}
                        className="text-red-500 hover:text-red-600"
                      >
                        {inWishlist ? (
                          <FaHeart className="w-6 h-6 text-red-500" />
                        ) : (
                          <FaRegHeart className="w-6 h-6 text-gray-400" />
                        )}
                      </button>
                    </div>

                    {/* ✅ Brand name under product name */}
                    {product.brand && (
                      <p className="text-sm text-gray-500 mt-1">
                        Brand:{" "}
                        <span className="font-medium text-gray-700">
                          {product.brand.name}
                        </span>
                      </p>
                    )}

                    <p className="text-blue-600 font-semibold mt-2 justify-between flex">
                      ${parseFloat(product.price).toFixed(2)}{" "}
                      <span>Size: {product.size}</span>
                    </p>

                    {product.description && (
                      <p className="text-gray-600 text-sm mt-2 line-clamp-2">
                        {product.description}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2 items-center">
                      <button
                        onClick={() => handleViewDetails(product.id)}
                        title="View details"
                        className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 transition"
                      >
                        <FaRegListAlt className="w-4 h-4" />
                      </button>

                      {!inCart ? (
                        <button
                          onClick={() => handleAddToCart(product.id)}
                          disabled={adding === product.id}
                          title="Add to cart"
                          className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                        >
                          {adding === product.id ? (
                            "Adding..."
                          ) : (
                            <HiMiniShoppingCart className="w-4 h-4" />
                          )}
                        </button>
                      ) : (
                        <div className="flex w-full justify-center items-center border rounded-lg bg-white shadow-sm">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(product.id, qty - 1)
                            }
                            className="px-3 py-1 text-gray-600 hover:text-green-600"
                          >
                            <FiMinus className="h-5 w-5 font-semibold" />
                          </button>
                          <span className="px-3 font-medium">{qty}</span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(product.id, qty + 1)
                            }
                            className="px-3 py-1 text-gray-600 hover:text-green-600"
                          >
                            <FiPlus className="h-5 w-5 font-semibold" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>

      {/* ✅ Product Detail Modal with Brand */}
      {modalOpen && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white w-11/12 md:w-2/3 lg:w-1/2 rounded-xl shadow-xl overflow-y-auto max-h-[90vh] relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-3 right-3 text-gray-600 hover:text-red-500 text-2xl"
            >
              ✕
            </button>

            <div className="flex flex-col md:flex-row p-6 gap-6">
              <img
                src={selectedProduct.image || "/images/no-image.png"}
                alt={selectedProduct.name || "No name"}
                className="w-full md:w-1/2 h-64 object-cover rounded-lg border"
              />

              <div className="flex-1 space-y-2">
                <h2 className="text-2xl font-semibold text-gray-800">
                  {selectedProduct.name || "Unnamed Product"}
                </h2>

                {/* ✅ Brand Display */}
                {selectedProduct.brand && (
                  <p className="text-gray-600">
                    <strong>Brand:</strong>{" "}
                    <span className="text-gray-800 font-medium">
                      {selectedProduct.brand.name}
                    </span>
                  </p>
                )}

                <p className="text-blue-600 text-xl font-bold">
                  ${parseFloat(selectedProduct.price || 0).toFixed(2)}
                </p>

                <p className="text-gray-700">
                  <strong>Category:</strong>{" "}
                  {selectedProduct.category?.name || "Not assigned"}
                </p>

                <p className="text-gray-700">
                  <strong>Quantity in stock:</strong>{" "}
                  {selectedProduct.quantity ?? "Not specified"}
                </p>

                <p className="text-gray-700">
                  <strong>Status:</strong> Active
                </p>

                <p className="text-gray-700">
                  <strong>Description:</strong>{" "}
                  {selectedProduct.description?.trim()
                    ? selectedProduct.description
                    : "No description available."}
                </p>

                {selectedProduct.added_to_stock && (
                  <p className="text-gray-700">
                    <strong>Added to stock date:</strong>{" "}
                    {new Date(
                      selectedProduct.added_to_stock
                    ).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
