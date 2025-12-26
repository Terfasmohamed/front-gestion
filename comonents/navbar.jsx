import { TrendingUp, ShoppingCart, Users, Wallet, Menu, X } from 'lucide-react';
import { useState } from 'react';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const NavLink = ({ href, icon: Icon, children }) => (
    <a 
      href={href}
      onClick={() => setIsMenuOpen(false)}
      className="flex items-center gap-2 text-white px-5 py-2.5 rounded-lg font-medium transition-all duration-200 hover:text-pink-500 hover:bg-opacity-20 hover:scale-105 active:scale-95 backdrop-blur-sm"
    >
      <Icon className="w-5 h-5" />
      <span>{children}</span>
    </a>
  );

  return (
    <nav className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-xl">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo/Brand */}
          <div className="flex items-center space-x-3">
            <div className=" bg-opacity-20 p-2 rounded-lg backdrop-blur-sm">
              <Wallet className="w-7 h-7 text-white" />
            </div>
            <span className="text-white text-2xl font-bold">FinanceApp</span>
          </div>

          {/* Navigation Links - Desktop */}
          <ul className="hidden md:flex gap-2 items-center list-none m-0 p-0">
            <li>
              <NavLink href="/entrees" icon={TrendingUp}>
                Entrées
              </NavLink>
            </li>
            <li>
              <NavLink href="/achats" icon={ShoppingCart}>
                Achats
              </NavLink>
            </li>
            <li>
              <NavLink href="/employes" icon={Users}>
                Employés
              </NavLink>
            </li>
            <li>
              <NavLink href="/statistiques" icon={TrendingUp}>
                Statistiques
              </NavLink>
            </li>
          </ul>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-white p-2 rounded-lg hover:bg-white hover:bg-opacity-20 transition-all duration-200"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4">
            <ul className="flex flex-col gap-2 list-none m-0 p-0">
              <li>
                <NavLink href="/entrees" icon={TrendingUp}>
                  Entrées
                </NavLink>
              </li>
              <li>
                <NavLink href="/achats" icon={ShoppingCart}>
                  Achats
                </NavLink>
              </li>
              <li>
                <NavLink href="/employes" icon={Users}>
                  Employés
                </NavLink>
              </li>
              <li>
                <NavLink href="/statistiques" icon={TrendingUp}>

                  Statistiques
                </NavLink>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* Decorative Bottom Border */}
      <div className="h-1 bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 opacity-50"></div>
    </nav>
  );
}

export default Navbar;