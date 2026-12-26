import { Link } from 'react-router-dom';
import { Instagram, Twitter, Facebook, ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#111111] text-[#FAF9F7] border-t border-[#262626]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              to="/"
              className="font-display text-2xl font-bold tracking-[0.28em] uppercase inline-block"
            >
              VYBORA
            </Link>
            <p className="text-sm text-[#B8B2A9] leading-relaxed max-w-xs">
              Wear Your Identity. Thoughtfully crafted contemporary apparel, footwear,
              and accessories shaped by quiet minimalism and enduring quality.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {[
                { Icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
                { Icon: Twitter, label: 'X / Twitter', href: 'https://x.com' },
                { Icon: Facebook, label: 'Facebook', href: 'https://facebook.com' },
              ].map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="w-9 h-9 border border-[#333333] flex items-center justify-center text-[#D9CFC1] hover:bg-[#FAF9F7] hover:text-[#111111] hover:border-[#FAF9F7] transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.18em] text-[#D9CFC1]">
              Shop
            </h4>
            <ul className="space-y-2.5 text-sm text-[#B8B2A9]">
              {[
                { label: 'Men', to: '/shop?category=Men' },
                { label: 'Women', to: '/shop?category=Women' },
                { label: 'Shoes', to: '/shop?category=Shoes' },
                { label: 'Accessories', to: '/shop?category=Accessories' },
                { label: 'New Arrivals', to: '/shop?newArrival=true' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="hover:text-[#FAF9F7] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.18em] text-[#D9CFC1]">
              Client Care
            </h4>
            <ul className="space-y-2.5 text-sm text-[#B8B2A9]">
              {[
                { label: 'My Profile', to: '/profile' },
                { label: 'Shopping Bag', to: '/cart' },
                { label: 'Saved Wishlist', to: '/wishlist' },
                { label: 'Sign In', to: '/login' },
                { label: 'Create Account', to: '/register' },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="hover:text-[#FAF9F7] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Studio Info */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.18em] text-[#D9CFC1]">
              Atelier & Support
            </h4>
            <div className="text-sm text-[#B8B2A9] space-y-2 leading-relaxed">
              <p>42 Indiranagar 100 Feet Rd, Bengaluru</p>
              <p>Mon – Sat, 10:00 AM – 7:00 PM IST</p>
              <a
                href="mailto:care@vybora.com"
                className="inline-flex items-center gap-1 text-[#FAF9F7] border-b border-[#FAF9F7]/40 hover:border-[#FAF9F7] pb-0.5 transition-colors pt-1"
              >
                care@vybora.com <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#262626] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E857A]">
          <p>© {new Date().getFullYear()} VYBORA. All rights reserved.</p>
          <p className="tracking-[0.08em]">
            Minimalist Fashion Platform · Built with React, Node.js &amp; MongoDB
          </p>
        </div>
      </div>
    </footer>
  );
}
