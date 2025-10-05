import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Tag, 
  TrendingUp, 
  Plus,
  Edit,
  Trash2,
  Eye,
  Calendar,
  DollarSign
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { path: '/admin/products', icon: Package, label: 'Products' },
    { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
    { path: '/admin/customers', icon: Users, label: 'Customers' },
    { path: '/admin/coupons', icon: Tag, label: 'Coupons' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-strong min-h-screen">
          <div className="p-6">
            <h2 className="text-2xl font-bold gradient-text mb-8">Admin Panel</h2>
            <nav className="space-y-2">
              {navItems.map((item) => {
                const isActive = item.exact ? 
                  currentPath === item.path : 
                  currentPath.startsWith(item.path);
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive 
                        ? 'bg-gradient-to-r from-orange-100 to-pink-100 text-orange-700 font-semibold' 
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                    data-testid={`nav-${item.label.toLowerCase()}`}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          <Routes>
            <Route path="/" element={<DashboardOverview />} />
            <Route path="/products" element={<ProductsManagement />} />
            <Route path="/orders" element={<OrdersManagement />} />
            <Route path="/customers" element={<CustomersManagement />} />
            <Route path="/coupons" element={<CouponsManagement />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

const DashboardOverview = () => {
  const [analytics, setAnalytics] = useState({
    total_orders: 0,
    total_users: 0,
    total_products: 0,
    total_revenue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/admin/analytics`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalytics(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      toast.error('Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      title: 'Total Revenue',
      value: `$${analytics.total_revenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'from-green-500 to-emerald-500'
    },
    {
      title: 'Total Orders',
      value: analytics.total_orders,
      icon: ShoppingCart,
      color: 'from-orange-500 to-pink-500'
    },
    {
      title: 'Total Products',
      value: analytics.total_products,
      icon: Package,
      color: 'from-blue-500 to-indigo-500'
    },
    {
      title: 'Total Customers',
      value: analytics.total_users,
      icon: Users,
      color: 'from-purple-500 to-pink-500'
    }
  ];

  return (
    <div className="space-y-8" data-testid="dashboard-overview">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
        <p className="text-gray-600">Welcome to Shukla's Store Admin Panel</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="shadow-soft border-0">
              <CardContent className="p-6">
                <div className="skeleton h-16 w-full rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card key={index} className="shadow-soft border-0 bg-white card-hover">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-2" data-testid={`stat-${stat.title.toLowerCase().replace(' ', '-')}`}>
                      {stat.value}
                    </p>
                  </div>
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-full flex items-center justify-center`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="shadow-soft border-0 bg-white">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <ShoppingCart className="h-4 w-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">New order received</p>
                  <p className="text-sm text-gray-600">Order #ORD001 - $125.99</p>
                </div>
                <Badge variant="secondary">2 min ago</Badge>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="h-4 w-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">New customer registered</p>
                  <p className="text-sm text-gray-600">john.doe@email.com</p>
                </div>
                <Badge variant="secondary">5 min ago</Badge>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                  <Package className="h-4 w-4 text-orange-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Low stock alert</p>
                  <p className="text-sm text-gray-600">Wireless Headphones - 5 units left</p>
                </div>
                <Badge variant="secondary">10 min ago</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-soft border-0 bg-white">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/admin/products" className="block">
              <Button className="w-full justify-start bg-gradient-to-r from-orange-500 to-pink-500 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Add New Product
              </Button>
            </Link>
            <Link to="/admin/orders" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Eye className="h-4 w-4 mr-2" />
                View All Orders
              </Button>
            </Link>
            <Link to="/admin/coupons" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Tag className="h-4 w-4 mr-2" />
                Create Coupon
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const ProductsManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock_quantity: '',
    image_urls: [],
    tags: []
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API}/products`);
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const productData = {
        ...productForm,
        price: parseFloat(productForm.price),
        stock_quantity: parseInt(productForm.stock_quantity),
        image_urls: productForm.image_urls.filter(url => url.trim()),
        tags: productForm.tags.filter(tag => tag.trim())
      };

      if (editingProduct) {
        await axios.put(`${API}/products/${editingProduct.id}`, productData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Product updated successfully');
      } else {
        await axios.post(`${API}/products`, productData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Product created successfully');
      }

      setShowAddDialog(false);
      setEditingProduct(null);
      setProductForm({
        name: '',
        description: '',
        price: '',
        category: '',
        stock_quantity: '',
        image_urls: [],
        tags: []
      });
      fetchProducts();
    } catch (error) {
      console.error('Failed to save product:', error);
      toast.error('Failed to save product');
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      stock_quantity: product.stock_quantity.toString(),
      image_urls: product.image_urls,
      tags: product.tags
    });
    setShowAddDialog(true);
  };

  const addImageUrl = () => {
    setProductForm({
      ...productForm,
      image_urls: [...productForm.image_urls, '']
    });
  };

  const updateImageUrl = (index, url) => {
    const newUrls = [...productForm.image_urls];
    newUrls[index] = url;
    setProductForm({
      ...productForm,
      image_urls: newUrls
    });
  };

  const removeImageUrl = (index) => {
    const newUrls = productForm.image_urls.filter((_, i) => i !== index);
    setProductForm({
      ...productForm,
      image_urls: newUrls
    });
  };

  return (
    <div className="space-y-8" data-testid="products-management">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Products Management</h1>
          <p className="text-gray-600">Manage your product catalog</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button 
              className="bg-gradient-to-r from-orange-500 to-pink-500 text-white"
              data-testid="add-product-btn"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
              <DialogDescription>
                {editingProduct ? 'Update product information' : 'Create a new product in your catalog'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmitProduct} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="product-name">Product Name *</Label>
                  <Input
                    id="product-name"
                    value={productForm.name}
                    onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                    placeholder="Enter product name"
                    required
                    data-testid="product-name-input"
                  />
                </div>
                <div>
                  <Label htmlFor="product-category">Category *</Label>
                  <Input
                    id="product-category"
                    value={productForm.category}
                    onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                    placeholder="Enter category"
                    required
                    data-testid="product-category-input"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="product-description">Description *</Label>
                <Textarea
                  id="product-description"
                  value={productForm.description}
                  onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                  placeholder="Enter product description"
                  rows={3}
                  required
                  data-testid="product-description-input"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="product-price">Price *</Label>
                  <Input
                    id="product-price"
                    type="number"
                    step="0.01"
                    value={productForm.price}
                    onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                    placeholder="0.00"
                    required
                    data-testid="product-price-input"
                  />
                </div>
                <div>
                  <Label htmlFor="product-stock">Stock Quantity *</Label>
                  <Input
                    id="product-stock"
                    type="number"
                    value={productForm.stock_quantity}
                    onChange={(e) => setProductForm({...productForm, stock_quantity: e.target.value})}
                    placeholder="0"
                    required
                    data-testid="product-stock-input"
                  />
                </div>
              </div>

              <div>
                <Label>Image URLs</Label>
                <div className="space-y-2">
                  {productForm.image_urls.map((url, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        value={url}
                        onChange={(e) => updateImageUrl(index, e.target.value)}
                        placeholder="https://example.com/image.jpg"
                        data-testid={`image-url-${index}`}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => removeImageUrl(index)}
                        data-testid={`remove-image-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={addImageUrl} data-testid="add-image-btn">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Image URL
                  </Button>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-gradient-to-r from-orange-500 to-pink-500 text-white"
                  data-testid="save-product-btn"
                >
                  {editingProduct ? 'Update Product' : 'Create Product'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="shadow-soft border-0">
              <div className="skeleton h-48 rounded-t-lg"></div>
              <CardContent className="p-4">
                <div className="skeleton h-4 mb-2 rounded"></div>
                <div className="skeleton h-4 mb-4 w-2/3 rounded"></div>
                <div className="skeleton h-8 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="products-grid">
          {products.map((product) => (
            <Card key={product.id} className="shadow-soft border-0 bg-white card-hover">
              <div className="relative">
                <img 
                  src={product.image_urls[0] || '/api/placeholder/300/200'} 
                  alt={product.name}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
                {product.stock_quantity < 10 && (
                  <Badge className="absolute top-2 right-2 bg-red-500 text-white">
                    Low Stock
                  </Badge>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
                  {product.name}
                </h3>
                <p className="text-gray-600 mb-2 line-clamp-2">
                  {product.description}
                </p>
                <Badge variant="secondary" className="mb-3">
                  {product.category}
                </Badge>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-2xl font-bold text-orange-600 price-text">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="text-sm text-gray-500">
                    Stock: {product.stock_quantity}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleEditProduct(product)}
                    className="flex-1"
                    data-testid={`edit-product-${product.id}`}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="text-red-600 border-red-300 hover:bg-red-50"
                    data-testid={`delete-product-${product.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const OrdersManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/admin/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API}/admin/orders/${orderId}/status`, null, {
        params: { status: newStatus },
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Order status updated');
      fetchOrders();
    } catch (error) {
      console.error('Failed to update order status:', error);
      toast.error('Failed to update order status');
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'confirmed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'processing': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'shipped': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const orderStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

  return (
    <div className="space-y-8" data-testid="orders-management">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Orders Management</h1>
        <p className="text-gray-600">Manage customer orders and track fulfillment</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="shadow-soft border-0">
              <CardContent className="p-6">
                <div className="skeleton h-16 w-full rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4" data-testid="orders-list">
          {orders.map((order) => (
            <Card key={order.id} className="shadow-soft border-0 bg-white">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Order #{order.id.slice(-8).toUpperCase()}
                      </h3>
                      <Badge className={`${getStatusColor(order.status)} border font-medium px-3 py-1`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <p><span className="font-medium">Customer:</span> {order.user_id}</p>
                        <p><span className="font-medium">Items:</span> {order.items.length}</p>
                      </div>
                      <div>
                        <p><span className="font-medium">Total:</span> ${order.total.toFixed(2)}</p>
                        <p><span className="font-medium">Date:</span> {new Date(order.created_at).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p><span className="font-medium">Address:</span> {order.shipping_address.city}, {order.shipping_address.state}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Select value={order.status} onValueChange={(newStatus) => updateOrderStatus(order.id, newStatus)}>
                      <SelectTrigger className="w-40" data-testid={`order-status-${order.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {orderStatuses.map(status => (
                          <SelectItem key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    <Button variant="outline" size="sm" data-testid={`view-order-${order.id}`}>
                      <Eye className="h-4 w-4 mr-1" />
                      View Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const CustomersManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCustomers(response.data.filter(user => user.role === 'customer'));
    } catch (error) {
      console.error('Failed to fetch customers:', error);
      toast.error('Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8" data-testid="customers-management">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Customers Management</h1>
        <p className="text-gray-600">Manage your customer base</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="shadow-soft border-0">
              <CardContent className="p-6">
                <div className="skeleton h-16 w-full rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4" data-testid="customers-list">
          {customers.map((customer) => (
            <Card key={customer.id} className="shadow-soft border-0 bg-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {customer.full_name}
                    </h3>
                    <p className="text-gray-600 mb-2">{customer.email}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Joined: {new Date(customer.created_at).toLocaleDateString()}</span>
                      {customer.phone && <span>Phone: {customer.phone}</span>}
                      <Badge variant={customer.is_active ? 'default' : 'secondary'}>
                        {customer.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" data-testid={`view-customer-${customer.id}`}>
                      <Eye className="h-4 w-4 mr-1" />
                      View Orders
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const CouponsManagement = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  
  const [couponForm, setCouponForm] = useState({
    code: '',
    discount_type: 'percentage',
    discount_value: '',
    min_order_amount: '0',
    max_uses: '',
    expiry_date: ''
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/admin/coupons`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCoupons(response.data);
    } catch (error) {
      console.error('Failed to fetch coupons:', error);
      toast.error('Failed to fetch coupons');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitCoupon = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const couponData = {
        ...couponForm,
        discount_value: parseFloat(couponForm.discount_value),
        min_order_amount: parseFloat(couponForm.min_order_amount),
        max_uses: couponForm.max_uses ? parseInt(couponForm.max_uses) : null,
        expiry_date: couponForm.expiry_date ? new Date(couponForm.expiry_date).toISOString() : null
      };

      await axios.post(`${API}/admin/coupons`, couponData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success('Coupon created successfully');
      setShowAddDialog(false);
      setCouponForm({
        code: '',
        discount_type: 'percentage',
        discount_value: '',
        min_order_amount: '0',
        max_uses: '',
        expiry_date: ''
      });
      fetchCoupons();
    } catch (error) {
      console.error('Failed to create coupon:', error);
      toast.error('Failed to create coupon');
    }
  };

  return (
    <div className="space-y-8" data-testid="coupons-management">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Coupons Management</h1>
          <p className="text-gray-600">Create and manage discount coupons</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button 
              className="bg-gradient-to-r from-orange-500 to-pink-500 text-white"
              data-testid="add-coupon-btn"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Coupon
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Coupon</DialogTitle>
              <DialogDescription>
                Create a new discount coupon for your customers
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmitCoupon} className="space-y-4">
              <div>
                <Label htmlFor="coupon-code">Coupon Code *</Label>
                <Input
                  id="coupon-code"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({...couponForm, code: e.target.value.toUpperCase()})}
                  placeholder="SAVE10"
                  required
                  data-testid="coupon-code-input"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="discount-type">Discount Type *</Label>
                  <Select value={couponForm.discount_type} onValueChange={(value) => setCouponForm({...couponForm, discount_type: value})}>
                    <SelectTrigger data-testid="discount-type-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="discount-value">Discount Value *</Label>
                  <Input
                    id="discount-value"
                    type="number"
                    step={couponForm.discount_type === 'percentage' ? '1' : '0.01'}
                    value={couponForm.discount_value}
                    onChange={(e) => setCouponForm({...couponForm, discount_value: e.target.value})}
                    placeholder={couponForm.discount_type === 'percentage' ? '10' : '10.00'}
                    required
                    data-testid="discount-value-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="min-order">Minimum Order Amount</Label>
                  <Input
                    id="min-order"
                    type="number"
                    step="0.01"
                    value={couponForm.min_order_amount}
                    onChange={(e) => setCouponForm({...couponForm, min_order_amount: e.target.value})}
                    placeholder="0.00"
                    data-testid="min-order-input"
                  />
                </div>
                <div>
                  <Label htmlFor="max-uses">Maximum Uses (Optional)</Label>
                  <Input
                    id="max-uses"
                    type="number"
                    value={couponForm.max_uses}
                    onChange={(e) => setCouponForm({...couponForm, max_uses: e.target.value})}
                    placeholder="Unlimited"
                    data-testid="max-uses-input"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="expiry-date">Expiry Date (Optional)</Label>
                <Input
                  id="expiry-date"
                  type="datetime-local"
                  value={couponForm.expiry_date}
                  onChange={(e) => setCouponForm({...couponForm, expiry_date: e.target.value})}
                  data-testid="expiry-date-input"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-gradient-to-r from-orange-500 to-pink-500 text-white"
                  data-testid="save-coupon-btn"
                >
                  Create Coupon
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="shadow-soft border-0">
              <CardContent className="p-6">
                <div className="skeleton h-24 w-full rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="coupons-grid">
          {coupons.map((coupon) => (
            <Card key={coupon.id} className="shadow-soft border-0 bg-white card-hover">
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <h3 className="text-2xl font-bold text-orange-600 mb-2">
                    {coupon.code}
                  </h3>
                  <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-4 py-2">
                    {coupon.discount_type === 'percentage' 
                      ? `${coupon.discount_value}% OFF` 
                      : `$${coupon.discount_value} OFF`}
                  </Badge>
                </div>
                
                <div className="space-y-2 text-sm text-gray-600">
                  <p><span className="font-medium">Min Order:</span> ${coupon.min_order_amount.toFixed(2)}</p>
                  <p><span className="font-medium">Uses:</span> {coupon.used_count}{coupon.max_uses ? `/${coupon.max_uses}` : ' (unlimited)'}</p>
                  {coupon.expiry_date && (
                    <p><span className="font-medium">Expires:</span> {new Date(coupon.expiry_date).toLocaleDateString()}</p>
                  )}
                  <p><span className="font-medium">Status:</span> 
                    <Badge variant={coupon.is_active ? 'default' : 'secondary'} className="ml-2">
                      {coupon.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </p>
                </div>
                
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="flex-1" data-testid={`edit-coupon-${coupon.id}`}>
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="text-red-600 border-red-300 hover:bg-red-50"
                    data-testid={`delete-coupon-${coupon.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;