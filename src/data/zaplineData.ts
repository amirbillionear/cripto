export type NavKey = 'خانه' | 'امکانات' | 'مزیت زپلاین' | 'دعوت دوستان' | 'سؤالات متداول';
export type SidebarTab = 'داشبورد' | 'اسنایپ‌ها' | 'کیف‌پول‌ها' | 'دعوت دوستان' | 'تنظیمات';

export interface ChartPoint {
  day: string;
  value: number;
}

export interface MonthSnapshot {
  label: string;
  rangeLabel: string;
  revenue: string;
  revenueDelta: string;
  revenuePositive: boolean;
  activeWallets: string;
  walletsDelta: string;
  walletsPositive: boolean;
  chartTitle: string;
  chartData: ChartPoint[];
  totalSnipes: string;
  snipesDelta: string;
  avgExecution: string;
  winRate: string;
  winRateDelta: string;
}

export const NAV_ITEMS: NavKey[] = [
  'خانه',
  'امکانات',
  'مزیت زپلاین',
  'دعوت دوستان',
  'سؤالات متداول',
];

export const MONTH_SNAPSHOTS: MonthSnapshot[] = [
  {
    label: 'آبان ۱۴۰۲',
    rangeLabel: 'از شروع تا امروز (ماهانه)',
    revenue: '۱۶۸٬۹۲۰',
    revenueDelta: '+۹٫۲٪',
    revenuePositive: true,
    activeWallets: '۵٬۸۹۴',
    walletsDelta: '+۴٫۸٪',
    walletsPositive: true,
    chartTitle: 'روند روزانه معاملات',
    chartData: [
      { day: '۰۲ آبان', value: 28 },
      { day: '۰۶ آبان', value: 36 },
      { day: '۱۰ آبان', value: 32 },
      { day: '۱۴ آبان', value: 49 },
      { day: '۱۸ آبان', value: 44 },
      { day: '۲۲ آبان', value: 58 },
      { day: '۲۶ آبان', value: 54 },
      { day: '۳۰ آبان', value: 66 },
    ],
    totalSnipes: '۹۴۲',
    snipesDelta: '+۵٫۱٪',
    avgExecution: '۰٫۴۹ ثانیه',
    winRate: '۶۴٫۸٪',
    winRateDelta: '+۱٫۴٪',
  },
  {
    label: 'آذر ۱۴۰۲',
    rangeLabel: 'از شروع تا امروز (ماهانه)',
    revenue: '۱۹۱٬۱۱۵',
    revenueDelta: '+۱۱٫۱٪',
    revenuePositive: true,
    activeWallets: '۶٬۶۱۸',
    walletsDelta: '+۱۲٫۳٪',
    walletsPositive: true,
    chartTitle: 'روند روزانه معاملات',
    chartData: [
      { day: '۰۲ آذر', value: 34 },
      { day: '۰۶ آذر', value: 42 },
      { day: '۱۰ آذر', value: 55 },
      { day: '۱۴ آذر', value: 48 },
      { day: '۱۸ آذر', value: 64 },
      { day: '۲۲ آذر', value: 60 },
      { day: '۲۶ آذر', value: 74 },
      { day: '۳۰ آذر', value: 79 },
    ],
    totalSnipes: '۱٬۱۸۴',
    snipesDelta: '+۷٫۶٪',
    avgExecution: '۰٫۴۵ ثانیه',
    winRate: '۶۶٫۹٪',
    winRateDelta: '+۱٫۹٪',
  },
  {
    label: 'دی ۱۴۰۲',
    rangeLabel: 'از شروع تا امروز (ماهانه)',
    revenue: '۲۱۴٬۴۰۲',
    revenueDelta: '+۱۲٫۵٪',
    revenuePositive: true,
    activeWallets: '۶٬۴۱۲',
    walletsDelta: '−۳٫۱٪',
    walletsPositive: false,
    chartTitle: 'روند روزانه معاملات',
    chartData: [
      { day: '۰۲ دی', value: 30 },
      { day: '۰۶ دی', value: 41 },
      { day: '۱۰ دی', value: 37 },
      { day: '۱۴ دی', value: 58 },
      { day: '۱۸ دی', value: 51 },
      { day: '۲۱ دی', value: 72 },
      { day: '۲۵ دی', value: 66 },
      { day: '۲۹ دی', value: 88 },
    ],
    totalSnipes: '۱٬۲۸۴',
    snipesDelta: '+۸٫۴٪',
    avgExecution: '۰٫۴۲ ثانیه',
    winRate: '۶۸٫۲٪',
    winRateDelta: '+۲٫۱٪',
  },
];

export const TAB_OVERRIDES: Record<
  SidebarTab,
  {
    chartTitle: string;
    chartScale: number;
    revenueLabel: string;
    walletsLabel: string;
  }
> = {
  داشبورد: {
    chartTitle: 'روند روزانه معاملات',
    chartScale: 1,
    revenueLabel: 'درآمد کل ایجادشده (از ابتدا)',
    walletsLabel: 'کیف‌پول‌ها و کاربران فعال',
  },
  اسنایپ‌ها: {
    chartTitle: 'حجم روزانه اجرای اسنایپ‌ها',
    chartScale: 1.12,
    revenueLabel: 'حجم اسنایپ‌های انجام‌شده (دلار)',
    walletsLabel: 'جفت‌ارزهای تحت پایش',
  },
  کیف‌پول‌ها: {
    chartTitle: 'جریان روزانه کیف‌پول‌های متصل',
    chartScale: 0.88,
    revenueLabel: 'موجودی خالص پیگیری‌شده (دلار)',
    walletsLabel: 'کیف‌پول‌های فعال متصل',
  },
  'دعوت دوستان': {
    chartTitle: 'پاداش روزانه معرفی دوستان',
    chartScale: 0.78,
    revenueLabel: 'کل پاداش دریافتی (دلار)',
    walletsLabel: 'معامله‌گران فعال دعوت‌شده',
  },
  تنظیمات: {
    chartTitle: 'راندمان روزانه مسیریابی',
    chartScale: 0.95,
    revenueLabel: 'صرفه‌جویی تخمینی از MEV (دلار)',
    walletsLabel: 'تراکنش‌های محافظت‌شده',
  },
};

export interface ModalContent {
  title: string;
  subtitle: string;
  items: { heading: string; detail: string }[];
  primaryLabel: string;
}

export const MODAL_COPY: Record<
  Exclude<NavKey, 'خانه'> | 'شروع کنید' | 'بیشتر بدانید' | 'ارتقا به پرو',
  ModalContent
> = {
  امکانات: {
    title: 'ساخته‌شده برای اجرای آنی معاملات آن‌چین',
    subtitle:
      'سفارش‌های خود را مستقیم از داخل ابزارهای نموداری و ترمینال‌ها بدون جابه‌جایی تب یا تأییدهای طولانی اجرا کنید.',
    items: [
      {
        heading: 'لایه اجرای توکار',
        detail:
          'سفارش‌های مارکت، لیمیت و اسنایپ را مستقیم از صفحه جفت‌ارز با تأیید زیر یک ثانیه ارسال کنید.',
      },
      {
        heading: 'مسیریابی خصوصی تراکنش‌ها',
        detail:
          'سواپ‌های در حال انتظار را با ارسال رمزنگاری‌شده در برابر بات‌های ساندویچ محافظت کنید.',
      },
      {
        heading: 'مدیریت یکپارچه چند کیف‌پول',
        detail:
          'کیف‌پول‌های معاملاتی را هم‌زمان مدیریت کرده، سفارش‌ها را تقسیم کنید و سود و زیان را یکجا ببینید.',
      },
    ],
    primaryLabel: 'شروع کنید',
  },
  'مزیت زپلاین': {
    title: 'چرا معامله‌گران زپلاین را انتخاب می‌کنند',
    subtitle:
      'طراحی‌شده تا هر میلی‌ثانیه فاصله بین دیدن نمودار و ثبت ورود آن‌چین را حذف کند.',
    items: [
      {
        heading: 'میانگین اجرا ۰٫۴۲ ثانیه',
        detail:
          'نودهای اختصاصی با کمترین تأخیر، تراکنش امضاشده را مستقیم به سازندگان بلاک می‌رسانند.',
      },
      {
        heading: 'بدون جابه‌جایی بین ابزارها',
        detail:
          'روی اپلیکیشن‌ها و ترمینال‌های دیفای فعلی خود معامله کنید بدون نیاز به داشبوردهای سنگین.',
      },
      {
        heading: 'بررسی امنیتی پیش از ارسال',
        detail:
          'شبیه‌سازی خودکار قبل از تراکنش، هانی‌پات‌ها، کارمزدهای پنهان و مجوزهای ناامن را شناسایی می‌کند.',
      },
    ],
    primaryLabel: 'راه‌اندازی زپلاین',
  },
  'دعوت دوستان': {
    title: 'کسب پاداش دائمی از معاملات',
    subtitle:
      'لینک دعوت اختصاصی خود را به اشتراک بگذارید و ۲۵٪ از کارمزد اجرای معاملات دوستانتان را دریافت کنید.',
    items: [
      {
        heading: 'تسویه آنی روی شبکه',
        detail:
          'پاداش‌ها هر ۲۴ ساعت مستقیم به کیف‌پول متصل شما واریز می‌شوند و هیچ قفل زمانی ندارند.',
      },
      {
        heading: 'دفترچه شفاف کارمزدها',
        detail:
          'تعداد کیف‌پول‌های فعال، حجم معاملات و پاداش قابل برداشت را مستقیم در سایدبار دنبال کنید.',
      },
    ],
    primaryLabel: 'کپی لینک دعوت',
  },
  'سؤالات متداول': {
    title: 'سؤالات متداول',
    subtitle: 'پاسخ سریع درباره امنیت کیف‌پول، شبکه‌های پشتیبانی‌شده و ساختار کارمزدها.',
    items: [
      {
        heading: 'آیا زپلاین کلید خصوصی من را نگه می‌دارد؟',
        detail:
          'هرگز. زپلاین کاملاً غیرحضانتی است و امضاهای موقت فقط محدود به سقف لغزش و مبلغ تعیین‌شده شما هستند.',
      },
      {
        heading: 'زپلاین با چه اپلیکیشن‌هایی کار می‌کند؟',
        detail:
          'روی صفحات نمودار محبوب، رابط‌های سواپ و ترمینال‌های معاملاتی آن‌چین به‌صورت یکپارچه فعال می‌شود.',
      },
      {
        heading: 'هزینه اشتراک زپلاین پرو چقدر است؟',
        detail:
          'نسخه استاندارد هیچ هزینه اشتراکی ندارد. نسخه پرو مسیرهای اولویت‌دار و کارمزد کمتر را فعال می‌کند.',
      },
    ],
    primaryLabel: 'متوجه شدم',
  },
  'شروع کنید': {
    title: 'شروع کار با زپلاین',
    subtitle:
      'برای دسترسی زودهنگام ثبت‌نام کنید یا یک کیف‌پول فقط‌خواندنی را برای پیش‌نمایش متصل کنید.',
    items: [
      {
        heading: '۱. فعال‌سازی لایه زپلاین',
        detail: 'روی مرورگرهای دسکتاپ کنار تب‌های نمودار و ترمینال فعلی شما بدون دردسر کار می‌کند.',
      },
      {
        heading: '۲. اتصال کیف‌پول جلسه معاملاتی',
        detail: 'دارایی اصلی را در کیف‌پول سرد نگه دارید و فقط سرمایه عملیاتی را اختصاص دهید.',
      },
      {
        heading: '۳. معامله با یک کلیک',
        detail: 'اجرای فوری خرید، فروش، سفارش محدود و اسنایپ با شبیه‌سازی امنیتی پیش از ارسال.',
      },
    ],
    primaryLabel: 'ثبت‌نام در دسترسی زودهنگام',
  },
  'بیشتر بدانید': {
    title: 'زپلاین چگونه مستقیم آن‌چین اجرا می‌شود',
    subtitle:
      'بدون داشبورد اضافه و بدون تأخیر — یک لایه سبک معاملاتی که همان‌جا که معامله می‌کنید در دسترس است.',
    items: [
      {
        heading: 'از سیگنال تا سفارش در یک حرکت',
        detail: 'حرکت قیمت را روی نمودار ببینید و بدون کپی کردن آدرس قرارداد فوراً وارد پوزیشن شوید.',
      },
      {
        heading: 'تنظیم هوشمند لغزش و گس اولویت',
        detail:
          'کارمزد اولویت را به‌صورت خودکار تنظیم می‌کند تا معامله در بلاک بعدی بدون پرداخت اضافه ثبت شود.',
      },
    ],
    primaryLabel: 'شروع کنید',
  },
  'ارتقا به پرو': {
    title: 'ارتقا به زپلاین پرو',
    subtitle:
      'دسترسی به مسیرهای اولویت‌دار سازندگان بلاک، اسنایپ گروهی چند کیف‌پول و کارمزد مسیریابی کمتر.',
    items: [
      {
        heading: 'رله خصوصی با اولویت بالا',
        detail: 'در عرضه‌های پرنوسان تا ۱۸۰ میلی‌ثانیه سرعت ثبت سفارش شما را افزایش می‌دهد.',
      },
      {
        heading: 'هشدارهای هوشمند نامحدود',
        detail: 'هشدار فوری کپی‌کیف‌پول و تغییرات نقدینگی را روی تمام جفت‌ارزها فعال کنید.',
      },
    ],
    primaryLabel: 'فعال‌سازی نسخه آزمایشی پرو',
  },
};
