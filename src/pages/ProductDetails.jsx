import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchProductById, fetchProducts } from "../services/api";
import { useCart } from "../context/CartContext";
import { Button, Badge, Tag, InputNumber, Row, Col, Divider, Card, Spin, message, Carousel } from "antd";
import { ShoppingCartOutlined, HeartOutlined, ShareAltOutlined } from "@ant-design/icons";
import ProductCard from "../components/ProductCard";

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [relatedIndex, setRelatedIndex] = useState(0);
  const carouselRef = useRef(null);

  useEffect(() => {
    const loadProductAndRelated = async () => {
      try {
        setLoading(true);

        // Fetch current product (might be missing images array if API not updated)
        const prod = await fetchProductById(id);

        // Create initial product object
        let finalProduct = { ...prod };
        let productsToProcess = [];

        // Determine category ID to fetch list
        let categoryId = prod.categoryId || prod.category?.id;

        try {
          if (categoryId) {
            productsToProcess = await fetchProducts(categoryId);
          } else {
            // Fallback: If no category ID in single product, fetch ALL products
            // This ensures we can find the product details (including images) and its category
            productsToProcess = await fetchProducts();
          }
        } catch (e) {
          console.error("Error fetching product list:", e);
        }

        // Find current product in the fetched list
        // This is crucial because pulling from GetAllProductsApi is where the 'images' array lives
        const detailedProduct = productsToProcess.find(p => p.id == id); // Using loose equality

        if (detailedProduct) {
          // Merge images if available
          if (detailedProduct.images && detailedProduct.images.length > 0) {
            finalProduct.images = detailedProduct.images;
          }

          // Fix categoryId if it was missing 
          if (!categoryId && detailedProduct.categoryId) {
            categoryId = detailedProduct.categoryId;
          }
        } else {
          console.warn("Could not find current product in list to merge images");
        }

        setProduct(finalProduct);

        // Filter related products
        if (productsToProcess.length > 0) {
          let related = [];
          if (categoryId) {
            // Return products from same category, excluding current
            related = productsToProcess.filter(p =>
              (p.categoryId == categoryId || p.category?.id == categoryId) &&
              p.id != id
            );
          } else {
            // Fallback if still no category: just exclude current
            related = productsToProcess.filter(p => p.id != id);
          }
          setRelatedProducts(related);
        }

      } catch (err) {
        console.error("Error loading product:", err);
        message.error("Failed to load product details");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadProductAndRelated();
    }
  }, [id]);

  const handleAddToCart = () => {
    if (quantity > 0) {
      for (let i = 0; i < quantity; i++) {
        addToCart(product);
      }
      message.success(`${quantity} item(s) added to cart!`);
      setQuantity(1);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spin size="large" />
      </div>
    );
  }

  if (!product) {
    return <div className="p-8 text-center text-xl">Product not found</div>;
  }

  // Get product images (support single image or multiple images)
  const productImages = product.images && Array.isArray(product.images)
    ? product.images
    : [product.image || "/images/default-product.png"];

  // Calculate discount percentage
  const originalPrice = product.originalPrice || product.price * 1.3;
  const discountPercent = Math.round(((originalPrice - product.price) / originalPrice) * 100);
  const discountAmount = (originalPrice - product.price).toFixed(2);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4">

        {/* Product Details Container */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <Row gutter={[40, 40]}>

            {/* Product Image Section */}
            <Col xs={24} md={12}>
              <div className="relative sticky top-20">
                {/* Main Image Carousel */}
                <div className="bg-gray-100 rounded-lg overflow-hidden h-96 flex items-center justify-center relative group mb-4">
                  {/* Carousel for multiple images */}
                  {productImages.length > 1 ? (
                    <>
                      <Carousel
                        autoplay
                        effect="fade"
                        dotPosition="bottom"
                        className="w-full h-96"
                        ref={carouselRef}
                        afterChange={(current) => setSelectedImageIndex(current)}
                      >
                        {productImages.map((image, index) => (
                          <div key={index} className="flex items-center justify-center h-96 bg-gray-100">
                            <img
                              src={image}
                              alt={`${product.title} - ${index + 1}`}
                              className="h-full w-full object-contain p-6 hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        ))}
                      </Carousel>

                      {/* Thumbnail Gallery */}
                      <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
                        {productImages.map((image, index) => (
                          <div
                            key={index}
                            onClick={() => {
                              setSelectedImageIndex(index);
                              if (carouselRef.current) {
                                carouselRef.current.goTo(index);
                              }
                            }}
                            className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden cursor-pointer border-2 transition ${selectedImageIndex === index
                              ? "border-blue-600"
                              : "border-gray-300 hover:border-blue-400"
                              }`}
                          >
                            <img
                              src={image}
                              alt={`Thumbnail ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    // Single image display
                    <img
                      src={productImages[0]}
                      alt={product.title}
                      className="w-full h-full object-contain p-6 hover:scale-105 transition-transform duration-300"
                    />
                  )}
                </div>

                {/* Image Counter */}
                {productImages.length > 1 && (
                  <div className="text-center text-sm text-gray-600 mt-2">
                    Image {selectedImageIndex + 1} of {productImages.length}
                  </div>
                )}
              </div>
            </Col>

            {/* Product Info Section */}
            <Col xs={24} md={12}>
              <div>
                {/* Title */}
                <h1 className="text-4xl font-bold text-gray-800 mb-2">
                  {product.title}
                </h1>

                {/* Rating & Reviews */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center">
                    <span className="text-yellow-400 mr-1">★★★★★</span>
                    <span className="text-gray-600 text-sm">(128 reviews)</span>
                  </div>
                </div>

                <Divider />

                {/* Price Section */}
                <div className="mb-6">
                  <div className="flex items-center gap-4 mb-3">
                    <span className="text-4xl font-bold text-blue-600">
                      ${product.price}
                    </span>
                  </div>
                  <p className="text-green-600 font-semibold mb-2">✓ In Stock - Ready to Ship</p>
                  <p className="text-gray-600">Stock: 25+ units available</p>
                </div>

                <Divider />

                {/* Description */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Product Description</h3>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    {product.description || "Premium quality product designed for superior performance and durability."}
                  </p>
                </div>

                {/* Quantity Selector */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold mb-2">Quantity</label>
                  <div className="flex items-center gap-4">
                    <InputNumber
                      min={1}
                      max={100}
                      value={quantity}
                      onChange={setQuantity}
                      style={{ width: "100px" }}
                    />
                    <span className="text-sm text-gray-600">
                      Total: ${(product.price * quantity).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 mb-6">
                  <Button
                    type="primary"
                    size="large"
                    icon={<ShoppingCartOutlined />}
                    onClick={handleAddToCart}
                    className="flex-1 h-12 text-lg"
                  >
                    Add to Cart
                  </Button>
                  <Button
                    size="large"
                    icon={<HeartOutlined />}
                    className="h-12"
                  >
                    Wishlist
                  </Button>
                  <Button
                    size="large"
                    icon={<ShareAltOutlined />}
                    className="h-12"
                  >
                    Share
                  </Button>
                </div>

                {/* Trust Badges */}
                <div className="grid grid-cols-2 gap-4">
                  <Card className="text-center p-4 border">
                    <div className="text-2xl mb-2">🚚</div>
                    <p className="text-sm font-semibold">Free Shipping</p>
                    <p className="text-xs text-gray-600">On orders over $50</p>
                  </Card>
                  <Card className="text-center p-4 border">
                    <div className="text-2xl mb-2">🔒</div>
                    <p className="text-sm font-semibold">Secure Payment</p>
                    <p className="text-xs text-gray-600">100% secure checkout</p>
                  </Card>
                  <Card className="text-center p-4 border">
                    <div className="text-2xl mb-2">💰</div>
                    <p className="text-sm font-semibold">Money Back</p>
                    <p className="text-xs text-gray-600">15-day guarantee</p>
                  </Card>
                  <Card className="text-center p-4 border">
                    <div className="text-2xl mb-2">📞</div>
                    <p className="text-sm font-semibold">24/7 Support</p>
                    <p className="text-xs text-gray-600">Dedicated support team</p>
                  </Card>
                </div>
              </div>
            </Col>
          </Row>
        </div>

        {/* Additional Information */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-6">Additional Information</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold mb-3">Features</h3>
              <ul className="text-gray-700 space-y-2">
                <li>✓ Premium quality material</li>
                <li>✓ Durable construction</li>
                <li>✓ Easy to use</li>
                <li>✓ Lifetime warranty</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3">Specifications</h3>
              <ul className="text-gray-700 space-y-2">
                <li><strong>SKU:</strong> {product.id}</li>
                <li><strong>Category:</strong> {product.categoryName || "General"}</li>
                <li><strong>Availability:</strong> In Stock</li>
                <li><strong>Warranty:</strong> 12 months</li>
              </ul>
            </div>
          </div>
        </div>

        {/* DEBUG: Temporary Data View */}
        <div className="mt-8 bg-gray-200 p-4 rounded text-xs font-mono overflow-auto">
          <h3>Debug Info:</h3>
          <p><strong>ID:</strong> {id}</p>
          <p><strong>Images Length:</strong> {productImages.length}</p>
          <p><strong>Raw Images:</strong> {JSON.stringify(product.images)}</p>
          <p><strong>Computed ProductImages:</strong> {JSON.stringify(productImages)}</p>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-12 bg-white rounded-lg shadow-lg p-8">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                Related Products
              </h2>
              <p className="text-gray-600">
                Other products from {product.categoryName || "this category"}
              </p>
              <div className="h-1 w-20 bg-gradient-to-r from-blue-600 to-cyan-600 mt-3"></div>
            </div>

            {/* Related Products Carousel - Single Column */}
            <div className="flex items-center gap-4">
              <Button
                type="primary"
                shape="circle"
                size="large"
                onClick={() => setRelatedIndex((prev) => (prev === 0 ? relatedProducts.length - 1 : prev - 1))}
                className="flex-shrink-0"
              >
                ←
              </Button>

              <div className="flex-1">
                <div className="flex justify-center">
                  <div className="w-full max-w-sm">
                    <ProductCard product={relatedProducts[relatedIndex]} />
                  </div>
                </div>

                {/* Indicator */}
                <div className="text-center mt-4 text-gray-600">
                  {relatedIndex + 1} of {relatedProducts.length}
                </div>
              </div>

              <Button
                type="primary"
                shape="circle"
                size="large"
                onClick={() => setRelatedIndex((prev) => (prev === relatedProducts.length - 1 ? 0 : prev + 1))}
                className="flex-shrink-0"
              >
                →
              </Button>
            </div>

            {/* View All Button */}
            <div className="text-center mt-8">
              <Link to={`/?categoryId=${product.categoryId}`}>
                <Button type="primary" size="large" className="px-8">
                  View All Products in {product.categoryName || "Category"}
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
