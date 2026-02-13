import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { FiShoppingCart, FiSearch } from "react-icons/fi";
import { useEffect, useState } from "react";
import { fetchCategories } from "../services/api";
import { Menu, Drawer, Button, Input } from "antd";
import { MenuOutlined, ShoppingOutlined } from "@ant-design/icons";

export default function Header() {
  const { cart = [] } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [categories, setCategories] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCategoryClick = (categoryId) => {
    navigate("/", { state: { selectedCategory: categoryId, searchQuery: "" } });
    setSearchQuery("");
    setDrawerOpen(false);
  };

  const handleSearch = (value) => {
    setSearchQuery(value);
    if (value.trim()) {
      navigate("/", { state: { searchQuery: value.trim(), selectedCategory: null } });
    } else {
      navigate("/", { state: { searchQuery: "", selectedCategory: null } });
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch(searchQuery);
    }
  };

  // Create menu items for categories
  const menuItems = [
    {
      key: "all",
      label: "All Products",
      onClick: () => handleCategoryClick(null),
    },
    ...categories.map(cat => ({
      key: cat.id,
      label: cat.name || cat.categoryName,
      onClick: () => handleCategoryClick(cat.id),
    })),
  ];

  return (
    <>
      {/* Main Header */}
      <header className="bg-white shadow-md sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          {/* Top Bar */}
          <div className="flex justify-between items-center py-4">
            {/* Logo & Branding */}
            <Link 
              to="/" 
              className="flex items-center gap-2 hover:opacity-80 transition"
            >
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                ShopHub
              </div>
            </Link>

            {/* Desktop Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <Input
                placeholder="Search products..."
                prefix={<FiSearch className="text-gray-400" />}
                value={searchQuery}
                onChange={handleSearchChange}
                onPressEnter={handleSearchKeyPress}
                className="rounded-lg border-gray-300"
                allowClear
              />
            </div>

            {/* Right Section - Cart & Menu */}
            <div className="flex items-center gap-6">
              {/* Cart Icon */}
              <Link 
                to="/cart" 
                className="relative flex items-center text-gray-700 hover:text-blue-600 transition"
              >
                <ShoppingOutlined style={{ fontSize: "20px" }} />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full font-bold">
                    {totalItems}
                  </span>
                )}
              </Link>

              {/* Mobile Menu Button */}
              <Button
                type="text"
                icon={<MenuOutlined style={{ fontSize: "20px" }} />}
                onClick={() => setDrawerOpen(true)}
                className="md:hidden text-gray-700"
              />
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="md:hidden pb-4">
            <Input
              placeholder="Search products..."
              prefix={<FiSearch className="text-gray-400" />}
              value={searchQuery}
              onChange={handleSearchChange}
              onPressEnter={handleSearchKeyPress}
              className="rounded-lg border-gray-300"
              allowClear
            />
          </div>

          {/* Category Navigation Bar */}
          <div className="border-t border-gray-100 hidden md:block py-0">
            <div className="flex items-center gap-1 overflow-x-auto pb-2">
              <button
                onClick={() => handleCategoryClick(null)}
                className="px-4 py-3 text-sm font-medium text-gray-700 hover:text-blue-600 border-b-2 border-transparent hover:border-blue-600 transition whitespace-nowrap"
              >
                All Categories
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  className="px-4 py-3 text-sm font-medium text-gray-700 hover:text-blue-600 border-b-2 border-transparent hover:border-blue-600 transition whitespace-nowrap"
                >
                  {cat.name || cat.categoryName}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <Drawer
        title={
          <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Menu
          </div>
        }
        placement="left"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        bodyStyle={{ padding: "0" }}
      >
        <Menu 
          items={menuItems}
          style={{ border: "none" }}
        />
      </Drawer>
    </>
  );
}
