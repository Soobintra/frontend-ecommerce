import React, { useState, useEffect } from "react";
import { getWishlist, removeFromWishlist } from "../api/wishlistService";
import { addToCart, updateCartQuantity } from "../api/productService";
import { triggerCartRefresh } from "../../layout/ClientLayout";
import {
  FiTrash2,
  FiHeart,
  FiShoppingCart,
  FiPlus,
  FiMinus,
} from "react-icons/fi";
import { toast } from "react-toastify";

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(null);

  useEffect(() => {
    async function loadWishlist() {
      try {
        const data = await getWishlist();

        const cartData = JSON.parse(localStorage.getItem("cart_items")) || [];

        const withCartFlag = data.map((item) => {
          const cartItem = cartData.find(
            (c) => c.product_id === item.product_id
          );
          return {
            ...item,
            inCart: !!cartItem,
            qty: cartItem ? cartItem.quantity : 1,
          };
        });

        setWishlist(withCartFlag);
      } catch (err) {
        toast.error(err.message || "Failed to load wishlist");
      } finally {
        setLoading(false);
      }
    }

    loadWishlist();
  }, []);

  const handleRemove = async (wishlistId) => {
    try {
      await removeFromWishlist(wishlistId);
      setWishlist((prev) =>
        prev.filter((item) => item.wishlist_id !== wishlistId)
      );
      toast.success("Removed from wishlist");
    } catch (err) {
      toast.error(err.message || "Failed to remove");
    }
  };

  const handleAddToCart = async (productId, wishlistId, productName) => {
    try {
      setAddingToCart(productId);
      await addToCart(productId, 1);
      triggerCartRefresh();

      setWishlist((prev) =>
        prev.map((item) =>
          item.product_id === productId
            ? { ...item, inCart: true, qty: 1 }
            : item
        )
      );

      toast.success(`${productName} added to cart successfully`);
    } catch (error) {
      toast.error(error.message || "Failed to add to cart");
    } finally {
      setAddingToCart(null);
    }
  };

  const handleQtyChange = async (productId, newQty) => {
    if (newQty < 1) {
      toast.info("Minimum quantity is 1");
      return;
    }

    try {
      const updatedItem = await updateCartQuantity(productId, newQty);
      triggerCartRefresh();

      setWishlist((prev) =>
        prev.map((item) =>
          item.product_id === productId
            ? { ...item, qty: updatedItem.quantity }
            : item
        )
      );

      toast.success("Cart quantity updated successfully");
    } catch (error) {
      toast.error(error.message || "Failed to update quantity");
    }
  };

  const SkeletonRow = () => (
    <div className="flex items-center justify-between p-4 animate-pulse border-b">
      <div className="flex items-center gap-4 w-full sm:w-auto">
        <div className="h-24 w-24 bg-gray-200 rounded-lg"></div>
        <div className="space-y-2">
          <div className="h-5 w-40 bg-gray-200 rounded"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
          <div className="h-5 w-20 bg-gray-200 rounded"></div>
        </div>
      </div>
      <div className="flex gap-3">
        <div className="h-9 w-24 bg-gray-200 rounded-lg"></div>
        <div className="h-9 w-24 bg-gray-200 rounded-lg"></div>
      </div>
    </div>
  );

  if (loading)
    return (
      <div className="container mx-auto max-w-5xl px-4">
        <h2 className="text-3xl font-bold mb-6 text-blue-600 flex items-center gap-2">
          <FiHeart className="text-pink-500 text-3xl" /> My Wishlist
        </h2>
        <div className="bg-white rounded-xl shadow-md divide-y">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      </div>
    );

  if (wishlist.length === 0)
    return (
      <div className="text-center py-16">
        <FiHeart className="mx-auto text-6xl text-pink-400 mb-4" />
        <p className="text-gray-600 mb-6">Your wishlist is empty.</p>
        <a
          href="/client/shop"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          Browse Products
        </a>
      </div>
    );
  const API_BASE_URL =
    process.env.NODE_ENV === "development"
      ? "http://localhost:8000"
      : "https://api.khmer23shop.store";

  return (
    <div className="container mx-auto max-w-5xl px-4">
      <h2 className="text-3xl font-bold mb-6 text-blue-600 flex items-center gap-2">
        <FiHeart className="text-pink-500 text-3xl" /> My Wishlist
      </h2>

      <div className="bg-white rounded-xl shadow-md divide-y">
        {wishlist.map((product) => (
          <div
            key={product.wishlist_id}
            className="flex flex-col sm:flex-row items-center justify-between p-4 hover:bg-gray-50 transition-all"
          >
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <img
                src={
                  product.image?.startsWith("http")
                    ? product.image
                    : `${API_BASE_URL}${product.image}`
                }
                alt={product.name}
                className="h-24 w-24 rounded-lg object-cover border"
              />
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {product.name}
                </h3>
                <p className="text-gray-500 text-sm">
                  ID: {product.product_id}
                </p>
                <p className="text-blue-600 font-semibold mt-1">
                  ${parseFloat(product.price || 0).toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 mt-3 sm:mt-0">
              {product.inCart ? (
                <>
                  <div className="flex items-center border rounded-lg bg-white shadow-sm">
                    <button
                      onClick={() =>
                        handleQtyChange(product.product_id, product.qty - 1)
                      }
                      className="px-3 py-2 text-gray-600 hover:text-amber-600"
                    >
                      <FiMinus className="w-5 h-5" />
                    </button>
                    <span className="px-3 font-medium">{product.qty}</span>
                    <button
                      onClick={() =>
                        handleQtyChange(product.product_id, product.qty + 1)
                      }
                      className="px-3 py-1 text-gray-600 hover:text-amber-600"
                    >
                      <FiPlus className="w-5 h-5" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleRemove(product.wishlist_id)}
                    className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700 transition"
                  >
                    <FiTrash2 />
                    Remove
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() =>
                      handleAddToCart(
                        product.product_id,
                        product.wishlist_id,
                        product.name
                      )
                    }
                    disabled={addingToCart === product.product_id}
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition disabled:opacity-50"
                  >
                    <FiShoppingCart />
                    {addingToCart === product.product_id
                      ? "Adding..."
                      : "Add to Cart"}
                  </button>

                  <button
                    onClick={() => handleRemove(product.wishlist_id)}
                    className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700 transition"
                  >
                    <FiTrash2 />
                    Remove
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
