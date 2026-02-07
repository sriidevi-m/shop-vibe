import { Link } from "react-router-dom";
import { ShoppingCart, Star } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

function ProductCard({ product }) {
  const { isAuthenticated } = useAuth();
  const { addToCart, loading } = useCart();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error("Please login to add items to cart");
      return;
    }

    try {
      await addToCart(product.id);
      toast.success(`${product.name} added to cart!`);
    } catch (error) {
      toast.error("Failed to add to cart");
    }
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-card border border-border/50 hover:border-violet-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/10"
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-background/80 backdrop-blur-sm border border-border/50">
            {product.category}
          </span>
        </div>
        {/* Quick Add Button */}
        <button
          onClick={handleAddToCart}
          disabled={loading}
          className="absolute bottom-3 right-3 p-2.5 rounded-full bg-violet-600 text-white opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-violet-700 disabled:opacity-50 shadow-lg"
          title="Add to cart"
        >
          <ShoppingCart className="h-4 w-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center gap-1 mb-2">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs font-medium text-muted-foreground">
            {product.rating}
          </span>
        </div>

        <h3 className="font-semibold text-sm mb-1 line-clamp-2 group-hover:text-violet-500 transition-colors">
          {product.name}
        </h3>

        <p className="text-xs text-muted-foreground line-clamp-2 mb-3 flex-1">
          {product.description}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <span className="text-lg font-bold bg-gradient-to-r from-violet-500 to-purple-600 bg-clip-text text-transparent">
            ${product.price.toFixed(2)}
          </span>
          <span
            className={`text-xs font-medium ${product.stock > 10 ? "text-green-500" : product.stock > 0 ? "text-amber-500" : "text-red-500"}`}
          >
            {product.stock > 10
              ? "In Stock"
              : product.stock > 0
                ? `Only ${product.stock} left`
                : "Out of Stock"}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
