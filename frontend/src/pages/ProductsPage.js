import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../App';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { Search, Star, Filter, Grid, List, ShoppingCart } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProductsPage = () => {
  const { addToCart } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, searchTerm]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory !== 'all') {
        params.category = selectedCategory;
      }
      if (searchTerm.trim()) {
        params.search = searchTerm;
      }

      const response = await axios.get(`${API}/products`, { params });
      setProducts(response.data);

      // Extract categories from products
      const uniqueCategories = [...new Set(response.data.map(p => p.category))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId, productName) => {
    const result = await addToCart(productId, 1);
    if (result.success) {
      toast.success(`Added ${productName} to cart!`);
    } else {
      toast.error(result.error || 'Failed to add to cart');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const ProductCard = ({ product }) => (
    <Card className={`overflow-hidden card-hover shadow-soft border-0 bg-white ${viewMode === 'list' ? 'flex flex-row' : ''}`}>
      <div className={`relative overflow-hidden ${viewMode === 'list' ? 'w-48 flex-shrink-0' : ''}`}>
        <img 
          src={product.image_urls[0] || '/api/placeholder/300/250'} 
          alt={product.name}
          className={`object-cover transition-transform duration-300 hover:scale-105 ${
            viewMode === 'list' ? 'w-full h-full' : 'w-full h-64'
          }`}
        />
        {product.stock_quantity < 10 && (
          <Badge className="absolute top-3 left-3 bg-red-500 text-white">
            Low Stock
          </Badge>
        )}
      </div>
      <CardContent className={`p-6 ${viewMode === 'list' ? 'flex-1 flex flex-col justify-between' : ''}`}>
        <div>
          <div className="flex items-center gap-1 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            ))}
            <span className="text-sm text-gray-500 ml-2">(4.{Math.floor(Math.random() * 9) + 1})</span>
          </div>
          <h3 className={`font-semibold text-gray-900 mb-2 ${viewMode === 'list' ? 'text-lg' : 'text-xl'}`}>
            {product.name}
          </h3>
          <p className={`text-gray-600 mb-4 ${viewMode === 'list' ? 'line-clamp-2' : 'line-clamp-3'}`}>
            {product.description}
          </p>
          <Badge variant="secondary" className="mb-4">
            {product.category}
          </Badge>
        </div>
        <div className={`flex items-center ${viewMode === 'list' ? 'justify-between' : 'justify-between'}`}>
          <span className="text-2xl font-bold text-orange-600 price-text">
            ${product.price.toFixed(2)}
          </span>
          <div className="flex gap-2">
            <Link to={`/products/${product.id}`}>
              <Button 
                variant="outline" 
                size="sm"
                className="border-orange-300 text-orange-600 hover:bg-orange-50"
                data-testid={`view-product-${product.id}`}
              >
                View Details
              </Button>
            </Link>
            <Button 
              size="sm"
              onClick={() => handleAddToCart(product.id, product.name)}
              className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white"
              data-testid={`add-to-cart-${product.id}`}
            >
              <ShoppingCart className="h-4 w-4 mr-1" />
              Add to Cart
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Our <span className="gradient-text">Products</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover our amazing collection of premium products carefully curated just for you.
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8 shadow-soft border-0 bg-white/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1">
                <form onSubmit={handleSearch} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 input-focus"
                      data-testid="product-search"
                    />
                  </div>
                  <Button 
                    type="submit"
                    className="bg-gradient-to-r from-orange-500 to-pink-500 text-white"
                    data-testid="search-btn"
                  >
                    Search
                  </Button>
                </form>
              </div>
              
              <div className="flex gap-2 items-center">
                <Filter className="h-4 w-4 text-gray-500" />
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48" data-testid="category-select">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <div className="flex border rounded-md">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="rounded-r-none"
                    data-testid="grid-view-btn"
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="rounded-l-none"
                    data-testid="list-view-btn"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products */}
        {loading ? (
          <div className={viewMode === 'grid' ? 'product-grid' : 'space-y-4'}>
            {[...Array(6)].map((_, i) => (
              <Card key={i} className={`overflow-hidden ${viewMode === 'list' ? 'flex flex-row' : ''}`}>
                <div className={`skeleton ${viewMode === 'list' ? 'w-48 h-32' : 'h-64'} rounded-t-lg`}></div>
                <CardContent className={`p-6 ${viewMode === 'list' ? 'flex-1' : ''}`}>
                  <div className="h-4 skeleton mb-2 rounded"></div>
                  <div className="h-4 skeleton mb-4 w-2/3 rounded"></div>
                  <div className="h-8 skeleton rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm ? `No products match "${searchTerm}"` : 'No products available in this category'}
            </p>
            <Button 
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
              }}
              className="bg-gradient-to-r from-orange-500 to-pink-500 text-white"
              data-testid="clear-filters-btn"
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'product-grid' : 'space-y-4'} data-testid="products-list">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Results Info */}
        {!loading && products.length > 0 && (
          <div className="text-center mt-8 text-gray-600">
            Showing {products.length} product{products.length !== 1 ? 's' : ''}
            {selectedCategory !== 'all' && ` in ${selectedCategory}`}
            {searchTerm && ` matching "${searchTerm}"`}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;