import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FiCheckCircle, FiPackage } from "react-icons/fi";
import Header from "../Header/Header";

const OrderSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const orderId = location.state?.orderId;
  const isCOD = location.state?.cod;

  useEffect(() => {
    // Clear cart count in header
    window.dispatchEvent(new Event("cartUpdated"));
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8 text-center">
          <FiCheckCircle className="text-6xl text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-4">
            Order Placed Successfully!
          </h1>
          <p className="text-gray-600 mb-6">
            Thank you for your order. Your order ID is:{" "}
            <strong>#{orderId}</strong>
          </p>
          {isCOD && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <FiPackage className="text-2xl text-yellow-600 mx-auto mb-2" />
              <p className="text-yellow-800">
                This is a Cash on Delivery order. Please keep the exact amount
                ready at the time of delivery.
              </p>
            </div>
          )}
          // In the buttons section, update to:
          <div className="space-y-4">
            <button
              onClick={() => navigate("/orders")}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 w-full"
            >
              View My Orders
            </button>

            <button
              onClick={() => navigate("/books")}
              className="block w-full text-indigo-600 hover:text-indigo-700"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </main>

      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p>
            &copy; {new Date().getFullYear()} BookNook Virtual Bookstore. All
            rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default OrderSuccess;
