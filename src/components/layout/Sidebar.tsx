import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Building2,
  Tag,
  ShoppingCart,
  Handshake,
  Search,
  Calendar,
  Home,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Главная' },
  { to: '/clients', icon: Users, label: 'Клиенты' },
  { to: '/realtors', icon: UserCheck, label: 'Риэлторы' },
  { to: '/properties', icon: Building2, label: 'Объекты' },
  { to: '/offers', icon: Tag, label: 'Предложения' },
  { to: '/demands', icon: ShoppingCart, label: 'Потребности' },
  { to: '/deals', icon: Handshake, label: 'Сделки' },
  { to: '/search', icon: Search, label: 'Поиск' },
  { to: '/events', icon: Calendar, label: 'События' },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Home className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900">CRM Недвижимость</h1>
            <p className="text-xs text-gray-500">Esoft Agency</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">
          CRM v1.0.0
        </p>
      </div>
    </aside>
  );
};
