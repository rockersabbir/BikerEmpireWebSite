import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { fetchCategories, fetchProducts } from "../services/api";
import ProductCard from "../components/ProductCard";
import { Spin, Empty, Carousel } from "antd";

export default function LandingPage() {
  const location = useLocation();
  const [categories, setCategories] = useState([]);
  const [categoryProducts, setCategoryProducts] = useState({});
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Get selected category and search query from navigation state
  useEffect(() => {
    if (location.state?.selectedCategory !== undefined) {
      setSelectedCategory(location.state.selectedCategory);
    }
    if (location.state?.searchQuery !== undefined) {
      setSearchQuery(location.state.searchQuery);
    }
  }, [location]);

  // Load categories once
  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  // Load products for all categories
  useEffect(() => {
    if (categories.length === 0) return;

    setLoading(true);
    const loadAllProducts = async () => {
      const products = {};
      
      try {
        // Load products for each category
        for (const category of categories) {
          const prods = await fetchProducts(category.id);
          products[category.id] = prods;
        }
        setCategoryProducts(products);
      } catch (err) {
        console.error("Error loading products:", err);
      } finally {
        setLoading(false);
      }
    };

    loadAllProducts();
  }, [categories]);

  // Filter products based on search query
  const getFilteredProducts = (products) => {
    if (!searchQuery.trim()) return products;
    
    return products.filter(product => 
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Banner Carousel */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="w-full h-56 bg-gray-200 rounded-lg overflow-hidden">
          <Carousel autoplay>
            <div className="h-56">
              <img
                src="/KTC.jpg"
                alt="KTC Banner"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="h-56">
              <img
                src="/BEProduct.jpg"
                alt="BEProduct Banner"
                className="w-full h-full object-cover"
              />
            </div>
          </Carousel>
        </div>
      </div>

      {/* Products Section - Category Wise */}
      <div className="max-w-7xl mx-auto px-6 py-12" id="products">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
            Our Products
          </h1>
          <p className="text-gray-600">Discover our amazing collection</p>
        </div>

        {loading ? (
          <div className="mt-16 flex justify-center">
            <Spin size="large" />
          </div>
        ) : (
          <>
            {/* Show search results if searching */}
            {searchQuery ? (
              <div className="mt-8">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-1">
                    Search Results for "{searchQuery}"
                  </h2>
                  <p className="text-sm text-gray-600">
                    Found {(() => {
                      let count = 0;
                      Object.values(categoryProducts).forEach(products => {
                        count += getFilteredProducts(products).length;
                      });
                      return count;
                    })()} product(s)
                  </p>
                </div>

                {(() => {
                  let allFilteredProducts = [];
                  Object.values(categoryProducts).forEach(products => {
                    allFilteredProducts = [...allFilteredProducts, ...getFilteredProducts(products)];
                  });

                  return allFilteredProducts.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {allFilteredProducts.map(product => (
                        <ProductCard key={product.id} product={product} />
                      ))}
                    </div>
                  ) : (
                    <Empty description={`No products found matching "${searchQuery}"`} />
                  );
                })()}
              </div>
            ) : selectedCategory ? (
              // If category selected, show only that category's products
              <>
                {(() => {
                  const selectedCat = categories.find(cat => cat.id === selectedCategory);
                  const products = getFilteredProducts(categoryProducts[selectedCategory] || []);
                  
                  return (
                    <div className="mt-8">
                      <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-800 mb-1">
                          {selectedCat?.name || selectedCat?.categoryName}
                        </h2>
                        <p className="text-sm text-gray-600">
                          {products.length} products available
                        </p>
                      </div>

                      {products.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {products.map(product => (
                            <ProductCard key={product.id} product={product} />
                          ))}
                        </div>
                      ) : (
                        <Empty description={`No products in ${selectedCat?.name || selectedCat?.categoryName}`} />
                      )}
                    </div>
                  );
                })()}
              </>
            ) : (
              // Show all categories
              <>
                {categories.map(category => {
                  const products = getFilteredProducts(categoryProducts[category.id] || []);
                  return (
                    <div key={category.id} className="mb-16">
                      {/* Category Header */}
                      <div className="flex items-center justify-between mb-6 mt-8">
                        <div>
                          <h2 className="text-2xl font-bold text-gray-800 mb-1">
                            {category.name || category.categoryName}
                          </h2>
                          <p className="text-sm text-gray-600">
                            {products.length} products available
                          </p>
                        </div>
                        {products.length > 0 && (
                          <button 
                            onClick={() => setSelectedCategory(category.id)}
                            className="text-blue-600 hover:text-blue-800 font-semibold text-sm"
                          >
                            View All →
                          </button>
                        )}
                      </div>

                      {/* Products Grid */}
                      {products.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 border-l-4 border-blue-600 pl-6 pb-6">
                          {products.slice(0, 8).map(product => (
                            <ProductCard key={product.id} product={product} />
                          ))}
                        </div>
                      ) : (
                        <Empty description={`No products in ${category.name || category.categoryName}`} className="py-8" />
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {/* Trust Badges Section */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 py-12 border-t">
              <div className="text-center">
                <div className="text-3xl mb-2">🚚</div>
                <h3 className="font-semibold mb-1">Free Shipping & Return</h3>
                <p className="text-sm text-gray-600">All Orders Over 5 Items</p>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-2">🔒</div>
                <h3 className="font-semibold mb-1">Secure Payment</h3>
                <p className="text-sm text-gray-600">We ensure secure payment</p>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-2">💰</div>
                <h3 className="font-semibold mb-1">Money Back Guarantee</h3>
                <p className="text-sm text-gray-600">Any back within 15 days</p>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-2">📞</div>
                <h3 className="font-semibold mb-1">Customer Support</h3>
                <p className="text-sm text-gray-600">Call or email us 24/7</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
