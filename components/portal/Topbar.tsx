'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  Bell, 
  Shield, 
  User, 
  Sparkles, 
  ChevronDown, 
  Check, 
  Home, 
  Menu, 
  X,
  LogOut,
  Clock,
  PhoneCall,
  Flame,
  Radio,
  SlidersHorizontal,
  ArrowRight,
  KeyRound
} from 'lucide-react';
import { UserRole, User as UserType } from '@/lib/dataStore';
import SkylineLogo from '@/components/shared/SkylineLogo';
import ThemeToggle from '@/components/shared/ThemeToggle';
import { useAuth } from '@/lib/authContext';
import { useLanguage } from '@/lib/languageContext';
import { useTheme } from '@/lib/themeContext';
import { getUserApiAvatar, formatApiAvatarUrl } from '@/lib/avatarHelper';
import { nksGetUserInfo } from '@/lib/nksApiClient';
import AccountPasswordModal from './shared/AccountPasswordModal';
import LanguageSwitcher from '@/components/shared/LanguageSwitcher';

interface TopbarProps {
  currentUser: UserType;
  onSemanticSearchSelect?: (action: string) => void;
  onToggleMobileSidebar?: () => void;
}

export default function Topbar({ 
  currentUser, 
  onSemanticSearchSelect,
  onToggleMobileSidebar
}: TopbarProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const { t, language, isEn } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [liveAvatar, setLiveAvatar] = useState<string>(() => getUserApiAvatar(currentUser));
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  // Dynamic live clock running every second
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const locale = language === 'en' ? 'en-US' : 'vi-VN';
      const timeStr = now.toLocaleTimeString(locale, { hour12: false });
      const day = String(now.getDate()).padStart(2, '0');
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const year = now.getFullYear();
      setCurrentTime(`${timeStr} • ${day}/${month}/${year}`);
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, [language]);

  useEffect(() => {
    // 1. Initial sync from currentUser
    setLiveAvatar(getUserApiAvatar(currentUser));

    // 2. Fetch live data from NKS API endpoint
    nksGetUserInfo().then((apiUser) => {
      if (apiUser?.avatar_url || apiUser?.avatar) {
        setLiveAvatar(formatApiAvatarUrl(apiUser.avatar_url || apiUser.avatar));
      }
    }).catch(() => {});

    // 3. Listen to live avatar update events across tabs / modals
    const handleAvatarUpdate = (e: any) => {
      if (e?.detail?.avatar) {
        setLiveAvatar(formatApiAvatarUrl(e.detail.avatar));
      } else {
        setLiveAvatar(getUserApiAvatar(currentUser));
      }
    };

    window.addEventListener('skyline_avatar_updated', handleAvatarUpdate);
    window.addEventListener('skyline_user_updated', handleAvatarUpdate);

    return () => {
      window.removeEventListener('skyline_avatar_updated', handleAvatarUpdate);
      window.removeEventListener('skyline_user_updated', handleAvatarUpdate);
    };
  }, [currentUser]);

  // Semantic search suggestions
  const semanticSuggestions = [
    { query: t('nhà bị rò rỉ nước'), action: 'resident-tickets', label: t('Báo sửa chữa đường ống nước') },
    { query: t('hóa đơn tháng 8'), action: 'resident-finance', label: t('Hóa đơn điện nước tháng này') },
    { query: t('quẹt thẻ hồ bơi'), action: 'resident-facilities', label: t('Thẻ cư dân & tiện ích') },
    { query: t('điều khiển smart home'), action: 'resident-smarthome', label: t('Thiết bị nhà thông minh') },
    { query: t('cảnh báo camera khói lửa'), action: 'admin-dashboard', label: t('Bản đồ an ninh & cảnh báo') },
    { query: t('báo cáo bất thường điện nước'), action: 'admin-billing', label: t('Kiểm tra bất thường điện nước') },
  ];

  const filteredSuggestions = searchQuery.trim() === ''
    ? semanticSuggestions
    : semanticSuggestions.filter(s => s.query.toLowerCase().includes(searchQuery.toLowerCase()) || s.label.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleSelectSuggestion = (action: string) => {
    if (onSemanticSearchSelect) {
      onSemanticSearchSelect(action);
    }
    setShowSearchSuggestions(false);
    setSearchQuery('');
  };

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const isOwner = currentUser.role === 'OWNER';
  const isAdmin = currentUser.role === 'ADMIN';
  const userName = currentUser.full_name || (currentUser as any)?.fullname || 'Cư Dân';

  return (
    <header className={`h-16 border-b px-3 sm:px-6 flex items-center justify-between fixed top-0 left-0 right-0 z-40 select-none shadow-md transition-colors duration-300 ${
      isDark
        ? 'bg-[#0D1117] border-[#222B35] text-white'
        : 'bg-white/95 backdrop-blur-md border-gray-200 text-gray-900'
    }`}>
      {/* Left: Mobile Menu Trigger + Brand / Home Link */}
      <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
        {onToggleMobileSidebar && (currentUser.role === 'ADMIN' || currentUser.role === 'TECHNICIAN') && (
          <button
            onClick={onToggleMobileSidebar}
            className={`md:hidden p-2 -ml-1 focus:outline-none flex items-center justify-center active:scale-95 ${
              isDark ? 'text-gray-300 hover:text-[#C5A880]' : 'text-gray-700 hover:text-[#9E8057]'
            }`}
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <Link href="/" className="group flex-shrink-0 flex items-center gap-2">
          <SkylineLogo variant="full" size="sm" theme={isDark ? 'dark' : 'light'} className="hidden sm:inline-flex" />
          <SkylineLogo variant="icon-only" size="sm" theme={isDark ? 'dark' : 'light'} className="sm:hidden" />
          {currentUser?.apartment_code && (
            <span className={`sm:hidden text-[10px] font-mono px-1.5 py-0.5 border font-bold tracking-wider ${
              isDark
                ? 'bg-[#C5A880]/15 text-[#C5A880] border-[#C5A880]/40'
                : 'bg-[#FBF8F3] text-[#8E6D3F] border-[#C5A880]/60'
            }`}>
              {currentUser.apartment_code}
            </span>
          )}
        </Link>

        {/* Live System Time */}
        <div className={`hidden xl:flex items-center gap-2 text-[11px] font-mono pl-4 border-l ${
          isDark ? 'text-gray-400 border-[#222B35]' : 'text-gray-600 border-gray-200'
        }`}>
          <Clock className="w-3.5 h-3.5 text-[#C5A880]" />
          <span>{currentTime || '--:--:-- • --/--/----'}</span>
        </div>
      </div>

      {/* Center: Module Smart Search */}
      <div className="relative flex-1 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg hidden sm:block mx-2 sm:mx-6">
        <div className="relative">
          <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
          <input
            type="text"
            placeholder={isEn ? "Quick search services (e.g. 'water repair', 'billing', 'pool')..." : "Tìm nhanh dịch vụ (VD: 'sửa nước', 'hóa đơn', 'hồ bơi')..."}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchSuggestions(true);
            }}
            onFocus={() => setShowSearchSuggestions(true)}
            className={`w-full border text-xs pl-10 pr-16 py-2 focus:outline-none focus:border-[#C5A880] transition-colors ${
              isDark
                ? 'bg-[#161B22] border-[#2D3748] text-white placeholder-gray-500'
                : 'bg-slate-50 border-gray-300 text-gray-900 placeholder-gray-400'
            }`}
          />
          <span className={`absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] font-mono px-1.5 py-0.5 border ${
            isDark
              ? 'text-gray-400 bg-[#222B35] border-gray-600'
              : 'text-gray-600 bg-gray-200 border-gray-300'
          }`}>
            {isEn ? 'SEARCH' : 'TÌM NHANH'}
          </span>
        </div>

        {/* Semantic Suggestions Dropdown */}
        {showSearchSuggestions && (
          <div className={`absolute top-full left-0 right-0 mt-1 border border-[#C5A880]/60 p-2 shadow-2xl z-50 ${
            isDark ? 'bg-[#121820]' : 'bg-white'
          }`}>
            <div className={`flex items-center justify-between px-2 py-1 text-[10px] uppercase tracking-wider font-semibold border-b ${
              isDark ? 'text-[#C5A880] border-[#222B35]' : 'text-[#8E6D3F] border-gray-200'
            }`}>
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {isEn ? 'Search Suggestions' : 'Gợi ý tìm kiếm'}
              </span>
              <button
                onClick={() => setShowSearchSuggestions(false)}
                className={`text-xs ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}
              >
                ✕
              </button>
            </div>
            <div className="space-y-1 mt-1 max-h-56 overflow-y-auto">
              {filteredSuggestions.map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelectSuggestion(item.action)}
                  className={`p-2 cursor-pointer text-xs flex items-center justify-between transition-colors ${
                    isDark
                      ? 'hover:bg-[#1E2631] text-gray-200 hover:text-[#C5A880]'
                      : 'hover:bg-slate-100 text-gray-800 hover:text-[#8E6D3F]'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  <span className="text-[10px] text-gray-500 font-mono ml-2 flex-shrink-0">{t('→ Mở')}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right: Hotline Alert, Theme Toggle, Language Switcher, Notifications & User Badge */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        {/* Emergency Hotline Button */}
        <a
          href="tel:19008899"
          className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 border text-[11px] font-mono transition-colors rounded-none flex-shrink-0 ${
            isDark
              ? 'bg-red-950/60 border-red-500/80 text-red-300 hover:bg-red-900'
              : 'bg-red-50 border-red-300 text-red-700 hover:bg-red-100'
          }`}
          title={t('Hotline An Ninh & Khẩn Cấp 24/7')}
        >
          <span className="w-1.5 h-1.5 rounded-none bg-red-500 animate-ping"></span>
          <PhoneCall className={`w-3 h-3 ${isDark ? 'text-red-400' : 'text-red-600'}`} />
          <span>1900 8899</span>
        </a>

        {/* Unified Light / Dark Mode Switch */}
        <ThemeToggle size="sm" />

        {/* Inline Language Switcher inside Topbar */}
        <LanguageSwitcher variant="inline" className="inline-flex" />

        {/* Notification Icon */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 relative transition-colors ${
              isDark ? 'text-gray-400 hover:text-[#C5A880]' : 'text-gray-600 hover:text-[#8E6D3F]'
            }`}
            aria-label={t('Thông báo')}
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {showNotifications && (
            <div className={`absolute right-0 top-full mt-2 w-72 sm:w-80 max-w-[calc(100vw-24px)] border p-4 shadow-2xl z-50 text-xs space-y-3 ${
              isDark ? 'bg-[#121820] border-[#2D3748]' : 'bg-white border-gray-200'
            }`}>
              <div className={`flex items-center justify-between border-b pb-2 ${isDark ? 'border-[#222B35]' : 'border-gray-200'}`}>
                <span className={`font-semibold uppercase tracking-wider text-[11px] ${isDark ? 'text-white' : 'text-gray-900'}`}>{t('Thông Báo Thời Gian Thực')}</span>
                <span className={`text-[10px] font-mono ${isDark ? 'text-[#C5A880]' : 'text-[#8E6D3F]'}`}>{t('2 Mới')}</span>
              </div>
              <div className="space-y-2">
                <div className={`p-2 border-l-2 border-red-500 space-y-0.5 ${isDark ? 'bg-[#1C2533]' : 'bg-rose-50'}`}>
                  <div className={`font-semibold text-[11px] flex items-center gap-1 ${isDark ? 'text-red-400' : 'text-red-700'}`}>
                    <Flame className="w-3 h-3" /> {t('[Camera AI] Khói mỏng Hầm B1')}
                  </div>
                  <div className={`text-[10px] ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{t('Độ tin cậy: 96% • Vừa ghi nhận')}</div>
                </div>
                <div className={`p-2 border-l-2 border-[#C5A880] space-y-0.5 ${isDark ? 'bg-[#1C2533]' : 'bg-[#FBF8F3]'}`}>
                  <div className={`font-semibold text-[11px] ${isDark ? 'text-[#C5A880]' : 'text-[#8E6D3F]'}`}>{t('Hóa đơn T08 đã phát hành')}</div>
                  <div className={`text-[10px] ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{t('Căn CH-06: 2.505.000 đ • Hạn: 30/08')}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Authentic User Profile Menu (No Fake Role Switcher) */}
        <div className="relative">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className={`px-2.5 sm:px-3 py-1.5 border hover:border-[#C5A880] text-xs flex items-center gap-2 transition-colors shadow rounded-none active:scale-95 ${
              isDark
                ? 'bg-[#161B22] border-[#2D3748] text-gray-200'
                : 'bg-slate-50 border-gray-300 text-gray-800'
            }`}
          >
            <div className={`w-6 h-6 rounded-none overflow-hidden border border-[#C5A880]/60 flex-shrink-0 ${
              isDark ? 'bg-[#0E131A]' : 'bg-gray-200'
            }`}>
              <img
                src={liveAvatar || getUserApiAvatar(currentUser)}
                alt={userName}
                onError={(e) => {
                  e.currentTarget.src = 'https://data.nks.vn/storage/users/default.png';
                }}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-left hidden sm:block">
              <div className={`text-[11px] font-bold truncate max-w-[120px] leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {userName}
              </div>
              <div className={`text-[9px] font-mono uppercase font-bold tracking-wider ${isDark ? 'text-[#C5A880]' : 'text-[#8E6D3F]'}`}>
                {isAdmin ? t('role.admin', 'Ban Quản Lý') : `${t('Căn')} ${currentUser.apartment_code || 'CH-06'} (${t(currentUser.role)})`}
              </div>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 ml-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
          </button>

          {showRoleDropdown && (
            <div className={`absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-24px)] border border-[#C5A880] p-3 shadow-2xl z-50 space-y-3 rounded-none animate-fadeIn ${
              isDark ? 'bg-[#121820]' : 'bg-white'
            }`}>
              {/* Profile Summary Header */}
              <div className={`flex items-center gap-3 pb-3 border-b ${isDark ? 'border-[#222B35]' : 'border-gray-200'}`}>
                <div className={`w-10 h-10 rounded-none overflow-hidden border border-[#C5A880] flex-shrink-0 ${
                  isDark ? 'bg-[#0E131A]' : 'bg-gray-100'
                }`}>
                  <img
                    src={liveAvatar || getUserApiAvatar(currentUser)}
                    alt={userName}
                    onError={(e) => {
                      e.currentTarget.src = 'https://data.nks.vn/storage/users/default.png';
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-bold text-xs truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>{userName}</div>
                  <div className={`text-[10px] truncate ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{currentUser.email || currentUser.username}</div>
                  <div className="mt-1">
                    <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-none border ${
                      isAdmin 
                        ? isDark ? 'bg-purple-950 text-purple-300 border-purple-600' : 'bg-purple-50 text-purple-700 border-purple-300'
                        : isOwner 
                        ? isDark ? 'bg-amber-950 text-amber-300 border-amber-600' : 'bg-amber-50 text-amber-800 border-amber-300'
                        : isDark ? 'bg-blue-950 text-blue-300 border-blue-600' : 'bg-blue-50 text-blue-700 border-blue-300'
                    }`}>
                      {isAdmin ? `🛡️ ${t('role.admin', 'Ban Quản Lý')}` : isOwner ? `👑 ${t('role.owner', 'Chủ Hộ Căn Hộ')}` : `👤 ${t('role.family', 'Người Nhà Căn Hộ')}`}
                    </span>
                  </div>
                </div>
              </div>

              {/* Account Quick Details */}
              <div className={`space-y-1.5 text-[11px] p-2.5 rounded-none border ${
                isDark
                  ? 'text-gray-300 bg-[#161D26] border-[#222B35]'
                  : 'text-gray-700 bg-slate-50 border-gray-200'
              }`}>
                <div className="flex justify-between">
                  <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>{t('Vị trí:')}</span>
                  <span className={`font-mono font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{currentUser.apartment_code || (isAdmin ? 'BQL_OFFICE' : 'CH-06')}</span>
                </div>
                {currentUser.phone && (
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>{t('Số điện thoại:')}</span>
                    <span className={`font-mono ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{currentUser.phone}</span>
                  </div>
                )}
                {currentUser.id_card_no && (
                  <div className="flex justify-between">
                    <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>{t('Số CCCD:')}</span>
                    <span className={`font-mono ${isDark ? 'text-[#C5A880]' : 'text-[#8E6D3F]'}`}>{currentUser.id_card_no}</span>
                  </div>
                )}
              </div>

              {/* Quick Navigation to Profile & Password Change */}
              <div className="space-y-1.5">
                {!isAdmin && onSemanticSearchSelect && (
                  <button
                    type="button"
                    onClick={() => {
                      onSemanticSearchSelect('resident-profile');
                      setShowRoleDropdown(false);
                    }}
                    className={`w-full py-2 px-2.5 text-xs font-semibold rounded-none flex items-center justify-between border transition-colors ${
                      isDark
                        ? 'bg-[#1C2533] hover:bg-[#253245] text-white border-[#2D3748]'
                        : 'bg-slate-50 hover:bg-slate-100 text-gray-900 border-gray-200'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#C5A880]" /> {t('Hồ Sơ Cư Dân', 'Hồ Sơ Cá Nhân & e-KYC')}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                )}

                {/* Self-service Password Change for ANY account */}
                <button
                  type="button"
                  onClick={() => {
                    setIsPasswordModalOpen(true);
                    setShowRoleDropdown(false);
                  }}
                  className={`w-full py-2 px-2.5 text-xs font-semibold rounded-none flex items-center justify-between border hover:border-[#C5A880] transition-colors ${
                    isDark
                      ? 'bg-[#1C2533] hover:bg-[#253245] text-white border-[#2D3748]'
                      : 'bg-slate-50 hover:bg-slate-100 text-gray-900 border-gray-200'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#C5A880]" /> {t('Đổi Mật Khẩu', 'Đổi Mật Khẩu Cá Nhân')}
                  </span>
                  <span className={`text-[10px] font-mono ${isDark ? 'text-[#C5A880]' : 'text-[#8E6D3F]'}`}>24/7</span>
                </button>
              </div>

              {/* Logout Button */}
              <div className={`pt-2 border-t ${isDark ? 'border-[#222B35]' : 'border-gray-200'}`}>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`w-full p-2 text-left text-xs flex items-center gap-2 transition-colors font-semibold rounded-none ${
                    isDark
                      ? 'text-rose-400 hover:bg-rose-950/50'
                      : 'text-rose-600 hover:bg-rose-50'
                  }`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {t('nav.logout', 'Đăng Xuất Tài Khoản')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Universal Password Change Modal for Any Account */}
      <AccountPasswordModal
        currentUser={currentUser}
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </header>
  );
}
