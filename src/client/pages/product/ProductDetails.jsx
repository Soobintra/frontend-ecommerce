import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(
          `https://api.khmer23shop.store/api/products/${id}`
        );
        const data = await res.json();
        setProduct(data.product);
      } catch (err) {
        console.error("Failed to load product", err);
      }
    };
    fetchProduct();
  }, [id]);

  if (!product)
    return <p className="text-gray-500 text-center mt-10">Loading...</p>;

  return (
    <div className="container mx-auto max-w-4xl bg-white p-8 shadow-md rounded-xl">
      <img
        src={product.image || "/images/no-image.png"}
        alt={product.name}
        className="w-full h-64 object-cover rounded-lg mb-6"
      />
      <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
      <p className="text-gray-600 mb-4">${product.price}</p>
      <p className="text-gray-700 mb-6">{product.description}</p>
      <div className="flex gap-4">
        <button className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">
          Add to Cart
        </button>
        <Link
          to="/client/cart"
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Go to Cart
        </Link>
      </div>
    </div>
  );
}
