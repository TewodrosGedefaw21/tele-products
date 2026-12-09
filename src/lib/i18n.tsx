'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'am';

export interface Translations {
  [key: string]: {
    en: string;
    am: string;
  };
}

export const translations: Translations = {
  // Brand & Tagline
  brandName: { en: 'Tele Products', am: 'ቴሌ ፕሮዳክትስ' },
  tagline: { en: 'Connect. Grow. Explore.', am: 'ይገናኙ። ያሳድጉ። ያስሱ።' },
  telegramConnected: { en: 'Telegram-Connected Product Dashboard', am: 'ከቴሌግራም ጋር የተገናኘ የምርት ዳሽቦርድ' },

  // Navigation
  navDashboard: { en: 'Dashboard', am: 'ዳሽቦርድ' },
  navProducts: { en: 'Products', am: 'ምርቶች' },
  navPortfolio: { en: 'My Products', am: 'የእኔ ምርቶች' },
  navReferrals: { en: 'Referrals', am: 'ሪፈራሎች' },
  navWallet: { en: 'Wallet & Balance', am: 'ዋሌት እና ሂሳብ' },
  navWithdraw: { en: 'Withdraw', am: 'ገንዘብ ማውጣት' },
  navTransactions: { en: 'Transactions', am: 'የግብይት ታሪክ' },
  navAdmin: { en: 'Admin Panel', am: 'የአስተዳዳሪ ክፍል' },
  navSignIn: { en: 'Sign In', am: 'ግባ' },
  navGetStarted: { en: 'Get Started', am: 'ጀምር' },
  navSignOut: { en: 'Sign Out', am: 'ውጣ' },
  navTelegramSupport: { en: 'Telegram Support', am: 'የቴሌግራም ድጋፍ' },
  notifications: { en: 'Notifications', am: 'ማሳወቂያዎች' },
  markAllRead: { en: 'Mark all read', am: 'ሁሉንም የተነበቡ አድርግ' },
  noNotifications: { en: 'No notifications yet.', am: 'ምንም ማሳወቂያዎች የሉም።' },

  // Account Status & Verification
  statusPartiallyApproved: { en: 'Partially Approved', am: 'በከፊል የጸደቀ' },
  statusFullyApproved: { en: 'Fully Approved', am: 'ሙሉ በሙሉ የጸደቀ' },
  statusSuspended: { en: 'Suspended', am: 'የታገደ' },
  verifiedBadge: { en: 'Verified', am: 'የተረጋገጠ' },
  accountFullyApprovedTitle: { en: 'Account Fully Approved:', am: 'መለያዎ ሙሉ በሙሉ ጸድቋል፡' },
  accountFullyApprovedDesc: {
    en: 'You have unrestricted access to product allocations, telemetry simulation, and financial withdrawals.',
    am: 'የምርት ምደባዎችን፣ የቴሌሜትሪ ማስመሰልን እና የገንዘብ ማውጣትን ያለምንም ገደብ መጠቀም ይችላሉ።',
  },
  accountPartiallyApprovedTitle: { en: 'Account Partially Approved', am: 'መለያዎ በከፊል ጸድቋል' },
  accountPartiallyApprovedBadge: { en: 'Verification Needed', am: 'ማረጋገጫ ያስፈልጋል' },
  accountPartiallyApprovedNotice: {
    en: "Your account is partially approved. To complete account verification and gain access to the platform's product purchasing features, contact our administration team.",
    am: 'መለያዎ በከፊል ጸድቋል። የመለያ ማረጋገጫን ለማጠናቀቅ እና የመድረኩን የምርት ግዢ ባህሪያት ለመጠቀም የአስተዳዳሪ ቡድናችንን ያነጋግሩ።',
  },
  contactAdminBtn: { en: 'Contact Admin to Complete Verification', am: 'ማረጋገጫን ለማጠናቀቅ አስተዳዳሪን ያነጋግሩ' },

  // Hero Section
  heroTitle1: { en: 'Smart Products.', am: 'ዘመናዊ ምርቶች።' },
  heroTitle2: { en: 'Transparent Rewards.', am: 'ግልጽ ሽልማቶች።' },
  heroSubtitle: {
    en: 'Experience modern fintech telemetry. Explore digital telecom product nodes, monitor projected daily simulated cycles, and earn verified referral promotional credits.',
    am: 'ዘመናዊ የፋይናንስ ቴክኖሎጂን ይለማመዱ። የዲጂታል ቴሌኮም ኖዶችን ያስሱ፣ የተገመቱ የቀን ተመላሾችን ይከታተሉ፣ እና የተረጋገጡ የሪፈራል ማስተዋወቂያ ሽልማቶችን ያግኙ።',
  },
  claimBonusBtn: { en: 'Get Started & Claim 100 ETB Bonus', am: 'ይመዝገቡ እና 100 ብር ቦነስ ያግኙ' },
  goToDashboardBtn: { en: 'Go to My Dashboard', am: 'ወደ ዳሽቦርድ ይሂዱ' },
  welcomePromoBonus: { en: 'Welcome Promo Bonus', am: 'የመግቢያ ማስተዋወቂያ ቦነስ' },
  perVerifiedReferral: { en: 'Per Verified Referral', am: 'በእያንዳንዱ የተረጋገጠ ሪፈራል' },
  tierVerification: { en: '2-Tier Verification', am: 'ባለ 2-ደረጃ ማረጋገጫ' },
  strictFraudProtection: { en: 'Strict Fraud Protection', am: 'ጠንካራ የማጭበርበር መከላከያ' },
  minRealWithdrawal: { en: 'Min Real Withdrawal', am: 'ዝቅተኛው የገንዘብ ማውጫ' },

  // How it works
  howItWorksTitle: { en: 'How Tele Products Works', am: 'ቴሌ ፕሮዳክትስ እንዴት ይሰራል?' },
  howItWorksSubtitle: {
    en: 'A structured four-step journey from onboarding to product exploration and verified withdrawals.',
    am: 'ከምዝገባ ጀምሮ እስከ ምርት ድልድል እና ህጋዊ የገንዘብ ማውጣት ድረስ ባለ 4 ደረጃ ጉዞ።',
  },
  step1Title: { en: 'Register & Receive Bonus', am: 'ይመዝገቡ እና ቦነስ ይቀበሉ' },
  step1Desc: {
    en: 'Sign up with your details. Instant 100 ETB promotional welcome bonus is automatically credited to your bonus wallet.',
    am: 'በመረጃዎ ይመዝገቡ። የ100 ብር ማስተዋወቂያ ቦነስ ወዲያውኑ ወደ ቦነስ ዋሌትዎ ገቢ ይደረጋል።',
  },
  step2Title: { en: 'Verify via Telegram', am: 'በቴሌግራም ያረጋግጡ' },
  step2Desc: {
    en: 'Contact our administrative team on Telegram to verify your account from Partially Approved to Fully Approved status.',
    am: 'መለያዎን ከከፊል የጸደቀ ወደ ሙሉ በሙሉ የጸደቀ ደረጃ ለማሳደግ የአስተዳዳሪ ቡድናችንን በቴሌግራም ያነጋግሩ።',
  },
  step3Title: { en: 'Explore Telecom Nodes', am: 'የቴሌኮም ኖዶችን ያስሱ' },
  step3Desc: {
    en: 'Allocate products into your portfolio. Track projected simulated daily updates in an interactive dashboard.',
    am: 'ምርቶችን ወደ ፖርትፎሊዮዎ ይመድቡ። በይነተገናኝ ዳሽቦርድ ውስጥ የተገመቱ የቀን ማስመሰያዎችን ይከታተሉ።',
  },
  step4Title: { en: 'Referrals & Withdrawals', am: 'ሪፈራሎች እና ገንዘብ ማውጣት' },
  step4Desc: {
    en: 'Share your unique referral link to earn 50 ETB per user. Request transparent withdrawals starting at 2,000 ETB.',
    am: 'በእያንዳንዱ ሰው 50 ብር ለማግኘት የሪፈራል ሊንክዎን ያጋሩ። ከ2,000 ብር ጀምሮ ገንዘብዎን ያውጡ።',
  },

  // Dashboard Balances
  welcomeBack: { en: 'Welcome back,', am: 'እንኳን ደህና መጡ፣' },
  dashboardSubtitle: {
    en: 'Here is your live product telemetry, simulated yields, and promotional wallet overview.',
    am: 'የቀጥታ የምርት ቴሌሜትሪዎ፣ የተመሰሉ ተመላሾችዎ እና የማስተዋወቂያ ዋሌትዎ አጠቃላይ እይታ።',
  },
  copyRefLinkBtn: { en: 'Copy Ref Link:', am: 'የሪፈራል ሊንክ ቅዳ፡' },
  linkCopied: { en: 'Link Copied!', am: 'ሊንኩ ተቀድቷል!' },
  totalPortfolioValue: { en: 'Total Portfolio Value', am: 'ጠቅላላ የፖርትፎሊዮ ዋጋ' },
  availableCash: { en: 'Available Cash:', am: 'ያለዎት ገንዘብ፡' },
  promotionalBonus: { en: 'Promotional Bonus', am: 'የማስተዋወቂያ ቦነስ' },
  promoWalletBadge: { en: 'Promo Wallet', am: 'የቦነስ ዋሌት' },
  promotionalNonCash: { en: 'Promotional credit (non-cash)', am: 'የማስተዋወቂያ ክሬዲት (የማይወጣ)' },
  simulatedProductEarnings: { en: 'Simulated Product Earnings', am: 'የተመሰሉ የምርት ገቢዎች' },
  simulatedBadge: { en: 'Simulated', am: 'የተመሰለ' },
  activeNodeCapital: { en: 'Active node capital:', am: 'በስራ ላይ ያለ ካፒታል፡' },
  simulatedDailyActivity: { en: 'Simulated Daily Activity', am: 'የቀን የተመሰለ እንቅስቃሴ' },
  periodTotal: { en: 'Period Total', am: 'የወቅቱ ጠቅላላ' },
  buyProductsAction: { en: 'Buy Products', am: 'ምርቶችን ይግዙ' },
  exploreNodes: { en: 'Explore nodes', am: 'ኖዶችን ያስሱ' },
  myPortfolioAction: { en: 'My Portfolio', am: 'የእኔ ፖርትፎሊዮ' },
  withdrawalAction: { en: 'Withdrawal', am: 'ገንዘብ ማውጣት' },
  min2000ETB: { en: 'Min 2,000 ETB', am: 'ዝቅተኛ 2,000 ብር' },
  referralsAction: { en: 'Referrals', am: 'ሪፈራሎች' },

  // Referral Program Page
  referralProgramTitle: { en: 'Referral Rewards Program', am: 'የሪፈራል ሽልማት ፕሮግራም' },
  referralProgramSubtitle: {
    en: 'Invite friends and colleagues to Tele Products. Earn promotional bonuses for every verified registration.',
    am: 'ጓደኞችዎን ወደ ቴሌ ፕሮዳክትስ ይጋብዙ። በእያንዳንዱ በተረጋገጠ ምዝገባ የማስተዋወቂያ ቦነሶችን ያግኙ።',
  },
  dualRewardsBanner: {
    en: 'You receive +50 ETB. Your friend gets +100 ETB.',
    am: 'እርስዎ +50 ብር ያገኛሉ። ጓደኛዎ +100 ብር ያገኛል።',
  },
  referralCodeLabel: { en: 'Your Unique Referral Link', am: 'የእርስዎ ልዩ የሪፈራል ሊንክ' },
  copyLink: { en: 'Copy Link', am: 'ሊንክ ቅዳ' },
  shareToTelegram: { en: 'Share to Telegram', am: 'በቴሌግራም አጋራ' },
  totalReferred: { en: 'Total Referred', am: 'ጠቅላላ የተጋበዙ' },
  approvedReferrals: { en: 'Approved Referrals', am: 'የጸደቁ ሪፈራሎች' },
  pendingReview: { en: 'Pending Review', am: 'በግምገማ ላይ' },
  totalPromoRewards: { en: 'Total Promo Rewards', am: 'ጠቅላላ የቦነስ ሽልማት' },
  referredAccountsLedger: { en: 'Referred Accounts Ledger', am: 'የተጋበዙ መለያዎች ዝርዝር' },

  // Products Page
  productMarketplaceTitle: { en: 'Product Marketplace', am: 'የምርት ገበያ' },
  productMarketplaceSubtitle: {
    en: 'Explore telecommunication edge nodes, regional fiber relays, and satellite uplink modules.',
    am: 'የቴሌኮሙኒኬሽን ኤጅ ኖዶችን፣ የክልል ፋይበር ማሰራጫዎችን እና የሳተላይት ሞጁሎችን ያስሱ።',
  },
  demonstrationDisclosure: {
    en: 'Returns are configurable and clearly labeled as projected or simulated demonstration metrics, not guaranteed financial returns.',
    am: 'ተመላሾች የተገመቱ ወይም የተመሰሉ የማሳያ መለኪያዎች እንጂ የተረጋገጡ የባንክ ትርፎች አይደሉም።',
  },
  allocationPrice: { en: 'Allocation Price:', am: 'የግዢ ዋጋ፡' },
  durationCycle: { en: 'Duration Cycle:', am: 'የቆይታ ዑደት፡' },
  projectedDailyRate: { en: 'Projected Daily Rate:', am: 'የተገመተ የቀን ተመላሽ፡' },
  projectedTotalReturn: { en: 'Projected Total Return:', am: 'የተገመተ ጠቅላላ ተመላሽ፡' },
  riskClassification: { en: 'Risk Classification:', am: 'የስጋት ደረጃ፡' },
  reviewAndPurchase: { en: 'Review & Purchase Node', am: 'ይገምግሙ እና ኖድ ይግዙ' },
  confirmPurchase: { en: 'Confirm Node Allocation', am: 'የኖድ ድልድልን ያረጋግጡ' },
  cancel: { en: 'Cancel', am: 'ይቅር' },

  // Portfolio Page
  myPortfolioTitle: { en: 'My Product Portfolio', am: 'የእኔ የምርት ፖርትፎሊዮ' },
  myPortfolioSubtitle: {
    en: 'Monitor your active telecommunication node allocations and simulated telemetry progress.',
    am: 'ንቁ የቴሌኮም ኖድ ምደባዎችዎን እና የተመሰለውን የቴሌሜትሪ ሂደት ይከታተሉ።',
  },
  daysRemaining: { en: 'days left', am: 'ቀናት ቀርተዋል' },
  lastSimulationRun: { en: 'Last simulation run:', am: 'የመጨረሻው የማስመሰል ሂደት፡' },

  // Wallet & Balance Page
  walletBalancesTitle: { en: 'Wallet & Balances', am: 'ዋሌት እና ሂሳብ' },
  walletBalancesSubtitle: {
    en: 'Transparent separation between withdrawable capital, product earnings, and promotional credits.',
    am: 'በሚወጣ ካፒታል፣ በምርት ገቢዎች እና በማስተዋወቂያ ቦነሶች መካከል ግልጽ ልዩነት።',
  },
  availableWallet: { en: 'Available Wallet', am: 'የሚወጣ ዋሌት' },
  withdrawableBadge: { en: 'Withdrawable', am: 'የሚወጣ' },
  nonWithdrawableBadge: { en: 'Non-Withdrawable', am: 'የማይወጣ' },
  walletTransactionsLedger: { en: 'Wallet Transaction Ledger', am: 'የዋሌት ግብይት መዝገብ' },
  howToFundAccount: { en: 'How to Fund Your Account', am: 'ሂሳብዎን እንዴት መሙላት ይችላሉ?' },
  depositViaTelegram: { en: 'Deposit via Telegram Support', am: 'በቴሌግራም ድጋፍ ገንዘብ ያስገቡ' },

  // Withdrawals Page
  withdrawalTitle: { en: 'Withdrawal Interface', am: 'ገንዘብ ማውጫ ገጽ' },
  withdrawalSubtitle: {
    en: 'Transparent payout requests governed by verifiable financial compliance rules.',
    am: 'በተረጋገጡ የፋይናንስ ደንቦች የሚመራ ግልጽ የክፍያ ጥያቄ።',
  },
  requestWithdrawalTitle: { en: 'Request Fund Withdrawal', am: 'የገንዘብ ማውጣት ጥያቄ አቅርብ' },
  withdrawalAmountLabel: { en: 'Withdrawal Amount (ETB)', am: 'የማውጫ መጠን (ብር)' },
  paymentChannelLabel: { en: 'Payment Channel', am: 'የመክፈያ ዘዴ' },
  accountNumberLabel: { en: 'Phone Number or Account Number', am: 'ስልክ ቁጥር ወይም የሂሳብ ቁጥር' },
  accountNameLabel: { en: 'Account Holder Full Name', am: 'የሂሳብ ባለቤቱ ሙሉ ስም' },
  submitWithdrawalBtn: { en: 'Review & Submit Payout Request', am: 'ይገምግሙ እና ጥያቄውን ያቅርቡ' },
  payoutBreakdown: { en: 'Payout Breakdown', am: 'የክፍያ ዝርዝር' },
  requestedAmount: { en: 'Requested Amount:', am: 'የተጠየቀው መጠን፡' },
  adminFee: { en: 'Admin Processing Fee', am: 'የአስተዳደር ክፍያ' },
  netEstimatedPayout: { en: 'Net Estimated Payout:', am: 'የተጣራ ክፍያ፡' },
  withdrawalHistory: { en: 'Withdrawal History & Audits', am: 'የገንዘብ ማውጣት ታሪክ' },

  // Login & Registration
  signInTitle: { en: 'Sign In', am: 'ወደ መለያዎ ይግቡ' },
  signInSubtitle: { en: 'Access your Tele Products dashboard and product telemetry.', am: 'ወደ ቴሌ ፕሮዳክትስ ዳሽቦርድዎ እና ቴሌሜትሪ ይግቡ።' },
  registerTitle: { en: 'Create an Account', am: 'አዲስ መለያ ይክፈቱ' },
  registerSubtitle: {
    en: 'Get started with Tele Products and receive an instant 100 ETB promotional signup bonus.',
    am: 'በቴሌ ፕሮዳክትስ ይመዝገቡ እና የ100 ብር ማስተዋወቂያ ቦነስ ወዲያውኑ ያግኙ።',
  },
  fullName: { en: 'Full Name', am: 'ሙሉ ስም' },
  username: { en: 'Username', am: 'የተጠቃሚ ስም' },
  emailOrPhone: { en: 'Email or Phone Number', am: 'ኢሜይል ወይም ስልክ ቁጥር' },
  password: { en: 'Password', am: 'የይለፍ ቃል' },
  confirmPassword: { en: 'Confirm Password', am: 'የይለፍ ቃል ያረጋግጡ' },
  referralCodeOptional: { en: 'Referral Code (Optional)', am: 'የሪፈራል ኮድ (አስገዳጅ ያልሆነ)' },
  alreadyHaveAccount: { en: 'Already have an account?', am: 'ቀደም ሲል መለያ አለዎት?' },
  dontHaveAccount: { en: "Don't have an account yet?", am: 'እስካሁን መለያ የለዎትም?' },
  demoAccountsInstant: { en: 'Demo Accounts (Instant Fill)', am: 'የማሳያ መለያዎች (በአንዲት ጠቅታ)' },

  // Login page
  usernameOrEmail: { en: 'Username or Email', am: 'የተጠቃሚ ስም ወይም ኢሜይል' },
  signingIn: { en: 'Signing In...', am: 'እየገባ ነው...' },
  signInToDashboard: { en: 'Sign In to Dashboard', am: 'ወደ ዳሽቦርድ ይግቡ' },
  createAccountClaim: { en: 'Create an Account & Claim 100 ETB', am: 'መለያ ይክፈቱ እና 100 ብር ያግኙ' },

  // Register page
  referralLinked: { en: 'Referral Linked', am: 'ሪፈራል ተገናኝቷል' },
  referralCodeInvalid: { en: 'Invalid Referral Code', am: 'ትክክለኛ ያልሆነ የሪፈራል ኮድ' },
  creatingAccount: { en: 'Creating Account...', am: 'መለያ እየተፈጠረ ነው...' },
  completeRegistration: { en: 'Complete Registration & Claim 100 ETB', am: 'ምዝገባ ያጠናቅቁ እና 100 ብር ያግኙ' },
  termsAcceptanceText: {
    en: 'I accept the Terms of Service, understand that newly created accounts are Partially Approved until Telegram verification, and acknowledge that the 100 ETB signup bonus is a promotional credit not directly withdrawable as cash.',
    am: 'የአገልግሎት ውሎችን እቀበላለሁ፣ አዲስ የተፈጠሩ መለያዎች በቴሌግራም ማረጋገጫ እስኪደረጉ ድረስ በከፊል የጸደቁ መሆናቸውን ተረድቻለሁ፣ እና የ100 ብር የምዝገባ ቦነስ ቀጥታ ለማውጣት የማይቻል የማስተዋወቂያ ክሬዲት መሆኑን አምናለሁ።',
  },
  alreadyHaveAccountSignIn: { en: 'Sign In', am: 'ወደ መለያዎ ይግቡ' },
  regSuccessTitle: { en: 'Account Created Successfully!', am: 'መለያዎ በተሳካ ሁኔታ ተፈጥሯል!' },
  regSuccessSubtitle: {
    en: 'Welcome to Tele Products. Your promotional bonus and unique referral code are ready.',
    am: 'ወደ ቴሌ ፕሮዳክትስ እንኳን ደህና መጡ። የማስተዋወቂያ ቦነስዎ እና ልዩ የሪፈራል ኮድዎ ዝግጁ ናቸው።',
  },
  yourGeneratedRefCode: { en: 'Your Generated Referral Code', am: 'የተፈጠረልዎ ልዩ የሪፈራል ኮድ' },
  shareCodeToEarn: {
    en: 'Share this unique code or referral link with friends. For every verified registration, you earn 50 ETB promotional credit!',
    am: 'ይህንን ልዩ ኮድ ወይም ሊንክ ለጓደኞችዎ ያጋሩ። ለእያንዳንዱ በተረጋገጠ ምዝገባ የ50 ብር የማስተዋወቂያ ክሬዲት ያገኛሉ!',
  },
  copyCodeBtn: { en: 'Copy Code', am: 'ኮድ ቅዳ' },
  copyLinkBtn: { en: 'Copy Link', am: 'ሊንክ ቅዳ' },
  codeCopied: { en: 'Code Copied!', am: 'ኮዱ ተቀድቷል!' },
  goToDashboardAction: { en: 'Continue to Dashboard', am: 'ወደ ዳሽቦርድ ይቀጥሉ' },

  // My Products page
  activeNodeCapitalLabel: { en: 'Active Node Capital', am: 'ንቁ የኖድ ካፒታል' },
  currentlyOperating: { en: 'Currently operating in grid', am: 'አሁን በግሪዱ ላይ ሥራ ላይ ነው' },
  recordedSimulatedEarnings: { en: 'Recorded Simulated Earnings', am: 'የተመዘገቡ የተመሰሉ ገቢዎች' },
  creditedAcrossCycles: { en: 'Credited across all cycles', am: 'በሁሉም ዑደቶች ተሰጥቷል' },
  totalAllocations: { en: 'Total Allocations', am: 'ጠቅላላ ምደባዎች' },
  modules: { en: 'Modules', am: 'ሞጁሎች' },
  exploreMarketplace: { en: 'Explore Marketplace', am: 'ገበያውን ያስሱ' },
  allProducts: { en: 'All Products', am: 'ሁሉም ምርቶች' },
  noAllocationsTitle: { en: 'No Product Allocations Found', am: 'ምንም የምርት ምደባ አልተገኘም' },
  noAllocationsDesc: {
    en: 'You have not purchased any telecommunication node products under this filter yet. Visit the marketplace to explore live modules.',
    am: 'በዚህ ማጣሪያ ስር ምንም የቴሌኮም ኖድ ምርቶችን ገና አልገዙም። ቀጥታ ሞጁሎችን ለማሰስ ገበያው ይሂዱ።',
  },
  browseProducts: { en: 'Browse Products', am: 'ምርቶችን ይመልከቱ' },
  purchaseValue: { en: 'Purchase Value', am: 'የግዢ ዋጋ' },
  projectedDaily: { en: 'Projected Daily', am: 'የተገመተ ቀናዊ' },
  recordedSimReturn: { en: 'Recorded Simulated Return', am: 'የተመዘገበ የተመሰለ ተመላሽ' },
  durationCycleProgress: { en: 'Duration Cycle Progress:', am: 'የቆይታ ዑደት ሂደት፡' },
  awaitingDailyCycle: { en: 'Awaiting daily cycle', am: 'የቀን ዑደት ጠብቋል' },
  purchased: { en: 'Purchased', am: 'ተገዝቷል' },
  node: { en: 'Node #', am: 'ኖድ #' },

  // Transactions page
  transactionsTitle: { en: 'Transaction History', am: 'የግብይት ታሪክ' },
  transactionsSubtitle: {
    en: 'Complete verifiable audit log of promotional bonuses, product allocations, simulated yields, and payments.',
    am: 'የማስተዋወቂያ ቦነሶች፣ የምርት ምደባዎች፣ የተመሰሉ ምርቶች እና ክፍያዎችን የሚያካትት ሙሉ የኦዲት መዝገብ።',
  },
  txAll: { en: 'All', am: 'ሁሉም' },
  txSignupBonus: { en: 'Signup Bonus', am: 'የምዝገባ ቦነስ' },
  txReferralBonus: { en: 'Referral Bonus', am: 'የሪፈራል ቦነስ' },
  txPurchases: { en: 'Purchases', am: 'ግዢዎች' },
  txSimulatedEarnings: { en: 'Simulated Earnings', am: 'የተመሰሉ ገቢዎች' },
  txDeposits: { en: 'Deposits', am: 'ተቀማጭዎች' },
  txWithdrawals: { en: 'Withdrawals', am: 'ማውጣቶች' },
  txAdjustments: { en: 'Adjustments', am: 'ማስተካከያዎች' },
  txRefunds: { en: 'Refunds', am: 'ተመላሾች' },
  searchPlaceholder: { en: 'Search ref or description...', am: 'ማጣቀሻ ወይም መግለጫ ፈልግ...' },
  colRefDate: { en: 'Reference & Date', am: 'ማጣቀሻ እና ቀን' },
  colType: { en: 'Transaction Type', am: 'የግብይት አይነት' },
  colDescription: { en: 'Description', am: 'መግለጫ' },
  colBucket: { en: 'Bucket', am: 'ቡኬት' },
  colAmount: { en: 'Amount', am: 'መጠን' },
  colBalanceAfter: { en: 'Balance After', am: 'ቀሪ ሂሳብ' },
  colStatus: { en: 'Status', am: 'ሁኔታ' },
  noTransactions: { en: 'No transactions found matching your filter criteria.', am: 'ከማጣሪያ መስፈርቶችዎ ጋር የሚዛመድ ምንም ግብይት አልተገኘም።' },
};

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  setLang: () => {},
  t: (key: string) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('en');

  useEffect(() => {
    // Check saved language from localStorage
    const saved = localStorage.getItem('tp_lang') as Language;
    if (saved === 'en' || saved === 'am') {
      setLangState(saved);
    }
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('tp_lang', newLang);
    document.cookie = `tp_lang=${newLang}; path=/; max-age=31536000`;
  };

  const t = (key: string): string => {
    if (translations[key]) {
      return translations[key][lang] || translations[key].en;
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
