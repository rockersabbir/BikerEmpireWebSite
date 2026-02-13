import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";



export default function CartPage() {
  const { cart, increaseQty, decreaseQty, removeFromCart } = useCart();
  const navigate = useNavigate();
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <p className="text-gray-500">Add some products to continue</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>

      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Cart Items */}
        <div className="md:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="flex gap-4 bg-white p-4 rounded shadow"
            >
              {/* Image */}
              <img
                src={item.image}
                alt={item.title}
                className="w-24 h-24 object-contain border"
              />

              {/* Details */}
              <div className="flex-grow">
                <h2 className="font-semibold">{item.title}</h2>
                <p className="text-gray-500">Price: {item.price}</p>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3 mt-3">
                  <button
                    onClick={() => decreaseQty(item.id)}
                    className="px-3 py-1 border rounded"
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    onClick={() => increaseQty(item.id)}
                    className="px-3 py-1 border rounded"
                  >
                    +
                  </button>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="ml-4 text-red-500 text-sm"
                  >
                    Remove
                  </button>
                </div>
              </div>

              {/* Item Total */}
              <div className="font-semibold">
                {(item.price * item.quantity).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="bg-white p-6 rounded shadow h-fit">
          <h2 className="text-lg font-bold mb-4">Order Summary</h2>

          <div className="flex justify-between mb-2">
            <span>Total Items</span>
            <span>{cart.length}</span>
          </div>

          <div className="flex justify-between font-semibold text-lg mb-4">
            <span>Total</span>
            <span>{total.toFixed(2)}</span>
          </div>

          <button className="w-full bg-black text-white py-2 rounded">
            Proceed to Checkout
          </button>

          <button
            onClick={() => navigate("/order")}
            className="w-full bg-green-600 text-white py-3 rounded mt-6"
          >
            Proceed to Checkout
          </button>

        </div>

      </div>
    </div>
  );
}
