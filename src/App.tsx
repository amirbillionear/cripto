/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SkyBackdrop } from './components/SkyBackdrop';
import { DashboardPanel } from './components/DashboardPanel';
import { ZaplineBoltLogo } from './components/ZaplineIcons';
import { InfoModal, type ModalKey } from './components/InfoModal';
import { NAV_ITEMS, type NavKey, type MODAL_COPY } from './data/zaplineData';

const STAGE_W = 1672;
const STAGE_H = 941;
const DASH_Y = 651;

function computeStage() {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 960;
  const isMobile = vw < 900 || vh > vw;
  const scale = Math.min(vw / STAGE_W, vh / STAGE_H);
  const stageLeft = (vw - STAGE_W * scale) / 2;
  const stageTop = 0;
  const dashMinHeightPx = vh / Math.max(0.1, scale) - DASH_Y;
  return { vw, vh, isMobile, scale, stageLeft, stageTop, dashMinHeightPx };
}

function useViewportStage() {
  const [state, setState] = useState(computeStage);

  useEffect(() => {
    let rafId = 0;
    const onResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setState(computeStage());
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return state;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export default function App() {
  const { isMobile, scale, stageLeft, stageTop, dashMinHeightPx, vh } = useViewportStage();
  const reducedMotion = useReducedMotion();

  const [activeNav, setActiveNav] = useState<NavKey>('خانه');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modalKey, setModalKey] = useState<ModalKey>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const handleNavClick = useCallback((item: NavKey) => {
    setActiveNav(item);
    setMobileMenuOpen(false);
    if (item === 'خانه') {
      setModalKey(null);
      return;
    }
    setModalKey(item);
  }, []);

  const handleCloseModal = useCallback(() => setModalKey(null), []);
  const handleOpenUpgrade = useCallback(() => setModalKey('ارتقا به پرو'), []);
  const handleOpenFaq = useCallback(() => setModalKey('سؤالات متداول'), []);

  const handleModalPrimary = useCallback(
    (key: keyof typeof MODAL_COPY) => {
      if (key === 'دعوت دوستان') {
        if (navigator.clipboard) {
          navigator.clipboard.writeText('https://zapline.app/r/amir-0x3f4').catch(() => {});
        }
        showToast('لینک دعوت کپی شد');
        setModalKey(null);
        return;
      }
      if (key === 'امکانات' || key === 'بیشتر بدانید' || key === 'مزیت زپلاین') {
        setModalKey('شروع کنید');
        return;
      }
      if (key === 'شروع کنید') {
        showToast('درخواست شما در صف دسترسی زودهنگام ثبت شد');
        setModalKey(null);
        return;
      }
      if (key === 'ارتقا به پرو') {
        showToast('نسخه آزمایشی زپلاین پرو فعال شد');
        setModalKey(null);
        return;
      }
      setModalKey(null);
    },
    [showToast]
  );

  return (
    <div dir="rtl" className="relative w-full min-h-screen bg-black text-[#f7f7f8] overflow-x-hidden">
      <SkyBackdrop
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        stageScale={scale}
        stageLeft={stageLeft}
        stageTop={stageTop}
      />

      {isMobile ? (
        /* ============================ MOBILE / PORTRAIT LAYOUT ============================ */
        <div className="relative z-10 w-full min-h-screen flex flex-col px-4 pt-4 pb-0">
          <header className="relative flex items-center justify-between anim-nav">
            <button
              type="button"
              onClick={() => handleNavClick('خانه')}
              className="flex items-center gap-2 focus:outline-none cursor-pointer"
              aria-label="صفحه اصلی زپلاین"
            >
              <ZaplineBoltLogo className="w-7 h-7" glow />
              <span className="font-display-grotesk text-[18px] font-bold text-[#f7f7f8]">
                زپلاین
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={mobileMenuOpen ? 'بستن منو' : 'باز کردن منو'}
              aria-expanded={mobileMenuOpen}
              className="w-11 h-11 rounded-full bg-white/[0.06] border border-white/12 flex items-center justify-center text-[#f7f7f8]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </header>

          {mobileMenuOpen && (
            <nav
              aria-label="منوی موبایل"
              className="mt-3 rounded-2xl bg-[#0e0a18]/96 border border-[#9312ff]/35 backdrop-blur-md p-2 flex flex-col gap-1 z-30 shadow-2xl"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeNav === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className={`w-full text-right px-4 py-3 rounded-xl text-[15px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#9312ff]/22 text-[#f7f7f8] border border-[#a020ff]/40'
                        : 'text-[#b6b2bd] hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setModalKey('شروع کنید');
                }}
                className="mt-1 w-full py-3 rounded-full zapline-btn-violet text-[15px] font-semibold text-white"
              >
                شروع کنید
              </button>
            </nav>
          )}

          <main className="relative flex-1 flex flex-col items-center text-center mt-24">
            <h1 className="font-display-grotesk font-extrabold text-[40px] leading-[1.22] text-[#f7f7f8]">
              <span className="block anim-line-1">
                <span className="zapline-brand-gradient">زپلاین</span>
              </span>
              <span className="block anim-line-1">هوشمندتر معامله کنید،</span>
              <span className="block anim-line-2">سریع‌تر و امن‌تر.</span>
            </h1>

            <p className="mt-5 max-w-[360px] text-[15px] leading-[1.72] text-[#9b98a1] anim-lede">
              نخستین تجربه کاملاً یکپارچه معاملات آن‌چین. بدون داشبورد اضافه و بدون تأخیر —
              زپلاین به شما قدرت می‌دهد مستقیم از داخل اپلیکیشن‌ها و ترمینال‌های دیفای محبوبتان معامله کنید.
            </p>

            <div className="relative z-20 mt-7 w-full max-w-[340px] flex flex-col sm:flex-row items-center justify-center gap-3 anim-cta">
              <button
                type="button"
                onClick={() => setModalKey('شروع کنید')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full zapline-btn-violet text-[15px] leading-[1.45] font-semibold text-white cursor-pointer"
              >
                شروع کنید
              </button>
              <button
                type="button"
                onClick={() => setModalKey('بیشتر بدانید')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full zapline-btn-dark text-[15px] leading-[1.45] font-medium text-[#f7f7f8] cursor-pointer"
              >
                بیشتر بدانید
              </button>
            </div>

            <div className="relative z-10 w-full mt-10 flex-1">
              <DashboardPanel
                isMobile
                onUpgrade={handleOpenUpgrade}
                onOpenHelp={handleOpenFaq}
                onNotify={showToast}
              />
            </div>
          </main>
        </div>
      ) : (
        /* ============================ DESKTOP 1672×941 SCALED STAGE ============================ */
        <div
          className="relative z-10 w-full overflow-hidden"
          style={{ height: `${Math.max(vh, STAGE_H * scale)}px` }}
        >
          <div
            style={{
              position: 'absolute',
              top: `${stageTop}px`,
              left: `${stageLeft}px`,
              width: `${STAGE_W}px`,
              height: `${Math.max(STAGE_H, vh / Math.max(0.1, scale))}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <header
              className="absolute left-0 right-0 flex items-center justify-between px-[146px] anim-nav z-30"
              style={{ top: '34px', height: '54px' }}
            >
              <button
                type="button"
                onClick={() => handleNavClick('خانه')}
                aria-label="صفحه اصلی زپلاین"
                className="flex items-center gap-2.5 shrink-0 focus:outline-none cursor-pointer group"
              >
                <ZaplineBoltLogo
                  className="w-[34px] h-[34px] transition-transform duration-200 group-hover:scale-105"
                  glow
                />
              </button>

              <nav
                aria-label="منوی اصلی"
                className="flex items-center gap-2 rounded-full bg-white/[0.03] border border-white/[0.07] p-1.5 backdrop-blur-md"
              >
                {NAV_ITEMS.map((item) => {
                  const isActive = activeNav === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleNavClick(item)}
                      className={`px-5 py-[7px] rounded-full text-[15px] leading-[1.35] font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#1a1722] text-[#f7f7f8] border border-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.09)]'
                          : 'text-[#a3a0a8] border border-transparent hover:text-[#f7f7f8] hover:bg-white/[0.04]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => setModalKey('شروع کنید')}
                className="zapline-btn-violet px-7 py-[10px] rounded-full text-[15px] leading-[1.35] font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                شروع کنید
              </button>
            </header>

            <div
              className="absolute left-0 right-0 flex flex-col items-center text-center px-16 z-20"
              style={{ top: '170px', height: `${DASH_Y - 170}px`, justifyContent: 'center' }}
            >
              <h1
                className="font-display-grotesk font-extrabold text-[#f7f7f8] leading-[1.22] pb-1"
                style={{ fontSize: '74px' }}
              >
                <span className="block anim-line-1 whitespace-nowrap">
                  <span className="zapline-brand-gradient">زپلاین</span> هوشمندتر معامله کنید،
                </span>
                <span className="block anim-line-2 whitespace-nowrap">سریع‌تر و امن‌تر.</span>
              </h1>

              <p
                className="mt-[20px] text-[#9c99a3] font-normal leading-[1.68] anim-lede"
                style={{ fontSize: '18px', maxWidth: '1120px' }}
              >
                <span className="block whitespace-nowrap">
                  نخستین تجربه کاملاً یکپارچه معاملات آن‌چین. بدون داشبورد اضافه و بدون تأخیر — زپلاین به شما قدرت می‌دهد
                </span>
                <span className="block whitespace-nowrap">
                  مستقیم از داخل اپلیکیشن‌ها و ترمینال‌های دیفای محبوبتان معامله کنید.
                </span>
              </p>

              <div className="mt-[28px] pb-3 flex items-center justify-center gap-4 anim-cta">
                <button
                  type="button"
                  onClick={() => setModalKey('شروع کنید')}
                  className="zapline-btn-violet px-[38px] py-[13px] rounded-full text-[16px] leading-[1.45] font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  شروع کنید
                </button>
                <button
                  type="button"
                  onClick={() => setModalKey('بیشتر بدانید')}
                  className="zapline-btn-dark px-[38px] py-[13px] rounded-full text-[16px] leading-[1.45] font-medium text-[#f7f7f8] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  بیشتر بدانید
                </button>
              </div>
            </div>

            <div
              className="absolute z-10"
              style={{
                top: `${DASH_Y}px`,
                left: `${(STAGE_W - 1204) / 2}px`,
                width: '1204px',
              }}
            >
              <DashboardPanel
                isMobile={false}
                minHeightPx={dashMinHeightPx}
                onUpgrade={handleOpenUpgrade}
                onOpenHelp={handleOpenFaq}
                onNotify={showToast}
              />
            </div>
          </div>
        </div>
      )}

      <InfoModal
        modalKey={modalKey}
        onClose={handleCloseModal}
        onPrimaryAction={handleModalPrimary}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#140e22]/96 border border-[#9312ff]/55 text-[13px] font-medium text-[#f7f7f8] shadow-[0_8px_28px_rgba(147,18,255,0.35)] whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
