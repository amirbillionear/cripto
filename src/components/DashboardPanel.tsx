import { memo, useCallback, useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  HelpCircle,
  LayoutDashboard,
  Link2,
  LogOut,
  Search,
  Settings,
  SlidersHorizontal,
  Users,
  Wallet,
} from 'lucide-react';
import {
  MONTH_SNAPSHOTS,
  TAB_OVERRIDES,
  type SidebarTab,
} from '../data/zaplineData';
import { DashboardChart } from './DashboardChart';
import { ZaplineBoltLogo } from './ZaplineIcons';

const DASHBOARD_GLOW_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/e0e14572-12e1-4c08-b471-a21521844945.png';

interface DashboardPanelProps {
  isMobile: boolean;
  minHeightPx?: number;
  onUpgrade: () => void;
  onOpenHelp: () => void;
  onNotify: (msg: string) => void;
}

const PRIMARY_ITEMS: Array<{ label: SidebarTab; icon: typeof LayoutDashboard }> = [
  { label: 'داشبورد', icon: LayoutDashboard },
  { label: 'اسنایپ‌ها', icon: Crosshair },
];

const SECONDARY_ITEMS: Array<{ label: SidebarTab; icon: typeof Wallet }> = [
  { label: 'کیف‌پول‌ها', icon: Wallet },
  { label: 'دعوت دوستان', icon: Users },
  { label: 'تنظیمات', icon: Settings },
];

export const DashboardPanel = memo(function DashboardPanel({
  isMobile,
  minHeightPx,
  onUpgrade,
  onOpenHelp,
  onNotify,
}: DashboardPanelProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('داشبورد');
  const [monthIdx, setMonthIdx] = useState<number>(2); // دی ۱۴۰۲
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [glowImgFailed, setGlowImgFailed] = useState(false);
  const [disconnected, setDisconnected] = useState(false);

  const snapshot = MONTH_SNAPSHOTS[monthIdx];
  const tabMeta = TAB_OVERRIDES[activeTab];

  const handleCopyWallet = useCallback(() => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('0x3f4a8b12c7e01f2d9c7e').catch(() => {});
    }
    setCopiedAddr(true);
    onNotify('آدرس 0x3f4…9c7e کپی شد');
    window.setTimeout(() => setCopiedAddr(false), 1800);
  }, [onNotify]);

  const handleDisconnect = useCallback(() => {
    setDisconnected((prev) => {
      const next = !prev;
      onNotify(next ? 'اتصال پیش‌نمایش کیف‌پول متوقف شد' : 'پیش‌نمایش کیف‌پول دوباره متصل شد');
      return next;
    });
  }, [onNotify]);

  const { visiblePrimary, visibleSecondary } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return {
      visiblePrimary: PRIMARY_ITEMS.filter((i) => !q || i.label.toLowerCase().includes(q)),
      visibleSecondary: SECONDARY_ITEMS.filter((i) => !q || i.label.toLowerCase().includes(q)),
    };
  }, [searchQuery]);

  const glowStrip = (
    <>
      {!glowImgFailed && (
        <img
          src={DASHBOARD_GLOW_URL}
          alt=""
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          aria-hidden="true"
          onError={() => setGlowImgFailed(true)}
          className="pointer-events-none absolute -top-[104px] left-1/2 -translate-x-1/2 w-[108%] max-w-none h-[156px] object-cover mix-blend-screen opacity-90 select-none"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-1px] left-[6%] right-[6%] h-[2px] zapline-top-beam rounded-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-14px] left-[18%] right-[18%] h-[26px] blur-xl opacity-65"
        style={{
          background:
            'radial-gradient(ellipse at 50% 60%, rgba(160, 32, 255, 0.72) 0%, rgba(147, 18, 255, 0.18) 52%, transparent 80%)',
        }}
      />
    </>
  );

  // Mobile RTL stacked layout
  if (isMobile) {
    return (
      <section aria-label="پیش‌نمایش داشبورد زپلاین" className="relative w-full mt-8 anim-panel">
        <div className="relative mx-auto w-full rounded-t-[14px] zapline-dashboard-surface overflow-visible">
          {glowStrip}

          <div className="relative z-10 px-4 pt-4 pb-3 border-b border-white/8 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ZaplineBoltLogo className="w-5 h-5" glow />
              <span className="font-semibold text-[15px] text-[#f7f7f8]">زپلاین</span>
            </div>
            <button
              type="button"
              onClick={handleCopyWallet}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-[12px] text-[#f7f7f8] whitespace-nowrap shrink-0"
            >
              <span className="w-4 h-4 rounded-full bg-gradient-to-br from-[#a020ff] to-[#4c1d95] inline-block" />
              <span>{disconnected ? 'قطع‌شده' : 'امیر ت.'}</span>
              {!disconnected && (
                <span className="font-latin-mono text-[11px] text-[#d5cfe2]">0x3f4…9c7e</span>
              )}
              {copiedAddr && <Check className="w-3 h-3 text-[#45b558]" />}
            </button>
          </div>

          <div className="px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-white/6">
            {[...PRIMARY_ITEMS, ...SECONDARY_ITEMS].map(({ label, icon: Icon }) => {
              const active = activeTab === label;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setActiveTab(label)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#9312ff]/25 text-[#f7f7f8] border border-[#a020ff]/55'
                      : 'bg-white/[0.04] text-[#8b8988] border border-white/8'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleDisconnect}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 bg-white/[0.04] text-[#8b8988] border border-white/8"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{disconnected ? 'اتصال مجدد' : 'قطع اتصال'}</span>
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div className="grid grid-cols-1 gap-3">
              <div className="rounded-xl bg-white/[0.03] border border-white/8 p-3.5">
                <div className="text-[12px] text-[#8b8988]">{tabMeta.revenueLabel}</div>
                <div className="mt-1.5 flex items-baseline gap-2.5">
                  <span className="text-[26px] font-semibold text-[#f7f7f8] tabular-nums">
                    {snapshot.revenue}
                  </span>
                  <span
                    dir="ltr"
                    className={`text-[13px] font-medium tabular-nums ${
                      snapshot.revenuePositive ? 'text-[#45b558]' : 'text-[#f03b2a]'
                    }`}
                  >
                    {snapshot.revenueDelta}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.03] border border-white/8 p-3.5">
                <div className="text-[12px] text-[#8b8988]">{tabMeta.walletsLabel}</div>
                <div className="mt-1.5 flex items-baseline gap-2.5">
                  <span className="text-[26px] font-semibold text-[#f7f7f8] tabular-nums">
                    {snapshot.activeWallets}
                  </span>
                  <span
                    dir="ltr"
                    className={`text-[13px] font-medium tabular-nums ${
                      snapshot.walletsPositive ? 'text-[#45b558]' : 'text-[#f03b2a]'
                    }`}
                  >
                    {snapshot.walletsDelta}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white/[0.03] border border-white/8 p-3.5">
              <div className="text-[13px] font-medium text-[#f7f7f8] mb-2">
                {tabMeta.chartTitle}
              </div>
              <DashboardChart data={snapshot.chartData} scale={tabMeta.chartScale} compact />
            </div>

            <div className="rounded-xl bg-white/[0.03] border border-white/8 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[14px] font-medium text-[#f7f7f8]">
                  <Calendar className="w-3.5 h-3.5 text-[#b14cff]" />
                  <span>{snapshot.label}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="ماه قبل"
                    disabled={monthIdx === 0}
                    onClick={() => setMonthIdx((m) => Math.max(0, m - 1))}
                    className="p-1.5 rounded-md text-[#8b8988] hover:text-white disabled:opacity-30"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="ماه بعد"
                    disabled={monthIdx === MONTH_SNAPSHOTS.length - 1}
                    onClick={() =>
                      setMonthIdx((m) => Math.min(MONTH_SNAPSHOTS.length - 1, m + 1))
                    }
                    className="p-1.5 rounded-md text-[#8b8988] hover:text-white disabled:opacity-30"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="text-[11px] text-[#8b8988]">{snapshot.rangeLabel}</div>
              <div className="divide-y divide-white/6 text-[13px]">
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#8b8988]">مجموع اسنایپ‌ها</span>
                  <span className="tabular-nums text-[#f7f7f8] flex items-center gap-1.5">
                    <span>{snapshot.totalSnipes}</span>
                    <span dir="ltr" className="text-[#45b558] text-[12px]">
                      {snapshot.snipesDelta}
                    </span>
                  </span>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#8b8988]">میانگین سرعت اجرا</span>
                  <span className="tabular-nums text-[#f7f7f8]">{snapshot.avgExecution}</span>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <span className="text-[#8b8988]">نرخ موفقیت</span>
                  <span className="tabular-nums text-[#f7f7f8] flex items-center gap-1.5">
                    <span>{snapshot.winRate}</span>
                    <span dir="ltr" className="text-[#45b558] text-[12px]">
                      {snapshot.winRateDelta}
                    </span>
                  </span>
                </div>
                <div className="pt-2.5 flex items-center justify-between">
                  <span className="text-[#8b8988]">اپلیکیشن‌های متصل:</span>
                  <span className="text-[#d7d4dc]">نمودارها · ترمینال‌ها</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-[#9312ff]/22 via-[#170f28] to-[#0d0a16] border border-[#9312ff]/35 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[14px] font-semibold text-[#f7f7f8]">زپلاین پرو</div>
                <div className="text-[12px] text-[#9d98a8]">
                  رله‌های اولویت‌دار و اسنایپ گروهی
                </div>
              </div>
              <button
                type="button"
                onClick={onUpgrade}
                className="zapline-btn-violet px-4 py-2 rounded-full text-[12px] font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                ارتقا
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Desktop 1204px RTL design-stage dashboard
  return (
    <section aria-label="پیش‌نمایش داشبورد زپلاین" className="relative w-[1204px] anim-panel">
      <div
        className="relative w-full rounded-t-[14px] zapline-dashboard-surface flex"
        style={{ minHeight: `${Math.max(290, minHeightPx ?? 290)}px` }}
      >
        {glowStrip}

        {/* Sidebar (right side in RTL) */}
        <aside className="relative z-10 w-[228px] shrink-0 border-l border-white/[0.08] px-4 py-4 flex flex-col justify-between anim-dash-sidebar">
          <div>
            <div className="flex items-center justify-between px-1.5 mb-3.5">
              <div className="flex items-center gap-2">
                <ZaplineBoltLogo className="w-[19px] h-[19px]" />
                <span className="font-semibold text-[15px] text-[#f7f7f8]">زپلاین</span>
              </div>
              <button
                type="button"
                aria-label="تنظیمات"
                onClick={() => setActiveTab('تنظیمات')}
                className="p-1 rounded-md text-[#8b8988] hover:text-[#f7f7f8] hover:bg-white/[0.06] transition-colors cursor-pointer"
              >
                <Settings className="w-[15px] h-[15px]" />
              </button>
            </div>

            <div className="relative mb-3">
              <Search className="w-[13px] h-[13px] text-[#8b8988] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جست‌وجو"
                aria-label="جست‌وجو در بخش‌های داشبورد"
                className="w-full h-[30px] pr-8 pl-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[12px] text-[#f7f7f8] placeholder:text-[#8b8988] focus:outline-none focus:border-[#9312ff]/60 transition-colors"
              />
            </div>

            <nav className="space-y-0.5" aria-label="منوی اصلی داشبورد">
              {visiblePrimary.map(({ label, icon: Icon }) => {
                const active = activeTab === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setActiveTab(label)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-[7px] rounded-full text-[12.5px] font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-l from-[#9312ff]/32 to-[#7a1cf8]/18 text-[#f7f7f8] border border-[#a020ff]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                        : 'text-[#8b8988] border border-transparent hover:text-[#f7f7f8] hover:bg-white/[0.04]'
                    }`}
                  >
                    <Icon className={`w-[14px] h-[14px] ${active ? 'text-[#d4a6ff]' : ''}`} />
                    <span>{label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleDisconnect}
                className="w-full flex items-center gap-2.5 px-2.5 py-[7px] rounded-full text-[12.5px] font-medium text-[#8b8988] border border-transparent hover:text-[#f7f7f8] hover:bg-white/[0.04] transition-colors cursor-pointer"
              >
                <LogOut className="w-[14px] h-[14px]" />
                <span>{disconnected ? 'اتصال مجدد' : 'قطع اتصال'}</span>
              </button>
            </nav>

            <div className="my-2.5 border-t border-white/[0.07]" />

            <nav className="space-y-0.5" aria-label="منوی فرعی داشبورد">
              {visibleSecondary.map(({ label, icon: Icon }) => {
                const active = activeTab === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setActiveTab(label)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-[6px] rounded-full text-[12.5px] font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-l from-[#9312ff]/32 to-[#7a1cf8]/18 text-[#f7f7f8] border border-[#a020ff]/45'
                        : 'text-[#8b8988] border border-transparent hover:text-[#f7f7f8] hover:bg-white/[0.04]'
                    }`}
                  >
                    <Icon className={`w-[14px] h-[14px] ${active ? 'text-[#d4a6ff]' : ''}`} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-4 rounded-[12px] p-3 bg-gradient-to-br from-[#9312ff]/24 via-[#180f2a]/90 to-[#0e0a18]/95 border border-[#9312ff]/35">
            <div className="text-[12.5px] font-semibold text-[#f7f7f8]">زپلاین پرو</div>
            <div className="mt-0.5 text-[11px] leading-[1.4] text-[#9e97ab]">
              رله‌های اولویت‌دار و اجرای گروهی
            </div>
            <button
              type="button"
              onClick={onUpgrade}
              className="mt-2.5 w-full py-1.5 rounded-full zapline-btn-violet text-[11.5px] font-semibold text-white cursor-pointer"
            >
              ارتقا
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="relative z-10 flex-1 min-w-0 flex flex-col">
          <div className="h-[52px] px-5 border-b border-white/[0.07] flex items-center justify-between anim-dash-topbar">
            <div className="flex items-center gap-2 text-[12.5px] text-[#8b8988]">
              <span className="text-[#f7f7f8] font-medium">{activeTab}</span>
              <span aria-hidden="true">·</span>
              <span>{snapshot.label}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  aria-label="اعلان‌ها"
                  onClick={() => setShowAlerts((s) => !s)}
                  className="w-[30px] h-[30px] rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#9d98a8] hover:text-white hover:border-[#9312ff]/45 transition-colors cursor-pointer"
                >
                  <Bell className="w-[14px] h-[14px]" />
                </button>
                {showAlerts && (
                  <div className="absolute left-0 mt-2 w-[236px] rounded-xl bg-[#110d1b] border border-[#9312ff]/40 p-3 shadow-2xl z-30 text-[11.5px]">
                    <div className="font-semibold text-[#f7f7f8] mb-1.5">آخرین اجراها</div>
                    <div className="space-y-1.5 text-[#a49fb0]">
                      <div className="flex justify-between">
                        <span>اسنایپ تکمیل شد</span>
                        <span className="text-[#45b558] tabular-nums">۰٫۳۸ ثانیه</span>
                      </div>
                      <div className="flex justify-between">
                        <span>مسیر رله فعال</span>
                        <span className="text-[#c084fc]">خصوصی</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                aria-label="تغییر بازه ماهانه"
                onClick={() => setMonthIdx((m) => (m + 1) % MONTH_SNAPSHOTS.length)}
                className="w-[30px] h-[30px] rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#9d98a8] hover:text-white hover:border-[#9312ff]/45 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-[14px] h-[14px]" />
              </button>

              <button
                type="button"
                aria-label="راهنما"
                onClick={onOpenHelp}
                className="w-[30px] h-[30px] rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#9d98a8] hover:text-white hover:border-[#9312ff]/45 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-[14px] h-[14px]" />
              </button>

              <div className="h-4 w-px bg-white/10 mx-1" />

              <button
                type="button"
                onClick={handleCopyWallet}
                className="flex items-center gap-2 pr-1.5 pl-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.1] hover:border-[#9312ff]/55 transition-colors cursor-pointer"
              >
                <span className="w-[22px] h-[22px] rounded-full bg-gradient-to-br from-[#c084fc] via-[#9312ff] to-[#3b0764] flex items-center justify-center text-[10px] font-bold text-white">
                  ا
                </span>
                <span className="text-[12px] font-medium text-[#f7f7f8] whitespace-nowrap">
                  {disconnected ? 'متوقف' : 'امیر ت.'}
                </span>
                {!disconnected && (
                  <span className="font-latin-mono text-[11px] text-[#d5cfe2] whitespace-nowrap">
                    0x3f4…9c7e
                  </span>
                )}
                {copiedAddr && <Check className="w-3 h-3 text-[#45b558]" />}
              </button>
            </div>
          </div>

          <div className="flex-1 px-5 py-4 grid grid-cols-[1fr_292px] gap-4 items-stretch">
            <div className="flex flex-col gap-3.5 min-w-0">
              <div className="grid grid-cols-2 gap-3.5 anim-dash-stats">
                <div className="rounded-[12px] bg-white/[0.025] border border-white/[0.08] px-4 py-3">
                  <div className="text-[12px] text-[#8b8988] truncate">{tabMeta.revenueLabel}</div>
                  <div className="mt-1.5 flex items-baseline gap-2.5">
                    <span className="text-[28px] leading-none font-semibold text-[#f7f7f8] tabular-nums">
                      {snapshot.revenue}
                    </span>
                    <span
                      dir="ltr"
                      className={`text-[12.5px] font-medium tabular-nums ${
                        snapshot.revenuePositive ? 'text-[#45b558]' : 'text-[#f03b2a]'
                      }`}
                    >
                      {snapshot.revenueDelta}
                    </span>
                  </div>
                </div>

                <div className="rounded-[12px] bg-white/[0.025] border border-white/[0.08] px-4 py-3">
                  <div className="text-[12px] text-[#8b8988] truncate">{tabMeta.walletsLabel}</div>
                  <div className="mt-1.5 flex items-baseline gap-2.5">
                    <span className="text-[28px] leading-none font-semibold text-[#f7f7f8] tabular-nums">
                      {snapshot.activeWallets}
                    </span>
                    <span
                      dir="ltr"
                      className={`text-[12.5px] font-medium tabular-nums ${
                        snapshot.walletsPositive ? 'text-[#45b558]' : 'text-[#f03b2a]'
                      }`}
                    >
                      {snapshot.walletsDelta}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex-1 rounded-[12px] bg-white/[0.025] border border-white/[0.08] px-4 pt-3.5 pb-3 flex flex-col justify-between anim-dash-chart">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[13px] font-medium text-[#f7f7f8]">{tabMeta.chartTitle}</h3>
                  <span className="text-[11px] text-[#8b8988]">برای مشاهده جزئیات روی نمودار بروید</span>
                </div>
                <div className="my-auto">
                  <DashboardChart data={snapshot.chartData} scale={tabMeta.chartScale} />
                </div>
              </div>
            </div>

            <div className="rounded-[12px] bg-white/[0.025] border border-white/[0.08] p-4 flex flex-col justify-between anim-dash-calendar">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-[14px] h-[14px] text-[#b14cff]" />
                    <span className="text-[14px] font-semibold text-[#f7f7f8]">
                      {snapshot.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      aria-label="ماه قبل"
                      disabled={monthIdx === 0}
                      onClick={() => setMonthIdx((m) => Math.max(0, m - 1))}
                      className="p-1 rounded-md text-[#8b8988] hover:text-white hover:bg-white/[0.06] disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="ماه بعد"
                      disabled={monthIdx === MONTH_SNAPSHOTS.length - 1}
                      onClick={() =>
                        setMonthIdx((m) => Math.min(MONTH_SNAPSHOTS.length - 1, m + 1))
                      }
                      className="p-1 rounded-md text-[#8b8988] hover:text-white hover:bg-white/[0.06] disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-1.5 text-[11.5px] text-[#8b8988]">{snapshot.rangeLabel}</div>

                <div className="mt-3.5 divide-y divide-white/[0.07] text-[12.5px]">
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-[#8b8988]">مجموع اسنایپ‌ها</span>
                    <span className="tabular-nums font-medium text-[#f7f7f8] flex items-center gap-1.5">
                      <span>{snapshot.totalSnipes}</span>
                      <span dir="ltr" className="text-[#45b558] text-[11.5px]">
                        {snapshot.snipesDelta}
                      </span>
                    </span>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-[#8b8988]">میانگین سرعت اجرا</span>
                    <span className="tabular-nums font-medium text-[#f7f7f8]">
                      {snapshot.avgExecution}
                    </span>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-[#8b8988]">نرخ موفقیت</span>
                    <span className="tabular-nums font-medium text-[#f7f7f8] flex items-center gap-1.5">
                      <span>{snapshot.winRate}</span>
                      <span dir="ltr" className="text-[#45b558] text-[11.5px]">
                        {snapshot.winRateDelta}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2 text-[12px]">
                <span className="flex items-center gap-1.5 text-[#8b8988] whitespace-nowrap">
                  <Link2 className="w-3.5 h-3.5 text-[#a020ff]" />
                  اپلیکیشن‌های متصل:
                </span>
                <span className="text-[#e2dfea] whitespace-nowrap">نمودارها · ترمینال‌ها</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
