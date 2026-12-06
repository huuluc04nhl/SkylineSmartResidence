'use client';

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/lib/themeContext';
import { useLanguage } from '@/lib/languageContext';

interface ThemeToggleProps {
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Sharp 0px-radius Sun/Moon theme switch shared across Landing Header and Portal Topbar.
 */
export default function ThemeToggle({ size = 'md', className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === 'dark';

  const isSmall = size === 'sm';
  const label = isDark
    ? t('nav.theme_light', 'Bật Chế độ Sáng')
    : t('nav.theme_dark', 'Bật Chế độ Tối');

  return (
    <button
      onClick={toggleTheme}
      type="button"
      role="switch"
      aria-checked={!isDark}
      aria-label={label}
      title={label}
      className={`relative inline-flex items-center border cursor-pointer select-none transition-colors duration-200 rounded-none shrink-0 ${
        isSmall ? 'h-7 w-[52px]' : 'h-8 w-[62px]'
      } ${
        isDark
          ? 'bg-[#121820] border-[#C5A880]/60'
          : 'bg-slate-200 border-gray-400'
      } ${className}`}
    >
      <span className={`w-full flex items-center justify-between pointer-events-none ${isSmall ? 'px-1.5' : 'px-2'}`}>
        <Sun className={`${isSmall ? 'w-3 h-3' : 'w-3.5 h-3.5'} ${isDark ? 'text-gray-500' : 'text-amber-500'}`} />
        <Moon className={`${isSmall ? 'w-3 h-3' : 'w-3.5 h-3.5'} ${isDark ? 'text-[#C5A880]' : 'text-slate-400'}`} />
      </span>

      <span
        className={`absolute top-[2px] bottom-[2px] flex items-center justify-center transition-all duration-300 ease-in-out rounded-none shadow-sm ${
          isSmall ? 'w-[24px]' : 'w-[28px]'
        } ${
          isDark
            ? `${isSmall ? 'left-[26px]' : 'left-[32px]'} bg-[#C5A880] text-[#0D1117]`
            : 'left-[2px] bg-white text-amber-600 border border-gray-300'
        }`}
      >
        {isDark ? (
          <Moon className={`${isSmall ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'} fill-current`} />
        ) : (
          <Sun className={`${isSmall ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'} fill-amber-500 text-amber-500`} />
        )}
      </span>
    </button>
  );
}
