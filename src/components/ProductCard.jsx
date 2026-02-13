import { Link } from "react-router-dom";
import { Card, Button } from "antd";
import { ShoppingCartOutlined } from "@ant-design/icons";

export default function ProductCard({ product }) {
  return (
    <Link to={`/product/${product.id}`} className="block h-full">
      <Card
        hoverable
        className="h-full flex flex-col overflow-hidden"
        cover={
          <div className="h-48 bg-gray-100 overflow-hidden flex items-center justify-center">
            <img
              src={product.image || "/images/default-product.png"}
              alt={product.title}
              className="h-full w-full object-contain p-4 hover:scale-105 transition-transform duration-300"
            />
          </div>
        }
      >
        <div className="flex flex-col flex-grow">
          <h2 className="font-semibold text-base line-clamp-2 mb-2 text-gray-800">
            {product.title}
          </h2>
          
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl font-bold text-blue-600">
              ${product.price}
            </span>
          </div>

          <div className="flex items-center justify-between mt-auto pt-4 border-t">
            <span className="text-xs text-gray-500">In Stock</span>
            <Button
              type="primary"
              size="small"
              icon={<ShoppingCartOutlined />}
              onClick={(e) => {
                e.preventDefault();
              }}
            >
              View
            </Button>
          </div>
        </div>
      </Card>
    </Link>
  );
}
