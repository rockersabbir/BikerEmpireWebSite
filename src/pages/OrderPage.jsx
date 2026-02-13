import { useState } from "react";
import { useCart } from "../context/CartContext";
import { placeOrder } from "../services/api";
import { useNavigate } from "react-router-dom";
import { message } from "antd";

export default function OrderPage() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

   const handleSubmit = async (e) => {
  e.preventDefault();

  const orderPayload = {
    name: form.name,
    phone: form.phone,
    address: form.address,
    items: cart.map(item => ({
      productId: item.id,
      unitPrice: item.price,
      quantity: item.quantity
    }))
  };

  try {
    setLoading(true);

    const result = await placeOrder(orderPayload);

    message.success(`Order placed successfully! Order Code: ${result.orderCode}`);

    clearCart();
    navigate("/");

  } catch (err) {
    message.error("Order failed. Please try again.");
    console.error(err);
  } finally {
    setLoading(false);
  }
};

  

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Order Details</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="name"
          placeholder="Full Name"
          required
          onChange={handleChange}
          className="w-full border p-3 rounded"
        />

        <input
          name="phone"
          placeholder="Phone Number"
          required
          onChange={handleChange}
          className="w-full border p-3 rounded"
        />

        <textarea
          name="address"
          placeholder="Delivery Address"
          required
          onChange={handleChange}
          className="w-full border p-3 rounded"
        />

        <button
          type="submit"
          className="bg-black text-white px-6 py-3 rounded"
        >
          Place Order
        </button>
      </form>
    </div>
  );
}
