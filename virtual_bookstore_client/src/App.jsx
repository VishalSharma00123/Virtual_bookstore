import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Book from "./Component/Book/Book";
import BookDetail from "./Component/Book/BookDetail";
import Cart from "./Component/Cart/Cart";
import AdminLogin from "./Component/Admin/AdminLogin";
import AdminDashboard from "./Component/Admin/AdminDashboard";
import AdminProtectedRoute from "./Component/Admin/AdminProtectedRoute";
import Checkout from "./Component/Checkout/Checkout";
import OrderSuccess from "./Component/Order/OrderSuccess";
import MyOrders from "./Component/Order/MyOrders"; // Add this import
import PaymentCallback from "./Component/Payment/PaymentCallback";
import Login from "./Component/Login/Login";
import OrderDetail from './Component/Order/OrderDetail';
import Register from "./Component/Registe/Register";
import ProtectedRoute from "./Component/ProtectedRoute";
import AdminUsers from './Component/Admin/AdminUsers'
import AdminBooks from './Component/Admin/AdminBooks'
import "./App.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/books"
          element={
            <ProtectedRoute>
              <Book />
            </ProtectedRoute>
          }
        />
        <Route
          path="/book/:id"
          element={
            <ProtectedRoute>
              <BookDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            // Add this route
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-confirmation/:orderId"
          element={
            <ProtectedRoute>
              <OrderSuccess />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payment/callback"
          element={
            <ProtectedRoute>
              <PaymentCallback />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order/:id"
          element={
            <ProtectedRoute>
              <OrderDetail />
            </ProtectedRoute>
          }
        />
         {/* Admin Routes */}
        <Route path="/Admin/dashboard" element={
            <AdminDashboard />
        } />

        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/books" element={<AdminBooks />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        
        {/* Redirects */}
        <Route path="/" element={<Navigate to="/books" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
