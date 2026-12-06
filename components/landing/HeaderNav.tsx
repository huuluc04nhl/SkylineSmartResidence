'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { KeyRound, X, LogOut, LayoutDashboard, UserCheck } from 'lucide-react';
import SkylineLogo from '@/components/shared/SkylineLogo';
import ThemeToggle from '@/components/shared/ThemeToggle';
import { useAuth } from '@/lib/authContext';
import { useTheme } from '@/lib/themeContext';
import { useLanguage } from '@/lib/languageContext';

interface HeaderNavProps {
  onOpenLogin: () => void;
}

export default function HeaderNav({ onOpenLogin }: HeaderNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { theme } = useTheme();
  const { t } = useLanguage();

  const isDark = theme === 'dark';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b transition-colors duration-300 ${
      isDark 
        ? 'bg-[#0D1117]/95 border-[#222B35] text-white' 
        : 'bg-white/95 border-gray-200 text-gray-800 shadow-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="group flex-shrink-0">
          <SkylineLogo variant="full" size="md" theme={isDark ? 'dark' : 'light'} />
        </Link>

        {/* Desktop Menu */}
        <nav className={`hidden lg:flex items-center gap-5 xl:gap-8 text-[11px] xl:text-[12px] uppercase tracking-[0.14em] xl:tracking-[0.18em] font-medium transition-colors whitespace-nowrap ${
          isDark ? 'text-gray-300' : 'text-gray-700'
        }`}>
          <a href="#concept" className={`whitespace-nowrap transition-colors ${isDark ? 'hover:text-[#C5A880]' : 'hover:text-[#9E8057]'}`}>{t('nav.about', 'Tổng Quan')}</a>
          <a href="#floorplans" className={`whitespace-nowrap transition-colors ${isDark ? 'hover:text-[#C5A880]' : 'hover:text-[#9E8057]'}`}>{t('nav.apartments', 'Mặt Bằng Căn Hộ')}</a>
          <a href="#amenities" className={`whitespace-nowrap transition-colors ${isDark ? 'hover:text-[#C5A880]' : 'hover:text-[#9E8057]'}`}>{t('nav.amenities', 'Tiện Ích 5 Sao')}</a>
          <a href="#smart-tech" className={`whitespace-nowrap transition-colors ${isDark ? 'hover:text-[#C5A880]' : 'hover:text-[#9E8057]'}`}>{t('nav.services', 'Lõi Công Nghệ AI')}</a>
        </nav>

        {/* Action Controls & Authentication */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <ThemeToggle size="md" />

          {isAuthenticated && currentUser ? (
            <div className={`flex items-center gap-3 p-1.5 pl-3 border rounded-none shrink-0 whitespace-nowrap ${
              isDark ? 'bg-[#121820] border-[#C5A880]/60' : 'bg-slate-50 border-gray-300'
            }`}>
              <div className="text-left shrink-0">
                <div className={`text-xs font-semibold truncate max-w-[130px] ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {currentUser.full_name}
                </div>
                <div className="text-[10px] text-[#C5A880] font-mono uppercase font-bold whitespace-nowrap">
                  {currentUser.role === 'ADMIN' ? t('role.admin', 'Ban Quản Lý') : `${t('Căn')} ${currentUser.apartment_code || 'CH-06'} (${t(currentUser.role)})`}
                </div>
              </div>

              <Link
                href={currentUser.role === 'ADMIN' ? '/portal?tab=admin-dashboard' : currentUser.role === 'TECHNICIAN' ? '/portal?tab=admin-kanban' : '/portal?tab=resident-home'}
                className="px-3 py-1.5 bg-[#C5A880] hover:bg-white text-[#0D1117] text-[11px] uppercase tracking-wider font-bold transition-colors flex items-center gap-1.5 rounded-none whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                {t('nav.dashboard', 'Vào Bảng Điều Khiển')}
              </Link>

              <button
                onClick={logout}
                className="p-1.5 text-gray-400 hover:text-red-400 transition-colors rounded-none shrink-0"
                title={t('nav.logout', 'Đăng xuất')}
              >
                <LogOut className="w-4 h-4 shrink-0" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="px-5 py-2 bg-[#C5A880] hover:bg-[#D4AF37] text-[#0D1117] text-[11px] uppercase tracking-[0.18em] transition-all flex items-center gap-2 font-bold shadow-md rounded-none cursor-pointer whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              {t('nav.login', 'Đăng Nhập')}
            </button>
          )}
        </div>

        {/* Mobile controls: Theme toggle switch + menu trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle size="sm" />

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 transition-colors rounded-none ${isDark ? 'text-gray-300 hover:text-[#C5A880]' : 'text-gray-700 hover:text-[#9E8057]'}`}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : (
              <div className="space-y-1.5 w-6">
                <div className="w-6 h-0.5 bg-[#C5A880]"></div>
                <div className={`w-4 h-0.5 ${isDark ? 'bg-gray-300' : 'bg-gray-600'}`}></div>
                <div className={`w-6 h-0.5 ${isDark ? 'bg-gray-300' : 'bg-gray-600'}`}></div>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className={`lg:hidden border-b px-6 py-6 space-y-4 transition-colors ${
          isDark ? 'bg-[#0D1117] border-[#222B35]' : 'bg-white border-gray-200 shadow-xl'
        }`}>
          <nav className={`flex flex-col space-y-3 text-[13px] uppercase tracking-[0.15em] font-medium ${
            isDark ? 'text-gray-300' : 'text-gray-700'
          }`}>
            <a href="#concept" onClick={() => setMobileMenuOpen(false)} className="py-1">{t('Tổng Quan')}</a>
            <a href="#floorplans" onClick={() => setMobileMenuOpen(false)} className="py-1">{t('Mặt Bằng Căn Hộ')}</a>
            <a href="#amenities" onClick={() => setMobileMenuOpen(false)} className="py-1">{t('Tiện Ích 5 Sao')}</a>
            <a href="#smart-tech" onClick={() => setMobileMenuOpen(false)} className="py-1">{t('Lõi Công Nghệ AI')}</a>
          </nav>

          <div className={`pt-4 border-t ${isDark ? 'border-[#222B35]' : 'border-gray-200'}`}>
            {isAuthenticated && currentUser ? (
              <Link
                href={currentUser.role === 'ADMIN' ? '/portal?tab=admin-dashboard' : currentUser.role === 'TECHNICIAN' ? '/portal?tab=admin-kanban' : '/portal?tab=resident-home'}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 bg-[#C5A880] text-[#0D1117] text-xs uppercase tracking-wider font-bold text-center block rounded-none"
              >
                {t('nav.dashboard', 'Vào Bảng Điều Khiển')} ({currentUser.role === 'ADMIN' ? t('role.admin', 'Ban Quản Lý') : currentUser.role === 'TECHNICIAN' ? t('role.technician', 'Kỹ Thuật') : t('role.resident', 'Cư Dân')})
              </Link>
            ) : (
              <button
                onClick={() => { setMobileMenuOpen(false); onOpenLogin(); }}
                className="w-full py-2.5 bg-[#C5A880] text-[#0D1117] text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 rounded-none shadow-md"
              >
                <KeyRound className="w-4 h-4" />
                {t('nav.login', 'Đăng Nhập Hệ Thống')}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
