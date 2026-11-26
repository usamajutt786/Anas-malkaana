'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Compass,
  FilePlus2,
  FileText,
  FolderKanban,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  ScanLine,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { t } from '@/lib/i18n';
import { AppModule } from '@/lib/types';

interface NavItem {
  id: AppModule;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', labelKey: 'nav_dashboard', icon: LayoutDashboard },
  { id: 'cases', labelKey: 'nav_cases', icon: FolderKanban },
  { id: 'new-case', labelKey: 'nav_new_case', icon: FilePlus2 },
  { id: 'assistant', labelKey: 'nav_assistant', icon: MessageSquareHeart },
  { id: 'imaging', labelKey: 'nav_imaging', icon: ScanLine },
  { id: 'diagnostic', labelKey: 'nav_diagnostic', icon: Activity },
  { id: 'treatment', labelKey: 'nav_treatment', icon: ClipboardCheck },
  { id: 'knowledge', labelKey: 'nav_knowledge', icon: BookOpen },
  { id: 'reports', labelKey: 'nav_reports', icon: FileText },
  { id: 'analytics', labelKey: 'nav_analytics', icon: BarChart3 },
  { id: 'settings', labelKey: 'nav_settings', icon: Settings },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const {
    theme,
    toggleTheme,
    language,
    setLanguage,
    activeModule,
    setActiveModule,
    sidebarCollapsed,
    setSidebarCollapsed,
    cases,
    activeCase,
    openCaseWorkspace,
    knowledgeDocs,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    surgeonProfile,
    resetDemoData,
    logout,
    startGuidedTour,
    tour,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const q = searchQuery.trim().toLowerCase();
  const matchedCases = q
    ? cases
        .filter(
          (c) =>
            c.patientCode.toLowerCase().includes(q) ||
            c.suspectedCondition.toLowerCase().includes(q) ||
            c.suspectedConditionDe.toLowerCase().includes(q) ||
            c.aiSuggestedGarden.toLowerCase().includes(q)
        )
        .slice(0, 5)
    : [];
  const matchedDocs = q
    ? knowledgeDocs
        .filter(
          (d) =>
            d.title.toLowerCase().includes(q) ||
            d.category.toLowerCase().includes(q)
        )
        .slice(0, 3)
    : [];

  const activeNavDef = NAV_ITEMS.find((n) => n.id === activeModule) || NAV_ITEMS[0];

  const handleNavClick = (mod: AppModule) => {
    setActiveModule(mod);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FA] dark:bg-[#070F1C] text-[#172B4D] dark:text-slate-100">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`no-print hidden lg:flex flex-col shrink-0 bg-[#0B1728] text-slate-200 border-r border-slate-800/80 transition-all duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[256px]'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#0D9488] flex items-center justify-center shrink-0">
              <Stethoscope className="w-4 h-4 text-white" />
            </div>
            {!sidebarCollapsed && (
              <div className="truncate">
                <div className="text-sm font-bold text-white tracking-tight font-display">
                  {t(language, 'brandName')}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {language === 'en' ? 'Orthopedic Workstation' : 'Orthopädie-Workstation'}
                </div>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={sidebarCollapsed ? t(language, item.labelKey) : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0D9488] text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{t(language, item.labelKey)}</span>}
              </button>
            );
          })}
        </nav>

        {/* Active Patient Pill-Free Context Footer */}
        {!sidebarCollapsed && activeCase && (
          <div className="p-3.5 m-3 rounded-lg bg-white/5 border border-white/10 space-y-1.5">
            <div className="text-[11px] text-slate-400">
              {language === 'en' ? 'Active Patient Context' : 'Aktiver Patientenfall'}
            </div>
            <div className="flex items-center justify-between text-xs font-mono text-white">
              <span>{activeCase.patientCode}</span>
              <span className="text-teal-300 tabular-nums">{activeCase.completeness}%</span>
            </div>
            <div className="text-[11px] text-slate-300 truncate">
              {language === 'de' ? activeCase.suspectedConditionDe : activeCase.suspectedCondition}
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0B1728] text-slate-200 flex flex-col h-full z-10">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#0D9488] flex items-center justify-center">
                  <Stethoscope className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-bold text-white font-display">{t(language, 'brandName')}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-md text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                      active ? 'bg-[#0D9488] text-white' : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{t(language, item.labelKey)}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Persistent Discreet Prototype Notice */}
        <div className="no-print bg-amber-50/90 dark:bg-amber-950/40 border-b border-amber-200/70 dark:border-amber-900/50 px-4 py-1.5 flex items-center justify-between gap-4 text-[11.5px] text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="font-medium truncate">{t(language, 'researchNotice')}</span>
            <span className="hidden md:inline text-amber-700/80 dark:text-amber-300/80">
              · {language === 'en' ? 'Synthetic demonstration cases & simulated AI outputs only' : 'Nur synthetische Demofälle & simulierte KI-Ausgaben'}
            </span>
          </div>
          <span className="hidden sm:inline font-mono text-[11px] text-amber-800/80 dark:text-amber-300/80 whitespace-nowrap shrink-0">
            {activeCase.patientCode} · {activeCase.aiSuggestedGarden}
          </span>
        </div>

        {/* Top Workstation Bar */}
        <header className="no-print h-14 px-4 lg:px-6 bg-white dark:bg-[#0B1728] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-30">
          {/* Left: Mobile menu + Module Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500">OrthoIntel</span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">/</span>
              <h1 className="font-semibold text-[#0B1728] dark:text-white truncate">
                {t(language, activeNavDef.labelKey)}
              </h1>
            </div>
          </div>

          {/* Center: Global Search */}
          <div ref={searchRef} className="relative hidden md:block flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder={t(language, 'searchPlaceholder')}
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {searchOpen && q.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg overflow-hidden z-50">
                {matchedCases.length === 0 && matchedDocs.length === 0 ? (
                  <div className="p-3 text-xs text-slate-500">
                    {language === 'en' ? 'No matching patient cases or guidelines.' : 'Keine passenden Fälle oder Leitlinien.'}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {matchedCases.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          openCaseWorkspace(c.id, 'assistant');
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white font-mono">
                            {c.patientCode} · {c.age}y {c.sex[0]}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {language === 'de' ? c.suspectedConditionDe : c.suspectedCondition}
                          </div>
                        </div>
                        <span className="text-[11px] text-[#0D9488] font-medium whitespace-nowrap">
                          {t(language, 'openWorkspace')}
                        </span>
                      </button>
                    ))}
                    {matchedDocs.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setActiveModule('knowledge');
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="w-full px-3.5 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-slate-900 dark:text-white truncate">
                            {language === 'de' ? d.titleDe : d.title}
                          </div>
                          <div className="text-[11px] text-slate-500">{d.category}</div>
                        </div>
                        <span className="text-[11px] text-[#2563EB] whitespace-nowrap">Guideline</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Guided Demo CTA */}
            <button
              type="button"
              onClick={startGuidedTour}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                tour.active
                  ? 'bg-teal-700 text-white'
                  : 'bg-[#0D9488] hover:bg-teal-700 text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t(language, 'startGuidedDemo')}</span>
              <span className="sm:hidden">Demo</span>
            </button>

            {/* Language Switcher */}
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'de' : 'en')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Switch language (EN / DE)"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span>{language.toUpperCase()}</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              aria-label="Toggle Light/Dark Mode"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Notification Center */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                aria-label={t(language, 'notifications')}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-mono flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {t(language, 'notifications')}
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] text-[#2563EB] hover:underline cursor-pointer"
                    >
                      {t(language, 'markAllRead')}
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-xs text-slate-500">{t(language, 'noNotifications')}</div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.caseId) openCaseWorkspace(n.caseId, n.module || 'assistant');
                            setNotifOpen(false);
                          }}
                          className={`w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                            !n.read ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-0.5">
                            <span
                              className={`font-medium ${
                                n.severity === 'critical'
                                  ? 'text-red-600 dark:text-red-400'
                                  : n.severity === 'warning'
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-blue-600 dark:text-blue-400'
                              }`}
                            >
                              {n.severity.toUpperCase()}
                            </span>
                            <span className="font-mono">{n.timestamp}</span>
                          </div>
                          <div className="text-xs font-semibold text-slate-900 dark:text-white">
                            {language === 'de' ? n.titleDe : n.title}
                          </div>
                          <div className="text-[11.5px] text-slate-600 dark:text-slate-400 mt-0.5">
                            {n.detail}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Surgeon Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <div className="relative w-7 h-7 rounded-full overflow-hidden bg-[#0B1728] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                  {!avatarError ? (
                    <Image
                      src="/images/surgeon_avatar.jpg"
                      alt={surgeonProfile.name}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover"
                      onError={() => setAvatarError(true)}
                    />
                  ) : (
                    <span>LM</span>
                  )}
                </div>
                <span className="hidden xl:inline text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  {surgeonProfile.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">{surgeonProfile.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{surgeonProfile.title}</div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">{surgeonProfile.hospital}</div>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModule('settings');
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t(language, 'profile_settings')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModule('settings');
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                      <span>{t(language, 'profile_privacy')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoData();
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t(language, 'profile_reset')}</span>
                    </button>
                    <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t(language, 'profile_signout')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
