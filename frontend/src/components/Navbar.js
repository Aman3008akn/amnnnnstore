import React, { useContext, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../App';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { Menu, ShoppingCart, User, LogOut, Settings } from 'lucide-react';

const Navbar = () => {
  const { user, logout, cart } = useContext(AuthContext);
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const cartItemsCount = cart?.items?.reduce((total, item) => total + item.quantity, 0) || 0;

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/products', label: 'Products' },
  ];

  const NavLinks = ({ mobile = false }) => (
    <div className={`${mobile ? 'flex flex-col space-y-4' : 'hidden md:flex space-x-8'}`}>
      {navItems.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`transition-colors hover:text-orange-600 font-medium ${
            location.pathname === item.path 
              ? 'text-orange-600 nav-active' 
              : 'text-gray-700'
          }`}
          onClick={() => mobile && setIsOpen(false)}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );

  const UserActions = ({ mobile = false }) => (
    <div className={`${mobile ? 'flex flex-col space-y-4' : 'flex items-center space-x-4'}`}>
      {user ? (
        <>
          <Link 
            to="/cart" 
            className="relative"
            onClick={() => mobile && setIsOpen(false)}
          >
            <Button variant="outline" size="sm" className="relative">
              <ShoppingCart className="h-4 w-4" />
              {cartItemsCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-orange-500"
                >
                  {cartItemsCount}
                </Badge>
              )}
            </Button>
          </Link>
          
          <Link 
            to="/orders"
            onClick={() => mobile && setIsOpen(false)}
          >
            <Button variant="outline" size="sm">
              Orders
            </Button>
          </Link>

          {user.role === 'admin' && (
            <Link 
              to="/admin"
              onClick={() => mobile && setIsOpen(false)}
            >
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Admin
              </Button>
            </Link>
          )}

          <div className={`${mobile ? 'flex flex-col space-y-2' : 'flex items-center space-x-2'}`}>
            <span className="text-sm font-medium text-gray-700">
              Hi, {user.full_name.split(' ')[0]}
            </span>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                logout();
                mobile && setIsOpen(false);
              }}
              className="text-red-600 hover:text-red-700"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </>
      ) : (
        <Link 
          to="/auth"
          onClick={() => mobile && setIsOpen(false)}
        >
          <Button className="bg-gradient-to-r from-orange-500 to-pink-500 text-white font-semibold">
            <User className="h-4 w-4 mr-2" />
            Login
          </Button>
        </Link>
      )}
    </div>
  );

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-soft">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold gradient-text">
              Shukla's Store
            </div>
          </Link>

          {/* Desktop Navigation */}
          <NavLinks />

          {/* Desktop User Actions */}
          <div className="hidden md:block">
            <UserActions />
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <div className="flex flex-col space-y-8 mt-8">
                  <Link to="/" className="text-2xl font-bold gradient-text" onClick={() => setIsOpen(false)}>
                    Shukla's Store
                  </Link>
                  <NavLinks mobile />
                  <div className="border-t pt-4">
                    <UserActions mobile />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;