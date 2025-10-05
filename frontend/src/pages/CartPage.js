import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../App';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { toast } from 'sonner';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';

const CartPage = () => {
  const { cart, removeFromCart, fetchCart } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity === 0) {
      await handleRemoveItem(productId);
      return;
    }
    
    // Note: This would need an update quantity endpoint in the backend
    // For now, we'll just show the current functionality
    toast.info('Quantity update feature coming soon!');
  };

  const handleRemoveItem = async (productId) => {
    setLoading(true);
    const result = await removeFromCart(productId);
    if (result.success) {
      toast.success('Item removed from cart');
      await fetchCart();
    } else {
      toast.error(result.error || 'Failed to remove item');
    }
    setLoading(false);
  };

  const calculateSubtotal = () => {
    return cart.items?.reduce((total, item) => total + (item.price * item.quantity), 0) || 0;
  };

  const subtotal = calculateSubtotal();
  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50 py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center py-16">
            <div className="text-6xl mb-6">🛒</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
            <p className="text-xl text-gray-600 mb-8">
              Looks like you haven't added anything to your cart yet.
            </p>
            <Link to="/products">
              <Button 
                size="lg"
                className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white px-8 py-4 text-lg font-semibold btn-hover-scale"
                data-testid="start-shopping-btn"
              >
                <ShoppingBag className="h-5 w-5 mr-2" />
                Start Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Shopping <span className="gradient-text">Cart</span>
            </h1>
            <p className="text-xl text-gray-600">
              Review your items and proceed to checkout
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => (
                <Card key={item.product_id} className="shadow-soft border-0 bg-white card-hover">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="w-full sm:w-24 h-24 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                        <img 
                          src="/api/placeholder/100/100" 
                          alt="Product"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid={`cart-item-name-${item.product_id}`}>
                          Product #{item.product_id}
                        </h3>
                        <p className="text-2xl font-bold text-orange-600 price-text mb-4">
                          ${item.price.toFixed(2)} each
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                              disabled={loading || item.quantity <= 1}
                              data-testid={`decrease-qty-${item.product_id}`}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="w-12 text-center font-medium" data-testid={`quantity-${item.product_id}`}>
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                              disabled={loading}
                              data-testid={`increase-qty-${item.product_id}`}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <span className="text-xl font-semibold text-gray-900">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemoveItem(item.product_id)}
                              disabled={loading}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                              data-testid={`remove-item-${item.product_id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="shadow-strong border-0 bg-white sticky top-8">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-gray-900">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({cart.items.length} items)</span>
                    <span data-testid="subtotal">${subtotal.toFixed(2)}</span>
                  </div>
                  
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? 'text-green-600 font-medium' : ''} data-testid="shipping">
                      {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-gray-600">
                    <span>Tax (8%)</span>
                    <span data-testid="tax">${tax.toFixed(2)}</span>
                  </div>
                  
                  {shipping === 0 && (
                    <div className="text-sm text-green-600 bg-green-50 p-3 rounded-lg">
                      🎉 You've qualified for free shipping!
                    </div>
                  )}
                  
                  <Separator />
                  
                  <div className="flex justify-between text-xl font-bold text-gray-900">
                    <span>Total</span>
                    <span data-testid="total">${total.toFixed(2)}</span>
                  </div>
                  
                  <div className="space-y-3 pt-4">
                    <Link to="/checkout" className="block">
                      <Button 
                        className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-semibold py-3 text-lg"
                        size="lg"
                        data-testid="checkout-btn"
                      >
                        Proceed to Checkout <ArrowRight className="h-5 w-5 ml-2" />
                      </Button>
                    </Link>
                    
                    <Link to="/products" className="block">
                      <Button 
                        variant="outline" 
                        className="w-full border-2 border-orange-300 text-orange-600 hover:bg-orange-50 py-3"
                        size="lg"
                        data-testid="continue-shopping-btn"
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Continue Shopping
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;