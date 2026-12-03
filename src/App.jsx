import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, setDoc, onSnapshot
} from 'firebase/firestore';
import {
  LayoutDashboard, KanbanSquare, Package, BookOpen, AlertTriangle, CheckCircle,
  TrendingUp, FileText, Printer, Truck, Search, X, Upload, Plus, DollarSign,
  Mail, Megaphone, Settings, RefreshCw, Download, Edit, Phone, Menu, Trash2,
  UserCog, StickyNote, History, Clock, ShoppingCart, MessageCircle, Gift,
  ArrowLeftRight, Calculator, ClipboardList, Copy, CreditCard, Database,
  Minus, Wallet, BookMarked, Scale, Award, Eye, Check, Send,
  LogIn, LogOut, Lock, Shield, KeyRound, Sun, Moon, Sparkles,
  QrCode, Camera, BarChart3, Layers, Percent, Share2,
  Bell, Users, Calendar, Activity, Tag, MapPin,
  ClipboardCheck, PanelRightClose, PanelRightOpen, PackagePlus, Undo2,
  PenTool, Volume2, VolumeX, Store, Unlock,
  Sliders, FileCheck, RotateCcw, ShieldCheck, Zap,
  Mic, MicOff, Maximize2, Minimize2, Flame, Trophy, EyeOff, Bot,
  Compass, PartyPopper, Boxes, ChevronDown, Ticket, Heart, Globe, Image as ImageIcon
} from 'lucide-react';

// ==========================================
// הגדרת Firebase (עם גיבוי אוטומטי ל-localStorage)
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyBACO6rv7KvdmWyPBPp1RzaeVUyQorQpVI",
  authDomain: "yhydeshboard.firebaseapp.com",
  projectId: "yhydeshboard",
  storageBucket: "yhydeshboard.firebasestorage.app",
  messagingSenderId: "498271801335",
  appId: "1:498271801335:web:1609f07e024ac66709e8f2"
};

const appId = 'publisher_erp_v1';
let db = null;
try {
  const fbApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  db = getFirestore(fbApp);
} catch (err) {
  console.warn('Firebase init skipped, using local mode:', err);
}

// ==========================================
// נתוני בסיס — מחירון ספרי ישיבת ירוחם
// ==========================================
const initialInventory = [
  { id: 'book_1', title: 'אותך אבקש - שערים לימי התשובה', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 580, threshold: 30, publisherStock: 0, productionCost: 10.03, royaltyPct: 0, prices: { catalog: 98, general: 59, supplier: 29, yeshiva: 50, yeshivaGuest: 59 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_2', title: 'ונהר יוצא מעדן - חגי תשרי', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 680, threshold: 30, publisherStock: 0, productionCost: 14.04, royaltyPct: 0, prices: { catalog: 98, general: 60, supplier: 30, yeshiva: 40, yeshivaGuest: 50 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_3', title: 'ונהר יוצא מעדן - מועדי חורף', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 680, threshold: 30, publisherStock: 0, productionCost: 14.04, royaltyPct: 0, prices: { catalog: 98, general: 60, supplier: 30, yeshiva: 40, yeshivaGuest: 50 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_4', title: 'ונהר יוצא מעדן - חגי האביב', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 680, threshold: 30, publisherStock: 0, productionCost: 14.04, royaltyPct: 0, prices: { catalog: 98, general: 60, supplier: 30, yeshiva: 40, yeshivaGuest: 50 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_5', title: 'ונהר יוצא מעדן סט', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 2040, threshold: 20, publisherStock: 0, productionCost: 42.13, royaltyPct: 0, isSet: true, setComponents: ['book_2', 'book_3', 'book_4'], prices: { catalog: 0, general: 160, supplier: 90, yeshiva: 120, yeshivaGuest: 140 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_6', title: 'ונהר יוצא מעדן - אכילה ומצוותיה', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 720, threshold: 30, publisherStock: 0, productionCost: 16.52, royaltyPct: 0, prices: { catalog: 98, general: 69, supplier: 32, yeshiva: 45, yeshivaGuest: 54 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_7', title: 'להשקות את הגן - סנהדרין', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 760, threshold: 30, publisherStock: 0, productionCost: 17.84, royaltyPct: 0, prices: { catalog: 108, general: 69, supplier: 30, yeshiva: 50, yeshivaGuest: 50 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_8', title: 'להשקות את הגן - סוכה', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 620, threshold: 30, publisherStock: 0, productionCost: 12.50, royaltyPct: 0, prices: { catalog: 98, general: 59, supplier: 28, yeshiva: 40, yeshivaGuest: 40 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_9', title: 'שערים למשנתו של מניטו', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 640, threshold: 30, publisherStock: 0, productionCost: 12.66, royaltyPct: 0, prices: { catalog: 98, general: 83, supplier: 42, yeshiva: 55, yeshivaGuest: 69 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_10', title: 'והתהלכתי בתוככם א', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 660, threshold: 30, publisherStock: 0, productionCost: 0, royaltyPct: 0, prices: { catalog: 98, general: 65, supplier: 35, yeshiva: 60, yeshivaGuest: 60 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_11', title: 'והתהלכתי בתוככם ב', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 660, threshold: 30, publisherStock: 0, productionCost: 0, royaltyPct: 0, prices: { catalog: 98, general: 65, supplier: 35, yeshiva: 60, yeshivaGuest: 60 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_12', title: 'והתהלכתי בתוככם סט', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 1320, threshold: 20, publisherStock: 0, productionCost: 0, royaltyPct: 0, isSet: true, setComponents: ['book_10', 'book_11'], prices: { catalog: 0, general: 120, supplier: 68, yeshiva: 110, yeshivaGuest: 110 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_13', title: 'חוברת שובו אליי - הרב בלומנצווייג', author: 'הרב בלומנצווייג', isbn: '', weightGr: 180, threshold: 50, publisherStock: 0, productionCost: 0, royaltyPct: 0, prices: { catalog: 29, general: 29, supplier: 19, yeshiva: 25, yeshivaGuest: 25 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_14', title: 'חוברת כעץ שתול - תפילה', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 140, threshold: 50, publisherStock: 0, productionCost: 0, royaltyPct: 0, prices: { catalog: 20, general: 20, supplier: 16, yeshiva: 15, yeshivaGuest: 15 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_15', title: 'חוברת כעץ שתול - עיון', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 140, threshold: 50, publisherStock: 0, productionCost: 0, royaltyPct: 0, prices: { catalog: 20, general: 20, supplier: 16, yeshiva: 15, yeshivaGuest: 15 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_16', title: 'חוברת כעץ שתול - אמונה', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 140, threshold: 50, publisherStock: 0, productionCost: 0, royaltyPct: 0, prices: { catalog: 20, general: 20, supplier: 16, yeshiva: 15, yeshivaGuest: 15 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_17', title: 'שמיטה', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 350, threshold: 30, publisherStock: 0, productionCost: 0, royaltyPct: 0, prices: { catalog: 0, general: 0, supplier: 23, yeshiva: 23, yeshivaGuest: 23 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_18', title: 'חוברת כעץ שתול - סט', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 420, threshold: 30, publisherStock: 0, productionCost: 0, royaltyPct: 0, isSet: true, setComponents: ['book_14', 'book_15', 'book_16'], prices: { catalog: 0, general: 55, supplier: 0, yeshiva: 40, yeshivaGuest: 40 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
  { id: 'book_19', title: 'חוברת מעפר קומי', author: 'הוצאת ישיבת ירוחם', isbn: '', weightGr: 190, threshold: 40, publisherStock: 0, productionCost: 0, royaltyPct: 0, prices: { catalog: 0, general: 30, supplier: 0, yeshiva: 25, yeshivaGuest: 30 }, editions: [{ name: 'מהדורה 1', printRun: 0 }], breakdown: [], updatedAt: Date.now() },
];

const normalizeBookTitle = (str = '') =>
  String(str).replace(/[-–—״"'׳.,]/g, ' ').replace(/\s+/g, ' ').trim();

// זיהוי סדרת ספרים לצורך תיוג ויזואלי צבעוני
const getBookSeriesBadge = (title = '') => {
  const t = String(title || '');
  if (t.includes('ונהר יוצא מעדן')) return { label: 'ונהר יוצא מעדן', cls: 'bg-cyan-100 text-cyan-800 border-cyan-200', strip: 'border-r-4 border-r-cyan-500' };
  if (t.includes('להשקות את הגן')) return { label: 'להשקות את הגן', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200', strip: 'border-r-4 border-r-emerald-500' };
  if (t.includes('כעץ שתול')) return { label: 'כעץ שתול', cls: 'bg-amber-100 text-amber-800 border-amber-200', strip: 'border-r-4 border-r-amber-500' };
  if (t.includes('והתהלכתי')) return { label: 'והתהלכתי בתוככם', cls: 'bg-purple-100 text-purple-800 border-purple-200', strip: 'border-r-4 border-r-purple-500' };
  if (t.includes('מניטו')) return { label: 'משנת מניטו', cls: 'bg-indigo-100 text-indigo-800 border-indigo-200', strip: 'border-r-4 border-r-indigo-500' };
  if (t.includes('אותך אבקש')) return { label: 'ימי התשובה', cls: 'bg-rose-100 text-rose-800 border-rose-200', strip: 'border-r-4 border-r-rose-500' };
  return null;
};

// עיצוב כריכת ספר תלת-ממדית לפי סדרה לקופה המהירה
const getBook3DCoverStyle = (title = '') => {
  const t = String(title || '');
  if (t.includes('ונהר יוצא מעדן')) return { spine: 'from-cyan-700 to-cyan-900', accent: 'border-t-4 border-t-cyan-500', badge: 'bg-cyan-50 text-cyan-800' };
  if (t.includes('להשקות את הגן')) return { spine: 'from-emerald-700 to-emerald-900', accent: 'border-t-4 border-t-emerald-500', badge: 'bg-emerald-50 text-emerald-800' };
  if (t.includes('כעץ שתול')) return { spine: 'from-amber-600 to-amber-800', accent: 'border-t-4 border-t-amber-500', badge: 'bg-amber-50 text-amber-800' };
  if (t.includes('והתהלכתי')) return { spine: 'from-purple-700 to-purple-900', accent: 'border-t-4 border-t-purple-500', badge: 'bg-purple-50 text-purple-800' };
  if (t.includes('מניטו')) return { spine: 'from-indigo-700 to-indigo-900', accent: 'border-t-4 border-t-indigo-500', badge: 'bg-indigo-50 text-indigo-800' };
  if (t.includes('אותך אבקש')) return { spine: 'from-rose-700 to-rose-900', accent: 'border-t-4 border-t-rose-500', badge: 'bg-rose-50 text-rose-800' };
  return { spine: 'from-[#4B5320] to-[#2B3318]', accent: 'border-t-4 border-t-[#5c6628]', badge: 'bg-slate-100 text-slate-700' };
};

const findMatchingCatalogBook = (title = '') => {
  const norm = normalizeBookTitle(title);
  if (!norm) return null;
  const exact = initialInventory.find(b => normalizeBookTitle(b.title) === norm);
  if (exact) return exact;

  if (norm.includes('אותך אבקש')) return initialInventory.find(b => b.id === 'book_1');
  if (norm.includes('חגי תשרי')) return initialInventory.find(b => b.id === 'book_2');
  if (norm.includes('מועדי חורף')) return initialInventory.find(b => b.id === 'book_3');
  if (norm.includes('חגי האביב')) return initialInventory.find(b => b.id === 'book_4');
  if (norm.includes('ונהר יוצא מעדן') && norm.includes('סט')) return initialInventory.find(b => b.id === 'book_5');
  if (norm.includes('אכילה ומצוותיה')) return initialInventory.find(b => b.id === 'book_6');
  if (norm.includes('סנהדרין')) return initialInventory.find(b => b.id === 'book_7');
  if (norm.includes('סוכה')) return initialInventory.find(b => b.id === 'book_8');
  if (norm.includes('מניטו')) return initialInventory.find(b => b.id === 'book_9');
  if (norm.includes('והתהלכתי') && norm.includes('סט')) return initialInventory.find(b => b.id === 'book_12');
  if (norm.includes('והתהלכתי') && (norm.includes(' ב') || norm.endsWith('ב'))) return initialInventory.find(b => b.id === 'book_11');
  if (norm.includes('והתהלכתי')) return initialInventory.find(b => b.id === 'book_10');
  if (norm.includes('שובו אלי')) return initialInventory.find(b => b.id === 'book_13');
  if (norm.includes('כעץ שתול') && norm.includes('סט')) return initialInventory.find(b => b.id === 'book_18');
  if (norm.includes('כעץ שתול') && norm.includes('תפילה')) return initialInventory.find(b => b.id === 'book_14');
  if (norm.includes('כעץ שתול') && norm.includes('עיון')) return initialInventory.find(b => b.id === 'book_15');
  if (norm.includes('כעץ שתול') && norm.includes('אמונה')) return initialInventory.find(b => b.id === 'book_16');
  if (norm.includes('שמיטה')) return initialInventory.find(b => b.id === 'book_17');
  if (norm.includes('מעפר קומי')) return initialInventory.find(b => b.id === 'book_19');
  return null;
};

const getEffectiveBookPrices = (book) => {
  const catalogMatch = findMatchingCatalogBook(book?.title);
  const p = book?.prices || {};
  const general = Number(p.general || catalogMatch?.prices?.general || 0);
  const supplier = Number(p.supplier || catalogMatch?.prices?.supplier || 0);
  const hasExplicitGuest = p.yeshivaGuest !== undefined && p.yeshivaGuest !== null && Number(p.yeshivaGuest) > 0;

  const yeshiva = hasExplicitGuest
    ? Number(p.yeshiva || catalogMatch?.prices?.yeshiva || general)
    : Number(catalogMatch?.prices?.yeshiva ?? p.yeshiva ?? general);
  const yeshivaGuest = hasExplicitGuest
    ? Number(p.yeshivaGuest)
    : Number(catalogMatch?.prices?.yeshivaGuest ?? p.yeshiva ?? general);

  return { general, supplier, yeshiva, yeshivaGuest };
};

// חישוב משקל משוער של ספר על בסיס מספר עמודים, סוג כריכה, פורמט וסוג נייר
const calculateWeightFromPagesGr = ({
  pages = 0,
  paperGsm = 90,
  bindingType = 'hard', // 'hard' | 'soft' | 'booklet'
  formatSize = 'standard' // 'compact' | 'standard' | 'large'
} = {}) => {
  const numPages = Math.max(0, Number(pages || 0));
  if (numPages <= 0) return 0;
  // שטח דף משוער במ"ר לפי פורמט: כיס ~0.019 מ"ר, רגיל (17x24) ~0.041 מ"ר, אלבומי/גדול ~0.062 מ"ר
  const sheetAreaSqM = formatSize === 'compact' ? 0.022 : formatSize === 'large' ? 0.062 : 0.0408;
  const sheetsCount = numPages / 2;
  const gsm = Math.max(60, Number(paperGsm || 90));
  const paperWeightGr = sheetsCount * sheetAreaSqM * gsm;
  const coverWeightGr = bindingType === 'booklet' ? 22 : bindingType === 'soft' ? 52 : (formatSize === 'large' ? 280 : 210);
  return Math.round(paperWeightGr + coverWeightGr);
};

// הערכת משקל בגרם לספר, חוברת, לפי עמודים או סט
const getBookEstimatedWeightGr = (book, inv = initialInventory) => {
  if (!book) return 650;
  if (Number(book.weightGr) > 0) return Number(book.weightGr);
  const catalogMatch = findMatchingCatalogBook(book.title);
  if (catalogMatch && Number(catalogMatch.weightGr) > 0) return Number(catalogMatch.weightGr);
  if (Number(book.pages) > 0) {
    const tLower = String(book.title || '');
    const binding = tLower.includes('חוברת') ? 'booklet' : 'hard';
    return calculateWeightFromPagesGr({ pages: Number(book.pages), bindingType: binding });
  }

  const compIds = Array.isArray(book.setComponents) ? book.setComponents.filter(Boolean) : [];
  if (compIds.length > 0 && Array.isArray(inv)) {
    const sumComp = compIds.reduce((sum, cid) => {
      const comp = inv.find(b => b.id === cid);
      if (!comp) return sum + 650;
      return sum + (Number(comp.weightGr) > 0 ? Number(comp.weightGr) : getBookEstimatedWeightGr(comp, []));
    }, 0);
    if (sumComp > 0) return sumComp;
  }

  const t = String(book.title || '');
  if (t.includes('חוברת') && t.includes('סט')) return 450;
  if (t.includes('חוברת')) return 160;
  if (t.includes('סט') || book.isSet) return 1800;
  if (t.includes('שמיטה')) return 350;
  return 650;
};

const CUSTOMER_INTEREST_TAGS = [
  'חובב מניטו',
  'סדרת מועדים',
  'להשקות את הגן',
  'תורם',
  'ישיבה',
  'כעץ שתול',
  'והתהלכתי בתוככם'
];

// זיהוי ספרים עונתיים לחגים, שבוע הספר וסוף זמן
const isSeasonalTitle = (title = '') => {
  const t = String(title || '');
  return (
    t.includes('אותך אבקש') ||
    t.includes('ונהר יוצא מעדן') ||
    t.includes('חגי תשרי') ||
    t.includes('חגי האביב') ||
    t.includes('מועדי חורף') ||
    t.includes('סוכה') ||
    t.includes('מניטו')
  );
};

// מנתח חלון הזדמנות מפורט לפי לוח השנה העברי (מועדים, חגים ושבת בוגרים)
const getHebrewOpportunityWindow = (refDate = new Date()) => {
  try {
    const heFmt = new Intl.DateTimeFormat('he-IL-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }).format(refDate);
    const enParts = new Intl.DateTimeFormat('en-u-ca-hebrew', { month: 'long', day: 'numeric' }).formatToParts(refDate);
    const hebrewMonth = enParts.find(p => p.type === 'month')?.value || '';
    const hebrewDay = Number(enParts.find(p => p.type === 'day')?.value || 1);
    const dow = refDate.getDay(); // 0 Sun .. 6 Sat

    if (hebrewMonth === 'Elul' || (hebrewMonth === 'Tishrei' && hebrewDay <= 22)) {
      return {
        id: 'tishrei',
        active: true,
        urgency: 'high',
        hebrewDateText: heFmt,
        title: 'חלון הזדמנות: תקופת אלול וחגי תשרי',
        subtitle: 'ביקוש שיא לספרי מוסר, תשובה, ימים נוראים, סוכות וערכות מתנה לקהילות',
        recommendedKeywords: ['אותך אבקש', 'חגי תשרי', 'ונהר יוצא מעדן', 'סוכה', 'תשובה', 'מניטו'],
        campaignTemplate: 'לקראת ימי אלול וחגי תשרי הקרבים, הוצאת ספרי ישיבת ירוחם פתחה במבצע היערכות לקהילות ובוגרים על סדרת "אותך אבקש", ספרי החגים והמועדים. הזמנות עד כ"ה אלול מגיעות במשלוח מרוכז לפני החג!'
      };
    }
    if (hebrewMonth === 'Cheshvan' && hebrewDay >= 15 || (hebrewMonth === 'Kislev' && hebrewDay <= 29)) {
      return {
        id: 'chanukah',
        active: true,
        urgency: 'medium',
        hebrewDateText: heFmt,
        title: 'חלון הזדמנות: ימי כסלו, חנוכה והחורף',
        subtitle: 'זמן אידאלי לקמפיין בזק לספרי חנוכה, מועדי חורף, שבתות ארגון ומשלוחים לחיילים ולבוגרים',
        recommendedKeywords: ['מועדי חורף', 'חנוכה', 'להשקות את הגן', 'כעץ שתול', 'מניטו'],
        campaignTemplate: 'שלום וברכה! לקראת ימי החנוכה ומפגשי חורף בקהילות, הכנו מארז מיוחד מהוצאת ספרי ישיבת ירוחם (כולל מועדי חורף וכעץ שתול) במחירי מועדון לבוגרים וחברים.'
      };
    }
    if (hebrewMonth === 'Adar' || hebrewMonth === 'Adar I' || hebrewMonth === 'Adar II' || (hebrewMonth === 'Nisan' && hebrewDay <= 21)) {
      return {
        id: 'pesach',
        active: true,
        urgency: 'high',
        hebrewDateText: heFmt,
        title: 'חלון הזדמנות: פורים ופסח (חגי האביב)',
        subtitle: 'פתיחת הרשמה למשלוחי פורים והגדות / ספרי ניסן לפני סגירת קווי החלוקה',
        recommendedKeywords: ['חגי האביב', 'פסח', 'הגדה', 'מניטו', 'ונהר יוצא מעדן'],
        campaignTemplate: 'לקראת חודש ניסן וחג הפסח, נפתחה ההזמנה המוקדמת לספרי חגי האביב והמועדים מבית הוצאת ישיבת ירוחם — למשלוח אישי או לארגז קהילתי בבית הכנסת.'
      };
    }
    if (hebrewMonth === 'Iyar' || hebrewMonth === 'Sivan') {
      return {
        id: 'shavuot_bookweek',
        active: true,
        urgency: 'medium',
        hebrewDateText: heFmt,
        title: 'חלון הזדמנות: מתן תורה ושבוע הספר העברי',
        subtitle: 'תקופת מבצעי שבוע הספר, חתני בר מצווה/אירוסין וסוף זמן',
        recommendedKeywords: ['להשקות את הגן', 'כעץ שתול', 'והתהלכתי', 'סט'],
        campaignTemplate: 'לכבוד חג מתן תורה ושבוע הספר העברי — הטבה מיוחדת על סטי הישיבה המובילים ומארזי מתנה מהודרים מישיבת ירוחם!'
      };
    }
    // ברירת מחדל שוטפת: לקראת שבת בוגרים / ראש חודש / חידוש מלאי
    return {
      id: 'bogrim_routine',
      active: dow >= 3 || hebrewDay >= 25,
      urgency: 'normal',
      hebrewDateText: heFmt,
      title: dow >= 3 ? 'חלון סוף שבוע: קמפיין בזק לשבת בוגרים ובתי כנסת' : 'חלון שוטף: הזדמנות הפצה לקהילות ובוגרים',
      subtitle: 'הצעת הפצה ממוקדת לוועדי קהילות, חנויות סמוכות וגיוס מנויים חדשים',
      recommendedKeywords: ['להשקות את הגן', 'כעץ שתול', 'והתהלכתי', 'מניטו'],
      campaignTemplate: 'שלום לחברי ובוגרי הישיבה! לקראת השבת הקרובה ניתן להזמין ספרי עיון ומועדים מהוצאת ישיבת ירוחם ישירות בדוכן ובמשלוח לקהילות.'
    };
  } catch {
    return {
      id: 'default',
      active: true,
      urgency: 'normal',
      hebrewDateText: new Date().toLocaleDateString('he-IL'),
      title: 'חלון הפצה וקמפיין בזק להוצאה',
      subtitle: 'סקירת כותרים מומלצים לשיווק לקראת המועד הקרוב',
      recommendedKeywords: ['מניטו', 'להשקות את הגן'],
      campaignTemplate: 'מבצע בזק מיוחד בהוצאת ספרי ישיבת ירוחם — היכנסו לקטלוג!'
    };
  }
};

// זיהוי אוטומטי של חלון עונה בוערת (כ-30 יום לפני חגים עיקריים / שבוע הספר)
const detectAutoPeakSeason = () => {
  try {
    const hebrewMonth = new Intl.DateTimeFormat('en-u-ca-hebrew', { month: 'long' }).format(new Date());
    if (['Elul', 'Tishrei', 'Kislev', 'Adar', 'Adar I', 'Adar II', 'Nisan', 'Iyar', 'Sivan'].includes(hebrewMonth)) {
      return {
        active: true,
        label: hebrewMonth === 'Elul' || hebrewMonth === 'Tishrei'
          ? 'תקופת אלול וחגי תשרי'
          : hebrewMonth === 'Kislev'
            ? 'תקופת חנוכה ומועדי חורף'
            : (hebrewMonth === 'Adar' || hebrewMonth === 'Adar I' || hebrewMonth === 'Adar II' || hebrewMonth === 'Nisan')
              ? 'תקופת פורים ופסח'
              : 'תקופת שבוע הספר ומתן תורה'
      };
    }
  } catch {}
  return { active: false, label: '' };
};

const KANBAN_COLUMNS = [
  { id: 'planned', title: 'בתכנון', color: 'bg-slate-100 border-slate-200', badge: 'bg-slate-200 text-slate-700' },
  { id: 'editing', title: 'עריכה והגהה', color: 'bg-blue-50/70 border-blue-200', badge: 'bg-blue-100 text-blue-700' },
  { id: 'design', title: 'עימוד ועיצוב', color: 'bg-purple-50/70 border-purple-200', badge: 'bg-purple-100 text-purple-700' },
  { id: 'printing', title: 'בדפוס', color: 'bg-amber-50/70 border-amber-200', badge: 'bg-amber-100 text-amber-800' },
  { id: 'done', title: 'הושלם', color: 'bg-emerald-50/70 border-emerald-200', badge: 'bg-emerald-100 text-emerald-700' },
];

const initialUsers = [
  { id: 'user_admin', username: 'admin', password: '1234', name: 'מנהל ההוצאה', role: 'admin', createdAt: Date.now() }
];

const emptyBookForm = {
  title: '',
  author: 'הוצאת ישיבת ירוחם',
  isbn: '',
  weightGr: 650,
  pages: 0,
  threshold: 30,
  publisherStock: 0,
  productionCost: 0,
  royaltyPct: 0,
  isSet: false,
  setComponents: [],
  prices: { catalog: 0, general: 0, supplier: 0, yeshiva: 0, yeshivaGuest: 0 },
  editions: [{ name: 'מהדורה 1', printRun: 0 }],
  breakdown: []
};

const emptySupplierForm = {
  name: '',
  contact: '',
  phone: '',
  email: '',
  address: '',
  notes: ''
};

const defaultDashboardAdjustments = {
  extraCopies: 0,
  extraWarehouseCopies: 0,
  extraSuppliersCopies: 0,
  extraRetailValue: 0,
  extraProductionValue: 0,
  extraStoreRevenue: 0,
  extraSupplierRevenue: 0,
  extraPosRevenue: 0,
  extraOpenDebt: 0
};

const loadLocal = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const formatWhatsAppPhone = (rawPhone) => {
  if (!rawPhone) return '';
  let digits = String(rawPhone).replace(/\D/g, '');
  if (digits.startsWith('0')) digits = '972' + digits.slice(1);
  if (digits.length < 9) return '';
  return digits;
};

export default function App() {
  // --- Navigation & Auth State (ברירת מחדל: דאשבורד) ---
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('yhy_erp_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('yhy_erp_theme', darkMode ? 'dark' : 'light');
    } catch {}
  }, [darkMode]);

  // --- Users & Session State ---
  const [usersList, setUsersList] = useState(() => {
    const saved = loadLocal('yhy_erp_users', initialUsers);
    return Array.isArray(saved) && saved.length > 0 ? saved : initialUsers;
  });
  const [currentUser, setCurrentUser] = useState(() => loadLocal('yhy_erp_session', null));
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [newUserForm, setNewUserForm] = useState({ name: '', username: '', password: '', email: '', phone: '', role: 'viewer' });
  const [editingUser, setEditingUser] = useState(null);

  const userRole = currentUser?.role || 'viewer';
  const currentUserName = currentUser?.name || 'אורח';

  // --- Core Data States ---
  const [inventoryList, setInventoryList] = useState(() => loadLocal('yhy_erp_inventory', initialInventory));
  const [suppliersList, setSuppliersList] = useState(() => loadLocal('yhy_erp_suppliers', []));
  const [tasksList, setTasksList] = useState(() => loadLocal('yhy_erp_tasks', []));
  const [ordersList, setOrdersList] = useState(() => loadLocal('yhy_erp_orders', []));
  const [notesList, setNotesList] = useState(() => loadLocal('yhy_erp_notes', []));
  const [supplierLogs, setSupplierLogs] = useState(() => loadLocal('yhy_erp_supplier_logs', []));
  const [giftLogs, setGiftLogs] = useState(() => loadLocal('yhy_erp_gift_logs', []));
  const [posSales, setPosSales] = useState(() => loadLocal('yhy_erp_pos_sales', []));
  const [printQuotes, setPrintQuotes] = useState(() => loadLocal('yhy_erp_print_quotes', []));
  const [campaignsList, setCampaignsList] = useState(() => loadLocal('yhy_erp_campaigns', []));
  const [prCopies, setPrCopies] = useState(() => loadLocal('yhy_erp_pr_copies', []));
  const [customersList, setCustomersList] = useState(() => loadLocal('yhy_erp_customers', []));
  const [auditLogs, setAuditLogs] = useState(() => loadLocal('yhy_erp_audit_logs', []));
  const [waitlist, setWaitlist] = useState(() => loadLocal('yhy_erp_waitlist', []));
  const [subscribersList, setSubscribersList] = useState(() => loadLocal('yhy_erp_subscribers', []));
  const [internalLoans, setInternalLoans] = useState(() => loadLocal('yhy_erp_internal_loans', []));
  const [vouchersList, setVouchersList] = useState(() => loadLocal('yhy_erp_vouchers', []));
  const [dedicationsList, setDedicationsList] = useState(() => loadLocal('yhy_erp_dedications', []));
  const [dedicationTargets, setDedicationTargets] = useState(() => loadLocal('yhy_erp_dedication_targets', {}));
  const [communityBoxes, setCommunityBoxes] = useState(() => loadLocal('yhy_erp_community_boxes', []));

  // --- התאמות ידניות לדאשבורד ---
  const [dashboardAdjustments, setDashboardAdjustments] = useState(() =>
    loadLocal('yhy_erp_dashboard_adj', defaultDashboardAdjustments)
  );
  const [isDashboardEditOpen, setIsDashboardEditOpen] = useState(false);

  // --- Toast & Confirm Dialog ---
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  // --- Inventory & Gifts UI States ---
  const [searchQuery, setSearchQuery] = useState('');
  const [inventorySort, setInventorySort] = useState('alphabetical');
  const [inventoryFilterChip, setInventoryFilterChip] = useState('all'); // 'all' | 'low' | 'sets' | 'nahar' | 'gan' | 'etza' | 'booklets'
  const [isWarehouseMode, setIsWarehouseMode] = useState(false);
  const [warehouseBoxSize, setWarehouseBoxSize] = useState(20);
  const [isAddBookModalOpen, setIsAddBookModalOpen] = useState(false);
  const [newBookForm, setNewBookForm] = useState(emptyBookForm);
  const [editingBook, setEditingBook] = useState(null);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [isGiftHistoryOpen, setIsGiftHistoryOpen] = useState(false);
  const [giftForm, setGiftForm] = useState({ bookId: '', quantity: 1, recipient: '', category: 'תורם', notes: '' });
  const [isPrintReceiptModalOpen, setIsPrintReceiptModalOpen] = useState(false);
  const [printReceiptForm, setPrintReceiptForm] = useState({ bookId: '', quantity: 500, totalCost: '', editionName: '', notes: '' });

  // --- Suppliers, Orders, Consignment, Quick Calc & Smart Text Parser States ---
  const [supplierSearch, setSupplierSearch] = useState('');
  const [supplierSort, setSupplierSort] = useState('alphabetical');
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [supplierForm, setSupplierForm] = useState(emptySupplierForm);

  // עריכת מלאי אצל ספק ספציפי
  const [viewingSupplierStock, setViewingSupplierStock] = useState(null);
  const [supplierStockDraft, setSupplierStockDraft] = useState({});
  const [newBookForSupplier, setNewBookForSupplier] = useState({ bookId: '', amount: 10 });

  // הפקת הזמנה לספק (כולל עריכת מחיר לכל ספר)
  const [isSupplierInvoiceModalOpen, setIsSupplierInvoiceModalOpen] = useState(false);
  const [invoiceSupplier, setInvoiceSupplier] = useState(null);
  const [invoiceItems, setInvoiceItems] = useState([{ bookId: '', quantity: 10, customPrice: 0 }]);
  const [deductFromWarehouse, setDeductFromWarehouse] = useState(true);
  const [invoiceNotes, setInvoiceNotes] = useState('');

  // מחשבון קניית ספרים מהיר (ללא הזמנה — כולל עריכת מחיר לכל ספר)
  const [isPurchaseCalcOpen, setIsPurchaseCalcOpen] = useState(false);
  const [calcPriceTier, setCalcPriceTier] = useState('supplier');
  const [calcDiscountPct, setCalcDiscountPct] = useState(0);
  const [calcItems, setCalcItems] = useState([{ bookId: '', quantity: 10, customPrice: '' }]);

  // קליטת הזמנה וקבלה אוטומטית מהודעת טקסט של ספק
  const [isParseOrderModalOpen, setIsParseOrderModalOpen] = useState(false);
  const [rawOrderMessage, setRawOrderMessage] = useState('');
  const [parsedSupplierName, setParsedSupplierName] = useState('');
  const [parsedItems, setParsedItems] = useState([]);
  const [parsedDeductWarehouse, setParsedDeductWarehouse] = useState(true);
  const [parsedMarkAsPaid, setParsedMarkAsPaid] = useState(true);

  // קונסיגנציה והיסטוריה
  const [isConsignmentModalOpen, setIsConsignmentModalOpen] = useState(false);
  const [consignmentSupplier, setConsignmentSupplier] = useState(null);
  const [consignmentForm, setConsignmentForm] = useState({ type: 'sale', bookId: '', quantity: 1, unitPrice: 0, notes: '' });
  const [isSupplierHistoryModalOpen, setIsSupplierHistoryModalOpen] = useState(false);
  const [selectedSupplierForHistory, setSelectedSupplierForHistory] = useState(null);
  const [partialPayInputs, setPartialPayInputs] = useState({});

  // --- Orders & POS UI States ---
  const [ordersSubTab, setOrdersSubTab] = useState('pending');
  const [isPickingListOpen, setIsPickingListOpen] = useState(false);
  const [pickedBookIds, setPickedBookIds] = useState({});
  const [posPriceMode, setPosPriceMode] = useState('yeshiva');
  const [posSearch, setPosSearch] = useState('');
  const [posCart, setPosCart] = useState([]);
  const [posDiscountType, setPosDiscountType] = useState('pct'); // 'pct' | 'fixed'
  const [posDiscountValue, setPosDiscountValue] = useState(0);
  const [posPaymentMethod, setPosPaymentMethod] = useState('מזומן');
  const [posBuyerNote, setPosBuyerNote] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // --- Production, Break-Even & Print Quotes UI States ---
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [newTaskForm, setNewTaskForm] = useState({ title: '', author: '', status: 'planned', notes: '' });
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskInvoiceForm, setTaskInvoiceForm] = useState({ description: '', amount: '' });
  const [isBreakEvenModalOpen, setIsBreakEvenModalOpen] = useState(false);
  const [breakEvenForm, setBreakEvenForm] = useState({ bookTitle: '', totalCost: 15000, printRun: 1000, sellPrice: 60 });
  const [selectedQuoteProject, setSelectedQuoteProject] = useState('ALL');
  const [isAddQuoteModalOpen, setIsAddQuoteModalOpen] = useState(false);
  const [quoteForm, setQuoteForm] = useState({
    projectTitle: '',
    printerName: '',
    copies: 1000,
    totalPrice: '',
    includesVat: true,
    pages: '',
    coverType: 'כריכה קשה',
    paperType: '',
    deliveryDays: '',
    notes: '',
    fileName: '',
    fileType: '',
    fileData: ''
  });
  const [previewQuoteDoc, setPreviewQuoteDoc] = useState(null);

  // --- Marketing, Notes, Catalog & Print UI States ---
  const [newCampaignForm, setNewCampaignForm] = useState({ name: '', budget: '', spent: '', channel: 'וואטסאפ / בוגרים' });
  const [newPrForm, setNewPrForm] = useState({ bookTitle: '', recipient: '', role: 'מבקר / עיתונאי' });
  const [newNoteText, setNewNoteText] = useState('');
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [catalogPriceTier, setCatalogPriceTier] = useState('general');
  const [catalogOnlyInStock, setCatalogOnlyInStock] = useState(false);
  const [printDoc, setPrintDoc] = useState(null);

  // --- Command Palette & Transition Polish States ---
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [isTabTransitioning, setIsTabTransitioning] = useState(false);
  const [webhookCheckState, setWebhookCheckState] = useState({ loading: false, status: null, message: '' });
  const [sendingTestOrder, setSendingTestOrder] = useState(false);

  // --- Notifications, Date Filter, CRM & Audit States ---
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [dashboardDatePreset, setDashboardDatePreset] = useState('all'); // 'all' | 'month' | '30d' | 'custom'
  const [dashboardDateFrom, setDashboardDateFrom] = useState('');
  const [dashboardDateTo, setDashboardDateTo] = useState('');
  const [isCustomersModalOpen, setIsCustomersModalOpen] = useState(false);
  const [customerForm, setCustomerForm] = useState({ name: '', phone: '', address: '', category: 'בוגר ישיבה', notes: '', interestTags: [] });
  const [customInterestTagDraft, setCustomInterestTagDraft] = useState('');
  const [selectedPosCustomerId, setSelectedPosCustomerId] = useState('');
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);

  // --- רשימת המתנה (Waitlist), פוסטר מחירים, מחולל השקה, דף חשבון ספק, מנויים וסימולטור הדפסה ---
  const [waitlistModalBook, setWaitlistModalBook] = useState(null);
  const [waitlistForm, setWaitlistForm] = useState({ customerName: '', phone: '', quantity: 1, notes: '' });
  const [restockWaitlistAlert, setRestockWaitlistAlert] = useState(null);
  const [isPosterModalOpen, setIsPosterModalOpen] = useState(false);
  const [posterSelectedBookIds, setPosterSelectedBookIds] = useState([]);
  const [posterTitle, setPosterTitle] = useState('מחירון דוכן הספרים — הוצאת ישיבת ירוחם');
  const [launchBookId, setLaunchBookId] = useState('');
  const [launchTagFilter, setLaunchTagFilter] = useState('ALL');
  const [launchCatFilter, setLaunchCatFilter] = useState('ALL');
  const [launchCustomNote, setLaunchCustomNote] = useState('');
  const [supplierStatementTarget, setSupplierStatementTarget] = useState(null);
  const [supplierStatementMonth, setSupplierStatementMonth] = useState('ALL');
  const [subscriberForm, setSubscriberForm] = useState({ name: '', phone: '', address: '', planType: 'מנוי שנתי — כל ספר חדש', monthlyAmount: 50, status: 'active', notes: '' });
  const [editingSubscriber, setEditingSubscriber] = useState(null);
  const [dispatchBookId, setDispatchBookId] = useState('');
  const [dispatchSentIds, setDispatchSentIds] = useState({});
  const [isPrintPlannerOpen, setIsPrintPlannerOpen] = useState(false);
  const [printPlannerBookId, setPrintPlannerBookId] = useState('');
  const [printPlannerDailyPace, setPrintPlannerDailyPace] = useState('');
  const [printPlannerTargetMonths, setPrintPlannerTargetMonths] = useState(12);
  const [printPlannerLeadDays, setPrintPlannerLeadDays] = useState(21);

  // --- עונה בוערת, תחקור מדדים (Drill-Down), השאלות בישיבה וקישור תשלום מהיר ---
  const [peakSeasonMode, setPeakSeasonMode] = useState(() => loadLocal('yhy_erp_peak_season', false));
  const [kpiDrilldownModal, setKpiDrilldownModal] = useState(null); // 'copies' | 'valuation' | 'revenue' | 'debt' | null
  const [kpiRevenueTab, setKpiRevenueTab] = useState('summary'); // 'summary' | 'pos' | 'web' | 'suppliers'
  const [internalLoanForm, setInternalLoanForm] = useState({
    borrowerName: '',
    roleOrDept: 'ר"מ בישיבה',
    bookId: '',
    quantity: 1,
    loanDate: new Date().toISOString().slice(0, 10),
    returnDueDate: '',
    notes: ''
  });
  const [internalLoanFilter, setInternalLoanFilter] = useState('loaned'); // 'loaned' | 'returned' | 'all'
  const [isQuickPayLinkOpen, setIsQuickPayLinkOpen] = useState(false);
  const [quickPayItems, setQuickPayItems] = useState([{ bookId: 'book_1', qty: 1 }]);
  const [quickPayDiscountType, setQuickPayDiscountType] = useState('pct'); // 'pct' | 'fixed'
  const [quickPayDiscountValue, setQuickPayDiscountValue] = useState(15);
  const [quickPayBuyerName, setQuickPayBuyerName] = useState('');
  const [quickPayBuyerPhone, setQuickPayBuyerPhone] = useState('');
  const [quickPayNotes, setQuickPayNotes] = useState('');

  // --- Advanced Suite States (Sets, Barcode Scanner, QR Payment, Daily Summary, Royalties) ---
  const [autoDecomposeSets, setAutoDecomposeSets] = useState(() => loadLocal('yhy_erp_decompose_sets', true));
  const DEFAULT_PAYBOX_LINK = 'https://links.payboxapp.com/MnccydNGLUb';
  const DEFAULT_CREDIT_BIT_LINK = 'https://donation.asakimerp.com/Campaing/?CampaingID=50936';
  const [paymentLinks, setPaymentLinks] = useState(() =>
    loadLocal('yhy_erp_payment_links', {
      paybox: DEFAULT_PAYBOX_LINK,
      creditBit: DEFAULT_CREDIT_BIT_LINK
    })
  );
  const [selectedPaymentChannel, setSelectedPaymentChannel] = useState('creditBit'); // 'creditBit' | 'paybox'
  const [paymentModalData, setPaymentModalData] = useState(null);
  const [isDailyReportOpen, setIsDailyReportOpen] = useState(false);
  const [isRoyaltiesModalOpen, setIsRoyaltiesModalOpen] = useState(false);
  const [scannerTarget, setScannerTarget] = useState(null); // 'pos' | 'inventory' | null
  const [manualBarcodeInput, setManualBarcodeInput] = useState('');
  const [scannerError, setScannerError] = useState('');
  const [unmatchedScanCode, setUnmatchedScanCode] = useState('');
  const [linkBarcodeBookId, setLinkBarcodeBookId] = useState('');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [scanSuccessFlash, setScanSuccessFlash] = useState(false);
  const videoRef = useRef(null);
  const scannerTrackRef = useRef(null);

  // --- כרטסת ספר 360°, חתימה דיגיטלית, צלילי קופה ומצב קיוסק ---
  const [drawerBook360, setDrawerBook360] = useState(null);
  const [isKioskMode, setIsKioskMode] = useState(false);
  const [isKioskUnlockOpen, setIsKioskUnlockOpen] = useState(false);
  const [kioskUnlockPass, setKioskUnlockPass] = useState('');
  const [posSoundEnabled, setPosSoundEnabled] = useState(() => loadLocal('yhy_erp_pos_sound', true));
  const [signatureModalTarget, setSignatureModalTarget] = useState(null); // { recipient, onSave }
  const signatureCanvasRef = useRef(null);
  const isDrawingSigRef = useRef(false);

  // --- פיצ'רי על חדשים: עוזר AI קולי, סימולטור רווחים, מפת חום, ספירה עיוורת, מובילים, מצב מיקוד וקבלה ---
  const [isZenFocusMode, setIsZenFocusMode] = useState(false);
  const [lastPosSaleReceipt, setLastPosSaleReceipt] = useState(null);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [aiQueryText, setAiQueryText] = useState('');
  const [headerAiQuery, setHeaderAiQuery] = useState('');
  const [aiHistory, setAiHistory] = useState([
    { role: 'bot', text: 'שלום! אני העוזר החכם של הוצאת ישיבת ירוחם. אפשר לשאול אותי למשל: "כמה עותקים של מניטו יש במלאי?", "המלץ אילו ספרים להדפיס עכשיו", או לתת פקודה כמו "תוסיף 30 עותקים של אותך אבקש למחסן".' }
  ]);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceMicError, setVoiceMicError] = useState('');
  const [waveformLevels, setWaveformLevels] = useState([20, 35, 50, 28, 60, 42, 24, 48, 32, 54, 22, 38]);
  const speechRecRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioStreamRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const waveformTimerRef = useRef(null);
  const liveTranscriptRef = useRef('');

  // סימולטור "מה אם?" (What-If)
  const [isWhatIfOpen, setIsWhatIfOpen] = useState(false);
  const [whatIfBookId, setWhatIfBookId] = useState('');
  const [whatIfPriceDelta, setWhatIfPriceDelta] = useState(5);
  const [whatIfExtraUnits, setWhatIfExtraUnits] = useState(250);
  const [whatIfDiscountPct, setWhatIfDiscountPct] = useState(0);

  // ספירת מלאי עיוורת (Blind Audit)
  const [isBlindAuditOpen, setIsBlindAuditOpen] = useState(false);
  const [blindCounts, setBlindCounts] = useState({});
  const [blindAuditSubmitted, setBlindAuditSubmitted] = useState(false);

  // כרטיס ביקור וקטלוג דיגיטלי חיצוני (QR Public Card)
  const [isPublicCardOpen, setIsPublicCardOpen] = useState(false);
  const [publicCardTier, setPublicCardTier] = useState('general'); // 'general' | 'yeshiva' | 'supplier'
  const [publicCardOverrides, setPublicCardOverrides] = useState({});

  // --- פיצ'רים חדשים: מפת חנויות ארצית, מצב יריד/שבת בוגרים, מחשבון ארגזים ותפריט כלים ---
  const [isStoreLocatorOpen, setIsStoreLocatorOpen] = useState(false);
  const [locatorBookId, setLocatorBookId] = useState('');
  const [locatorRegion, setLocatorRegion] = useState('ALL');
  const [activeEventName, setActiveEventName] = useState(() => loadLocal('yhy_erp_active_event', ''));
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [eventInputDraft, setEventInputDraft] = useState('');
  const [isBoxCalcOpen, setIsBoxCalcOpen] = useState(false);
  const [boxCalcMode, setBoxCalcMode] = useState('exact'); // 'exact' | 'quick'
  const [boxCalcItems, setBoxCalcItems] = useState([{ bookId: 'book_1', qty: 10 }]);
  const [boxTareWeightGr, setBoxTareWeightGr] = useState(450);
  const [boxMaxWeightKg, setBoxMaxWeightKg] = useState(15);
  const [boxCalcBooksCount, setBoxCalcBooksCount] = useState(45);
  const [boxCalcCapacity, setBoxCalcCapacity] = useState(20);
  const [boxCalcAvgWeightGr, setBoxCalcAvgWeightGr] = useState(650);
  const [boxCalcPages, setBoxCalcPages] = useState(320);
  const [boxCalcPaperGsm, setBoxCalcPaperGsm] = useState(90);
  const [boxCalcBinding, setBoxCalcBinding] = useState('hard'); // 'hard' | 'soft' | 'booklet'
  const [boxCalcFormat, setBoxCalcFormat] = useState('standard'); // 'compact' | 'standard' | 'large'
  const [boxCalcPageQty, setBoxCalcPageQty] = useState(25);
  const [boxCalcApplyBookId, setBoxCalcApplyBookId] = useState('');
  const [isMoreToolsOpen, setIsMoreToolsOpen] = useState(false);

  // --- שוברי מתנה / זיכוי דיגיטלי אישי (Gift Vouchers) ---
  const [isVouchersModalOpen, setIsVouchersModalOpen] = useState(false);
  const [voucherForm, setVoucherForm] = useState({ recipientName: '', recipientPhone: '', amount: 150, message: '', notes: '' });
  const [posVoucherCodeInput, setPosVoucherCodeInput] = useState('');
  const [appliedPosVoucher, setAppliedPosVoucher] = useState(null);

  // --- יעדי גיוס והקדשות למהדורות חדשות ---
  const [isDedicationsModalOpen, setIsDedicationsModalOpen] = useState(false);
  const [dedicationForm, setDedicationForm] = useState({ projectKey: 'general', bookTitle: '', donorName: '', donorPhone: '', amount: 500, dedicationType: 'לעילוי נשמת', dedicationText: '', paid: true });

  // --- ארגזי ספרים לקהילות ובתי כנסת (Community Book-Box) ---
  const [communityBoxForm, setCommunityBoxForm] = useState({ ambassadorName: '', communityName: '', city: '', phone: '', seasonLabel: 'שבת בוגרים / חגים', deductFromWarehouse: true, items: [{ bookId: '', qty: 10 }] });
  const [closingBoxTarget, setClosingBoxTarget] = useState(null);
  const [closingBoxReturns, setClosingBoxReturns] = useState({});
  const [closingBoxPaymentMethod, setClosingBoxPaymentMethod] = useState('ביט');

  // --- ספירה קולית רציפה במחסן ---
  const [isContinuousVoiceCountOpen, setIsContinuousVoiceCountOpen] = useState(false);
  const [voiceCountListening, setVoiceCountListening] = useState(false);
  const [voiceCountTranscript, setVoiceCountTranscript] = useState('');
  const [voiceCountQueue, setVoiceCountQueue] = useState([]);
  const [voiceCountMode, setVoiceCountMode] = useState('set'); // 'set' | 'add'
  const voiceCountRecRef = useRef(null);

  // --- מפת חום גיאוגרפית וקמפיין בזק עברי ---
  const [isGeoHeatmapOpen, setIsGeoHeatmapOpen] = useState(false);
  const [geoSelectedRegion, setGeoSelectedRegion] = useState('ALL');
  const [flashCampaignModal, setFlashCampaignModal] = useState(null);

  // --- Master-Detail Split View & Navigation States ---
  const [selectedInspectorBookId, setSelectedInspectorBookId] = useState(null);
  const [selectedInspectorOrderId, setSelectedInspectorOrderId] = useState(null);
  const [selectedInspectorSupplierId, setSelectedInspectorSupplierId] = useState(null);
  const [inventoryViewMode, setInventoryViewMode] = useState('table'); // 'table' | 'bookshelf'
  const [isAllScreensMenuOpen, setIsAllScreensMenuOpen] = useState(false);

  // --- פיצ'רי על נוספים: מצב גופן מוגדל (א+), מחולל חבילות מתנה לחתנים/בוגרים, תגיות מדף ומצגת הנהלה ---
  const [isLargeFontMode, setIsLargeFontMode] = useState(() => loadLocal('yhy_erp_large_font', false));
  const [isBundleBuilderOpen, setIsBundleBuilderOpen] = useState(false);
  const [bundleTitle, setBundleTitle] = useState('ערכת חתן מבית המדרש — ישיבת ירוחם');
  const [bundleRecipient, setBundleRecipient] = useState('');
  const [bundleDedication, setBundleDedication] = useState('בברכת בניין עדי עד ולימוד תורה מתוך שמחה');
  const [bundleSelectedBookIds, setBundleSelectedBookIds] = useState(['book_1', 'book_5']);
  const [bundleCustomPrice, setBundleCustomPrice] = useState(180);
  const [isBoardSummaryOpen, setIsBoardSummaryOpen] = useState(false);

  useEffect(() => {
    try { localStorage.setItem('yhy_erp_large_font', JSON.stringify(isLargeFontMode)); } catch {}
  }, [isLargeFontMode]);

  useEffect(() => {
    try { localStorage.setItem('yhy_erp_active_event', JSON.stringify(activeEventName)); } catch {}
  }, [activeEventName]);

  useEffect(() => {
    try { localStorage.setItem('yhy_erp_pos_sound', JSON.stringify(posSoundEnabled)); } catch {}
  }, [posSoundEnabled]);

  const playPosTone = (type = 'add') => {
    if (!posSoundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      if (type === 'sale') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now);
        osc.stop(now + 0.34);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(680, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.07);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.09);
      }
    } catch {}
  };

  useEffect(() => {
    try { localStorage.setItem('yhy_erp_decompose_sets', JSON.stringify(autoDecomposeSets)); } catch {}
  }, [autoDecomposeSets]);
  useEffect(() => {
    try { localStorage.setItem('yhy_erp_payment_links', JSON.stringify(paymentLinks)); } catch {}
  }, [paymentLinks]);

  // --- Auto-Backup System States ---
  const [autoBackupSettings, setAutoBackupSettings] = useState(() =>
    loadLocal('yhy_erp_autobackup_settings', {
      enabled: true,
      intervalMinutes: 30,
      maxSnapshots: 5
    })
  );
  const [autoSnapshots, setAutoSnapshots] = useState(() =>
    loadLocal('yhy_erp_auto_snapshots', [])
  );

  const latestDataRef = useRef({});
  latestDataRef.current = {
    inventory: inventoryList,
    suppliers: suppliersList,
    tasks: tasksList,
    orders: ordersList,
    notes: notesList,
    supplierLogs,
    giftLogs,
    posSales,
    printQuotes,
    campaigns: campaignsList,
    prCopies,
    waitlist,
    subscribers: subscribersList,
    internalLoans
  };

  useEffect(() => {
    setIsTabTransitioning(true);
    const t = setTimeout(() => setIsTabTransitioning(false), 360);
    return () => clearTimeout(t);
  }, [activeTab]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen(prev => !prev);
        setCommandQuery('');
      } else if (e.key === 'Escape') {
        setIsCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    try { localStorage.setItem('yhy_erp_autobackup_settings', JSON.stringify(autoBackupSettings)); } catch {}
  }, [autoBackupSettings]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(prev => (prev && prev.message === message ? null : prev));
    }, 3500);
  };

  // --- Firestore Helpers ---
  const getCollRef = (collName) => collection(db, 'erp', appId, collName);
  const getDocRef = (collName, docId) => doc(db, 'erp', appId, collName, docId);

  // --- Sync with Firebase ---
  useEffect(() => {
    if (!db) return;
    const handleDbError = (err) => {
      console.warn('Firestore listener warning:', err.message);
      setDbConnected(false);
    };
    const unsubs = [];
    try {
      unsubs.push(onSnapshot(getCollRef('inventory'), snap => {
        setDbConnected(true);
        if (!snap.empty) {
          setInventoryList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        }
      }, handleDbError));
      unsubs.push(onSnapshot(getCollRef('suppliers'), snap => setSuppliersList(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('tasks'), snap => setTasksList(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('orders'), snap => {
        const cleanOrders = [];
        snap.docs.forEach(d => {
          const data = d.data();
          const cName = String(data.customerName || '').trim();
          // סינון ומחיקה אוטומטית של הזמנות דמה חוזרות מ"ישראל ישראלי"
          if (cName.includes('ישראל ישראלי')) {
            try { deleteDoc(getDocRef('orders', d.id)); } catch {}
            return;
          }
          cleanOrders.push({ id: d.id, ...data });
        });
        setOrdersList(cleanOrders);
      }, handleDbError));
      unsubs.push(onSnapshot(getCollRef('notes'), snap => setNotesList(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('supplier_logs'), snap => setSupplierLogs(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('gift_logs'), snap => setGiftLogs(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('pos_sales'), snap => setPosSales(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('print_quotes'), snap => setPrintQuotes(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('campaigns'), snap => setCampaignsList(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('pr_copies'), snap => setPrCopies(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('customers'), snap => setCustomersList(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('audit_logs'), snap => setAuditLogs(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('waitlist'), snap => setWaitlist(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('subscribers'), snap => setSubscribersList(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('internal_loans'), snap => setInternalLoans(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('gift_vouchers'), snap => setVouchersList(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('editions_dedications'), snap => setDedicationsList(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getCollRef('community_boxes'), snap => setCommunityBoxes(snap.docs.map(d => ({ id: d.id, ...d.data() }))), handleDbError));
      unsubs.push(onSnapshot(getDocRef('settings', 'dedication_targets'), snap => {
        if (snap.exists()) setDedicationTargets(snap.data() || {});
      }, handleDbError));
      unsubs.push(onSnapshot(getDocRef('settings', 'dashboard_adjustments'), snap => {
        if (snap.exists()) {
          setDashboardAdjustments(prev => ({ ...prev, ...snap.data() }));
        }
      }, handleDbError));
      unsubs.push(onSnapshot(getCollRef('users'), snap => {
        if (!snap.empty) {
          setUsersList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        }
      }, handleDbError));
    } catch (err) {
      handleDbError(err);
    }
    return () => unsubs.forEach(u => u && u());
  }, []);

  // --- Save Local Backup on every change ---
  useEffect(() => { try { localStorage.setItem('yhy_erp_users', JSON.stringify(usersList)); } catch {} }, [usersList]);
  useEffect(() => {
    try {
      if (currentUser) localStorage.setItem('yhy_erp_session', JSON.stringify(currentUser));
      else localStorage.removeItem('yhy_erp_session');
    } catch {}
  }, [currentUser]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_inventory', JSON.stringify(inventoryList)); } catch {} }, [inventoryList]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_suppliers', JSON.stringify(suppliersList)); } catch {} }, [suppliersList]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_tasks', JSON.stringify(tasksList)); } catch {} }, [tasksList]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_orders', JSON.stringify(ordersList)); } catch {} }, [ordersList]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_notes', JSON.stringify(notesList)); } catch {} }, [notesList]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_supplier_logs', JSON.stringify(supplierLogs)); } catch {} }, [supplierLogs]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_gift_logs', JSON.stringify(giftLogs)); } catch {} }, [giftLogs]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_pos_sales', JSON.stringify(posSales)); } catch {} }, [posSales]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_print_quotes', JSON.stringify(printQuotes)); } catch {} }, [printQuotes]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_campaigns', JSON.stringify(campaignsList)); } catch {} }, [campaignsList]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_pr_copies', JSON.stringify(prCopies)); } catch {} }, [prCopies]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_customers', JSON.stringify(customersList)); } catch {} }, [customersList]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_audit_logs', JSON.stringify(auditLogs)); } catch {} }, [auditLogs]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_waitlist', JSON.stringify(waitlist)); } catch {} }, [waitlist]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_subscribers', JSON.stringify(subscribersList)); } catch {} }, [subscribersList]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_internal_loans', JSON.stringify(internalLoans)); } catch {} }, [internalLoans]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_vouchers', JSON.stringify(vouchersList)); } catch {} }, [vouchersList]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_dedications', JSON.stringify(dedicationsList)); } catch {} }, [dedicationsList]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_dedication_targets', JSON.stringify(dedicationTargets)); } catch {} }, [dedicationTargets]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_community_boxes', JSON.stringify(communityBoxes)); } catch {} }, [communityBoxes]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_peak_season', JSON.stringify(peakSeasonMode)); } catch {} }, [peakSeasonMode]);
  useEffect(() => { try { localStorage.setItem('yhy_erp_dashboard_adj', JSON.stringify(dashboardAdjustments)); } catch {} }, [dashboardAdjustments]);

  // --- תיעוד פעולות ביומן הביקורת (Audit Log) ---
  const logAuditAction = async (category, action, details = '') => {
    const entry = {
      id: 'audit_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      category,
      action,
      details,
      user: currentUserName,
      date: new Date().toLocaleString('he-IL'),
      timestamp: Date.now()
    };
    setAuditLogs(prev => [entry, ...prev].slice(0, 200));
    if (db && dbConnected) {
      try { await addDoc(getCollRef('audit_logs'), entry); } catch {}
    }
  };

  // ==========================================
  // פונקציות ליבה: מלאי, סטים, ספקים והתחברות
  // ==========================================
  function calculateSuppliersStock(book) {
    return (book?.breakdown || []).reduce((sum, row) => sum + Math.max(0, Number(row.amount || 0)), 0);
  }

  function calculateTotalStock(book) {
    return Math.max(0, Number(book?.publisherStock || 0)) + calculateSuppliersStock(book);
  }

  function getPossibleSetsFromComponents(setBook, inv = inventoryList) {
    const compIds = Array.isArray(setBook?.setComponents) ? setBook.setComponents.filter(Boolean) : [];
    if (compIds.length === 0) return null;
    const stocks = compIds.map(cid => {
      const comp = inv.find(b => b.id === cid);
      return comp ? Math.max(0, Number(comp.publisherStock || 0)) : 0;
    });
    return Math.min(...stocks);
  }

  function applySaleInventoryDeduction(inv, soldEntries) {
    const mapById = new Map(inv.map(b => [b.id, { ...b }]));
    const touchedIds = new Set();
    const now = Date.now();

    for (const entry of soldEntries) {
      const qty = Math.max(0, Number(entry.qty ?? entry.quantity ?? 0));
      if (!entry.bookId || qty <= 0) continue;
      const target = mapById.get(entry.bookId);
      if (!target) continue;

      const compIds = Array.isArray(target.setComponents) ? target.setComponents.filter(Boolean) : [];
      const shouldDecompose = autoDecomposeSets && (target.isSet || compIds.length > 0) && compIds.length > 0;

      if (shouldDecompose) {
        for (const cid of compIds) {
          const comp = mapById.get(cid);
          if (comp) {
            comp.publisherStock = Math.max(0, Number(comp.publisherStock || 0) - qty);
            comp.updatedAt = now;
            touchedIds.add(cid);
          }
        }
      } else {
        target.publisherStock = Math.max(0, Number(target.publisherStock || 0) - qty);
        target.updatedAt = now;
        touchedIds.add(target.id);
      }
    }

    const nextInventory = inv.map(b => mapById.get(b.id) || b);
    const updatedBooks = Array.from(touchedIds).map(id => mapById.get(id)).filter(Boolean);
    return { nextInventory, updatedBooks };
  }

  function getLogRemainingDebt(log) {
    if (!log || log.type === 'return') return 0;
    const total = Math.max(0, Number(log.totalAmount || 0));
    if (total === 0) return 0;
    const status = log.paymentStatus || 'unpaid';
    if (status === 'paid') return 0;
    if (status === 'partial') return Math.max(0, total - Math.max(0, Number(log.paidAmount || 0)));
    return total;
  }

  function getSupplierInventoryItems(supplierName) {
    if (!supplierName) return [];
    const items = [];
    for (const book of inventoryList) {
      const row = (book.breakdown || []).find(r => (r.location || '').trim() === supplierName.trim() && Number(r.amount) > 0);
      if (row) {
        items.push({
          bookId: book.id,
          title: book.title,
          amount: Number(row.amount || 0),
          supplierPrice: Number(book.prices?.supplier || 0)
        });
      }
    }
    return items.sort((a, b) => a.title.localeCompare(b.title, 'he'));
  }

  function getSupplierOpenDebt(supplierName) {
    return supplierLogs
      .filter(l => (l.supplierName || '').trim() === (supplierName || '').trim())
      .reduce((sum, l) => sum + getLogRemainingDebt(l), 0);
  }

  // --- התחברות וניהול משתמשים ---
  const handleLogin = (e) => {
    e.preventDefault();
    const u = loginForm.username.trim().toLowerCase();
    const p = loginForm.password;
    const found = usersList.find(user => (user.username || '').trim().toLowerCase() === u && user.password === p);
    if (!found) {
      setLoginError('שם משתמש או סיסמה שגויים.');
      return;
    }
    setCurrentUser(found);
    setLoginForm({ username: '', password: '' });
    setLoginError('');
    showToast(`ברוך הבא, ${found.name}!`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setMobileMenuOpen(false);
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.username.trim() || !newUserForm.password) return;
    const exists = usersList.some(u => (u.username || '').toLowerCase() === newUserForm.username.trim().toLowerCase());
    if (exists) {
      showToast('שם משתמש זה כבר קיים במערכת.', 'error');
      return;
    }
    const userObj = {
      name: newUserForm.name.trim(),
      username: newUserForm.username.trim(),
      password: newUserForm.password,
      email: newUserForm.email.trim(),
      phone: newUserForm.phone.trim(),
      role: newUserForm.role,
      createdAt: Date.now()
    };
    if (db && dbConnected) {
      try { await addDoc(getCollRef('users'), userObj); } catch { setUsersList(prev => [...prev, { ...userObj, id: 'user_' + Date.now() }]); }
    } else {
      setUsersList(prev => [...prev, { ...userObj, id: 'user_' + Date.now() }]);
    }
    setNewUserForm({ name: '', username: '', password: '', email: '', phone: '', role: 'viewer' });
    showToast(`המשתמש "${userObj.name}" נוצר בהצלחה!`, 'success');
  };

  const handleSaveEditUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    const updated = {
      ...editingUser,
      name: editingUser.name.trim(),
      username: editingUser.username.trim(),
      email: (editingUser.email || '').trim(),
      phone: (editingUser.phone || '').trim(),
      password: editingUser.newPassword ? editingUser.newPassword : editingUser.password
    };
    delete updated.newPassword;
    setUsersList(prev => prev.map(u => u.id === updated.id ? updated : u));
    if (currentUser?.id === updated.id) setCurrentUser(updated);
    if (db && dbConnected && updated.id) {
      try { await updateDoc(getDocRef('users', updated.id), updated); } catch {}
    }
    setEditingUser(null);
    showToast('פרטי המשתמש עודכנו!', 'success');
  };

  const handleDeleteUser = (u) => {
    if (u.id === currentUser?.id) return;
    setConfirmDialog({
      title: 'מחיקת משתמש',
      message: `האם למחוק את המשתמש "${u.name}"?`,
      confirmText: 'מחק משתמש',
      onConfirm: async () => {
        setUsersList(prev => prev.filter(x => x.id !== u.id));
        if (db && dbConnected && u.id) {
          try { await deleteDoc(getDocRef('users', u.id)); } catch {}
        }
        showToast('המשתמש נמחק.', 'info');
      }
    });
  };

  const handleSendCredentialsWhatsApp = (u) => {
    const phone = formatWhatsAppPhone(u.phone);
    const msg = `שלום ${u.name},\nלהלן פרטי ההתחברות שלך למערכת הניהול של הוצאת ספרי ישיבת ירוחם:\nקישור: ${window.location.origin}\nשם משתמש: ${u.username}\nסיסמה: ${u.password}`;
    const url = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const handleSendCredentialsEmail = (u) => {
    const subject = 'פרטי התחברות — מערכת הוצאת ספרי ישיבת ירוחם';
    const body = `שלום ${u.name},\n\nלהלן פרטי ההתחברות שלך:\nקישור: ${window.location.origin}\nשם משתמש: ${u.username}\nסיסמה: ${u.password}`;
    window.open(`mailto:${u.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');
  };

  // --- ניהול ספרים ומלאי ---
  const handleSaveNewBook = async (e) => {
    e.preventDefault();
    if (!newBookForm.title.trim()) return;
    const bookObj = {
      ...newBookForm,
      title: newBookForm.title.trim(),
      author: (newBookForm.author || '').trim(),
      isbn: (newBookForm.isbn || '').trim(),
      weightGr: Math.max(0, Number(newBookForm.weightGr || 0)),
      pages: Math.max(0, Number(newBookForm.pages || 0)),
      threshold: Number(newBookForm.threshold || 30),
      publisherStock: Math.max(0, Number(newBookForm.publisherStock || 0)),
      productionCost: Math.max(0, Number(newBookForm.productionCost || 0)),
      royaltyPct: Math.max(0, Number(newBookForm.royaltyPct || 0)),
      prices: {
        catalog: Number(newBookForm.prices?.catalog || 0),
        general: Number(newBookForm.prices?.general || 0),
        supplier: Number(newBookForm.prices?.supplier || 0),
        yeshiva: Number(newBookForm.prices?.yeshiva || 0),
        yeshivaGuest: Number(newBookForm.prices?.yeshivaGuest || newBookForm.prices?.yeshiva || 0)
      },
      breakdown: (newBookForm.breakdown || []).filter(r => r.location.trim() && Number(r.amount) > 0).map(r => ({ location: r.location.trim(), amount: Number(r.amount) })),
      updatedAt: Date.now()
    };
    if (db && dbConnected) {
      try { await addDoc(getCollRef('inventory'), bookObj); } catch { setInventoryList(prev => [...prev, { ...bookObj, id: 'book_' + Date.now() }]); }
    } else {
      setInventoryList(prev => [...prev, { ...bookObj, id: 'book_' + Date.now() }]);
    }
    setIsAddBookModalOpen(false);
    setNewBookForm(emptyBookForm);
    showToast(`הספר "${bookObj.title}" נוסף למלאי!`, 'success');
  };

  const handleSaveEditBook = async (e) => {
    e.preventDefault();
    if (!editingBook) return;
    const updated = {
      ...editingBook,
      title: editingBook.title.trim(),
      author: (editingBook.author || '').trim(),
      isbn: (editingBook.isbn || '').trim(),
      weightGr: Math.max(0, Number(editingBook.weightGr || 0)),
      pages: Math.max(0, Number(editingBook.pages || 0)),
      threshold: Number(editingBook.threshold || 30),
      publisherStock: Math.max(0, Number(editingBook.publisherStock || 0)),
      productionCost: Math.max(0, Number(editingBook.productionCost || 0)),
      royaltyPct: Math.max(0, Number(editingBook.royaltyPct || 0)),
      prices: {
        catalog: Number(editingBook.prices?.catalog || 0),
        general: Number(editingBook.prices?.general || 0),
        supplier: Number(editingBook.prices?.supplier || 0),
        yeshiva: Number(editingBook.prices?.yeshiva || 0),
        yeshivaGuest: Number(editingBook.prices?.yeshivaGuest || editingBook.prices?.yeshiva || 0)
      },
      breakdown: (editingBook.breakdown || []).filter(r => (r.location || '').trim() && Number(r.amount) > 0).map(r => ({ location: r.location.trim(), amount: Number(r.amount) })),
      updatedAt: Date.now()
    };
    setInventoryList(prev => prev.map(b => b.id === updated.id ? updated : b));
    if (db && dbConnected && updated.id) {
      try { await updateDoc(getDocRef('inventory', updated.id), updated); } catch {}
    }
    setEditingBook(null);
    showToast(`הספר "${updated.title}" עודכן בהצלחה!`, 'success');
  };

  const handleDeleteBook = (book) => {
    setConfirmDialog({
      title: 'מחיקת ספר מהמלאי',
      message: `האם למחוק את הספר "${book.title}" לצמיתות?`,
      confirmText: 'מחק ספר',
      onConfirm: async () => {
        setInventoryList(prev => prev.filter(b => b.id !== book.id));
        if (db && dbConnected && book.id) {
          try { await deleteDoc(getDocRef('inventory', book.id)); } catch {}
        }
        showToast('הספר נמחק מהמלאי.', 'info');
      }
    });
  };

  const handleInlineStockChange = async (book, rawVal) => {
    const val = Math.max(0, Number(rawVal || 0));
    const now = Date.now();
    setInventoryList(prev => prev.map(b => b.id === book.id ? { ...b, publisherStock: val, updatedAt: now } : b));
    logAuditAction('מלאי', `עדכון מלאי מחסן: ${book.title}`, `כמות חדשה: ${val} (קודם: ${book.publisherStock || 0})`);
    if (db && dbConnected && book.id) {
      try { await updateDoc(getDocRef('inventory', book.id), { publisherStock: val, updatedAt: now }); } catch {}
    }
  };

  const handleQuickWarehouseAdjust = async (book, delta) => {
    const nextStock = Math.max(0, Number(book.publisherStock || 0) + delta);
    const now = Date.now();
    setInventoryList(prev => prev.map(b => b.id === book.id ? { ...b, publisherStock: nextStock, updatedAt: now } : b));
    logAuditAction('מלאי', `ספירה מהירה: ${book.title}`, `${delta > 0 ? '+' : ''}${delta} עותקים ← סה"כ ${nextStock}`);
    if (db && dbConnected && book.id) {
      try { await updateDoc(getDocRef('inventory', book.id), { publisherStock: nextStock, updatedAt: now }); } catch {}
    }
  };

  const handleImportYhyCatalog = async () => {
    let added = 0;
    let updated = 0;
    const now = Date.now();
    const nextInv = [...inventoryList];

    for (const catBook of initialInventory) {
      const idx = nextInv.findIndex(b => b.id === catBook.id || normalizeBookTitle(b.title) === normalizeBookTitle(catBook.title));
      if (idx === -1) {
        nextInv.push({ ...catBook, updatedAt: now });
        added++;
      } else {
        nextInv[idx] = {
          ...nextInv[idx],
          isSet: Boolean(catBook.isSet),
          setComponents: catBook.setComponents || nextInv[idx].setComponents || [],
          productionCost: Number(nextInv[idx].productionCost || 0) > 0 ? nextInv[idx].productionCost : catBook.productionCost,
          prices: { ...catBook.prices, ...(nextInv[idx].prices || {}) },
          updatedAt: now
        };
        updated++;
      }
    }

    setInventoryList(nextInv);
    if (db && dbConnected) {
      try {
        await Promise.all(nextInv.map(b => setDoc(getDocRef('inventory', b.id), b, { merge: true })));
      } catch {}
    }
    showToast(`סנכרון מחירון הושלם! (${added} נוספו, ${updated} עודכנו)`, 'success');
  };

  const handleRecordGift = async (e) => {
    e.preventDefault();
    const book = inventoryList.find(b => b.id === giftForm.bookId);
    if (!book || !giftForm.recipient.trim()) return;
    const qty = Math.max(1, Number(giftForm.quantity || 1));

    const { nextInventory, updatedBooks } = applySaleInventoryDeduction(inventoryList, [{ bookId: book.id, qty }]);
    setInventoryList(nextInventory);
    if (db && dbConnected && updatedBooks.length > 0) {
      try {
        await Promise.all(updatedBooks.map(b => updateDoc(getDocRef('inventory', b.id), { publisherStock: b.publisherStock, updatedAt: b.updatedAt })));
      } catch {}
    }

    const logObj = {
      bookId: book.id,
      bookTitle: book.title,
      quantity: qty,
      recipient: giftForm.recipient.trim(),
      category: giftForm.category,
      notes: giftForm.notes.trim(),
      user: currentUserName,
      date: new Date().toLocaleDateString('he-IL'),
      timestamp: Date.now()
    };
    if (db && dbConnected) {
      try { await addDoc(getCollRef('gift_logs'), logObj); } catch { setGiftLogs(prev => [{ ...logObj, id: Date.now().toString() }, ...prev]); }
    } else {
      setGiftLogs(prev => [{ ...logObj, id: Date.now().toString() }, ...prev]);
    }
    setIsGiftModalOpen(false);
    setGiftForm({ bookId: '', quantity: 1, recipient: '', category: 'תורם', notes: '' });
    showToast(`תועדה חלוקה של ${qty} עותקים ל-${logObj.recipient}!`, 'success');
  };

  // --- קליטת משלוח חדש מהדפוס (עדכון מלאי + עלות הפקה לעותק) ---
  const handleReceivePrintRun = async (e) => {
    e.preventDefault();
    const book = inventoryList.find(b => b.id === printReceiptForm.bookId);
    if (!book) return;
    const qty = Math.max(1, Number(printReceiptForm.quantity || 0));
    const totalCost = Math.max(0, Number(printReceiptForm.totalCost || 0));
    const unitCost = totalCost > 0 ? Number((totalCost / qty).toFixed(2)) : Number(book.productionCost || 0);
    const now = Date.now();
    const nextStock = Number(book.publisherStock || 0) + qty;
    const nextEditions = [
      ...(book.editions || []),
      {
        name: printReceiptForm.editionName.trim() || `מהדורה ${(book.editions || []).length + 1} (${new Date().toLocaleDateString('he-IL')})`,
        printRun: qty,
        totalCost,
        unitCost
      }
    ];

    const updatedBook = {
      ...book,
      publisherStock: nextStock,
      productionCost: unitCost > 0 ? unitCost : book.productionCost,
      editions: nextEditions,
      updatedAt: now
    };

    setInventoryList(prev => prev.map(b => b.id === book.id ? updatedBook : b));
    if (db && dbConnected && book.id) {
      try {
        await updateDoc(getDocRef('inventory', book.id), {
          publisherStock: nextStock,
          productionCost: updatedBook.productionCost,
          editions: nextEditions,
          updatedAt: now
        });
      } catch {}
    }

    logAuditAction(
      'דפוס ומלאי',
      `קליטת משלוח מדפוס: ${book.title}`,
      `+${qty} עותקים למחסן (סה"כ ${nextStock}) · עלות ליח': ₪${unitCost}`
    );
    setIsPrintReceiptModalOpen(false);
    setPrintReceiptForm({ bookId: '', quantity: 500, totalCost: '', editionName: '', notes: '' });
    showToast(`נקלטו ${qty.toLocaleString()} עותקים של "${book.title}" למחסן!`, 'success');

    const unnotifiedWaiters = waitlist.filter(w => w.bookId === book.id && !w.notified);
    if (unnotifiedWaiters.length > 0) {
      setRestockWaitlistAlert({ book: updatedBook, waitingEntries: unnotifiedWaiters });
    }
  };

  // --- שליחת טופס הזמנה מובנה לספק בוואטסאפ ---
  const handleSendSupplierQuickOrderTemplate = (supplier) => {
    const phone = formatWhatsAppPhone(supplier.phone);
    const lines = [...inventoryList]
      .sort((a, b) => a.title.localeCompare(b.title, 'he'))
      .map((b, i) => {
        const supPrice = getEffectiveBookPrices(b).supplier || getEffectiveBookPrices(b).general;
        return `${i + 1}. ${b.title} (₪${supPrice}) — כמות: ___`;
      });
    const msg =
      `📚 *טופס הזמנה מהיר — הוצאת ספרי ישיבת ירוחם*\n` +
      `שלום ${supplier.contact || supplier.name},\n` +
      `נשמח לקבל את ההזמנה הבאה (נא למלא כמויות ליד הספרים המבוקשים ולהשיב להודעה):\n\n` +
      `${lines.join('\n')}\n\n` +
      `תודה רבה!`;
    window.open(phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  // --- ביטול / זיכוי עסקה בקופה המהירה (החזרת ספרים למלאי) ---
  const handleRefundPosSale = (sale) => {
    setConfirmDialog({
      title: 'ביטול וזיכוי עסקה בקופה',
      message: `האם לבטל את העסקה ע"ס ₪${Number(sale.totalAmount || 0).toLocaleString()} ולהחזיר את הספרים למלאי המחסן?`,
      confirmText: 'בטל והחזר למלאי',
      confirmStyle: 'bg-rose-600 hover:bg-rose-700',
      icon: <Undo2 className="w-6 h-6" />,
      iconStyle: 'bg-rose-100 text-rose-600',
      onConfirm: async () => {
        const now = Date.now();
        const mapById = new Map(inventoryList.map(b => [b.id, { ...b }]));
        const touchedIds = new Set();

        for (const it of (sale.items || [])) {
          const qty = Math.max(0, Number(it.qty || 0));
          const target = mapById.get(it.bookId);
          if (!target || qty <= 0) continue;
          const compIds = Array.isArray(target.setComponents) ? target.setComponents.filter(Boolean) : [];
          if (autoDecomposeSets && (target.isSet || compIds.length > 0) && compIds.length > 0) {
            for (const cid of compIds) {
              const comp = mapById.get(cid);
              if (comp) {
                comp.publisherStock = Number(comp.publisherStock || 0) + qty;
                comp.updatedAt = now;
                touchedIds.add(cid);
              }
            }
          } else {
            target.publisherStock = Number(target.publisherStock || 0) + qty;
            target.updatedAt = now;
            touchedIds.add(target.id);
          }
        }

        const nextInv = inventoryList.map(b => mapById.get(b.id) || b);
        setInventoryList(nextInv);
        setPosSales(prev => prev.filter(s => s.id !== sale.id));

        if (db && dbConnected) {
          try {
            if (sale.id) await deleteDoc(getDocRef('pos_sales', sale.id));
            await Promise.all(
              Array.from(touchedIds).map(id => {
                const b = mapById.get(id);
                return b ? updateDoc(getDocRef('inventory', id), { publisherStock: b.publisherStock, updatedAt: now }) : Promise.resolve();
              })
            );
          } catch {}
        }

        logAuditAction('קופה', `ביטול וזיכוי עסקה ע"ס ₪${Number(sale.totalAmount || 0).toLocaleString()}`, 'הספרים הוחזרו למלאי המחסן');
        showToast('העסקה בוטלה והספרים הוחזרו למלאי המחסן!', 'success');
      }
    });
  };

  const handleExportCSV = () => {
    const headers = ['שם הספר', 'מחבר', 'דאנאק', 'מחיר אתר', 'מחיר ספק', 'מחיר ישיבה', 'עלות הפקה', 'במחסן הראשי', 'אצל ספקים', 'סה"כ מלאי'];
    const rows = sortedInventory.map(b => [
      `"${(b.title || '').replace(/"/g, '""')}"`,
      `"${(b.author || '').replace(/"/g, '""')}"`,
      `"${b.isbn || ''}"`,
      b.prices?.general || 0,
      b.prices?.supplier || 0,
      b.prices?.yeshiva || 0,
      b.productionCost || 0,
      b.publisherStock || 0,
      calculateSuppliersStock(b),
      calculateTotalStock(b)
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('קובץ CSV יוצא בהצלחה!', 'success');
  };

  // --- ניהול ספקים, עריכת מלאי אצל ספק, הזמנות וקונסיגנציה ---
  const handleSaveSupplier = async (e) => {
    e.preventDefault();
    if (!supplierForm.name.trim()) return;
    const now = Date.now();
    if (editingSupplier) {
      const oldName = editingSupplier.name;
      const newName = supplierForm.name.trim();
      const updated = { ...editingSupplier, ...supplierForm, name: newName, updatedAt: now };
      setSuppliersList(prev => prev.map(s => s.id === updated.id ? updated : s));
      if (oldName !== newName) {
        setInventoryList(prev => prev.map(b => ({
          ...b,
          breakdown: (b.breakdown || []).map(r => r.location === oldName ? { ...r, location: newName } : r)
        })));
        setSupplierLogs(prev => prev.map(l => l.supplierName === oldName ? { ...l, supplierName: newName } : l));
      }
      if (db && dbConnected && updated.id) {
        try { await updateDoc(getDocRef('suppliers', updated.id), updated); } catch {}
      }
      showToast('פרטי הספק עודכנו!', 'success');
    } else {
      const supObj = { ...supplierForm, name: supplierForm.name.trim(), createdAt: now, updatedAt: now };
      if (db && dbConnected) {
        try { await addDoc(getCollRef('suppliers'), supObj); } catch { setSuppliersList(prev => [...prev, { ...supObj, id: 'sup_' + now }]); }
      } else {
        setSuppliersList(prev => [...prev, { ...supObj, id: 'sup_' + now }]);
      }
      showToast(`הספק "${supObj.name}" נוסף בהצלחה!`, 'success');
    }
    setIsSupplierModalOpen(false);
    setEditingSupplier(null);
    setSupplierForm(emptySupplierForm);
  };

  const handleDeleteSupplier = (supplier) => {
    setConfirmDialog({
      title: 'מחיקת ספק / חנות',
      message: `האם למחוק את "${supplier.name}"? פעולה זו תמחק גם את יתרת החוב וההיסטוריה המשויכת אליו.`,
      confirmText: 'מחק ספק וחובותיו',
      onConfirm: async () => {
        const logsToDelete = supplierLogs.filter(l => (l.supplierName || '').trim() === supplier.name.trim());
        setSuppliersList(prev => prev.filter(s => s.id !== supplier.id));
        setSupplierLogs(prev => prev.filter(l => (l.supplierName || '').trim() !== supplier.name.trim()));
        setInventoryList(prev => prev.map(b => ({
          ...b,
          breakdown: (b.breakdown || []).filter(r => (r.location || '').trim() !== supplier.name.trim())
        })));
        if (db && dbConnected) {
          try {
            if (supplier.id) await deleteDoc(getDocRef('suppliers', supplier.id));
            await Promise.all(logsToDelete.filter(l => l.id).map(l => deleteDoc(getDocRef('supplier_logs', l.id))));
          } catch {}
        }
        showToast(`הספק "${supplier.name}" וכל רשומות החוב שלו נמחקו.`, 'info');
      }
    });
  };

  const openEditSupplierStockModal = (supplier) => {
    const draft = {};
    for (const book of inventoryList) {
      const row = (book.breakdown || []).find(r => (r.location || '').trim() === supplier.name.trim());
      if (row && Number(row.amount) > 0) {
        draft[book.id] = Number(row.amount);
      }
    }
    setSupplierStockDraft(draft);
    setNewBookForSupplier({ bookId: inventoryList[0]?.id || '', amount: 10 });
    setViewingSupplierStock(supplier);
  };

  const handleSaveSupplierStockChanges = async () => {
    if (!viewingSupplierStock) return;
    const supName = viewingSupplierStock.name.trim();
    const now = Date.now();
    const changedBooks = [];

    const nextInv = inventoryList.map(book => {
      const desiredAmt = Math.max(0, Number(supplierStockDraft[book.id] || 0));
      const prevBreakdown = book.breakdown || [];
      const existingIdx = prevBreakdown.findIndex(r => (r.location || '').trim() === supName);
      const prevAmt = existingIdx >= 0 ? Number(prevBreakdown[existingIdx].amount || 0) : 0;

      if (desiredAmt === prevAmt) return book;

      let nextBreakdown = prevBreakdown.filter(r => (r.location || '').trim() !== supName);
      if (desiredAmt > 0) {
        nextBreakdown = [...nextBreakdown, { location: supName, amount: desiredAmt }];
      }
      const updatedBook = { ...book, breakdown: nextBreakdown, updatedAt: now };
      changedBooks.push(updatedBook);
      return updatedBook;
    });

    setInventoryList(nextInv);
    if (db && dbConnected && changedBooks.length > 0) {
      try {
        await Promise.all(changedBooks.map(b => updateDoc(getDocRef('inventory', b.id), { breakdown: b.breakdown, updatedAt: now })));
      } catch {}
    }
    setViewingSupplierStock(null);
    showToast(`מלאי הספרים אצל "${supName}" עודכן בהצלחה!`, 'success');
  };

  const openSupplierOrderModal = (supplier) => {
    const firstBook = inventoryList[0];
    setInvoiceSupplier(supplier);
    setInvoiceItems([{ bookId: firstBook?.id || '', quantity: 10, customPrice: Number(firstBook?.prices?.supplier || 0) }]);
    setDeductFromWarehouse(true);
    setInvoiceNotes('');
    setIsSupplierInvoiceModalOpen(true);
  };

  const processSupplierOrder = async (mode) => {
    if (!invoiceSupplier) return;
    const validRows = invoiceItems.filter(r => r.bookId && Number(r.quantity) > 0);
    if (validRows.length === 0) {
      showToast('אנא בחר לפחות ספר אחד וכמות תקינה.', 'warning');
      return;
    }

    const supName = invoiceSupplier.name.trim();
    const now = Date.now();
    let totalAmount = 0;
    const detailLines = [];
    const printItems = [];

    let workingInv = [...inventoryList];
    if (deductFromWarehouse) {
      const { nextInventory } = applySaleInventoryDeduction(workingInv, validRows.map(r => ({ bookId: r.bookId, qty: Number(r.quantity) })));
      workingInv = nextInventory;
    }

    validRows.forEach((row, idx) => {
      const book = workingInv.find(b => b.id === row.bookId);
      if (!book) return;
      const qty = Math.max(1, Number(row.quantity));
      const unitPrice = row.customPrice !== undefined && row.customPrice !== '' ? Math.max(0, Number(row.customPrice)) : Number(book.prices?.supplier || 0);
      const lineTotal = qty * unitPrice;
      totalAmount += lineTotal;
      detailLines.push(`${idx + 1}. ${book.title} — ${qty} עותקים × ₪${unitPrice} = ₪${lineTotal.toLocaleString()}`);
      printItems.push({ name: book.title, quantity: qty, price: unitPrice, lineTotal });

      if (deductFromWarehouse) {
        const bd = [...(book.breakdown || [])];
        const bIdx = bd.findIndex(x => (x.location || '').trim() === supName);
        if (bIdx >= 0) bd[bIdx] = { ...bd[bIdx], amount: Number(bd[bIdx].amount || 0) + qty };
        else bd.push({ location: supName, amount: qty });
        book.breakdown = bd;
        book.updatedAt = now;
      }
    });

    setInventoryList(workingInv);
    if (db && dbConnected && deductFromWarehouse) {
      try {
        await Promise.all(workingInv.filter(b => b.updatedAt === now).map(b => updateDoc(getDocRef('inventory', b.id), { publisherStock: b.publisherStock, breakdown: b.breakdown, updatedAt: now })));
      } catch {}
    }

    const logObj = {
      supplierName: supName,
      type: 'order',
      action: 'הזמנה / אספקה לספק',
      details: detailLines.join('\n') + (invoiceNotes.trim() ? `\nהערות: ${invoiceNotes.trim()}` : ''),
      totalAmount,
      paymentStatus: 'unpaid',
      paidAmount: 0,
      user: currentUserName,
      date: new Date().toLocaleDateString('he-IL'),
      timestamp: now
    };
    if (db && dbConnected) {
      try { await addDoc(getCollRef('supplier_logs'), logObj); } catch { setSupplierLogs(prev => [{ ...logObj, id: now.toString() }, ...prev]); }
    } else {
      setSupplierLogs(prev => [{ ...logObj, id: now.toString() }, ...prev]);
    }

    setIsSupplierInvoiceModalOpen(false);
    const summaryMsg = `📚 *הזמנה / תעודת משלוח — הוצאת ספרי ישיבת ירוחם*\nלכבוד: ${supName}\n\n${detailLines.join('\n')}\n\n*סה"כ: ₪${totalAmount.toLocaleString()}*`;

    if (mode === 'whatsapp') {
      const phone = formatWhatsAppPhone(invoiceSupplier.phone);
      window.open(phone ? `https://wa.me/${phone}?text=${encodeURIComponent(summaryMsg)}` : `https://wa.me/?text=${encodeURIComponent(summaryMsg)}`, '_blank');
    } else if (mode === 'email') {
      window.open(`mailto:${invoiceSupplier.email || ''}?subject=${encodeURIComponent(`הזמנת ספרים — ${supName}`)}&body=${encodeURIComponent(summaryMsg)}`, '_blank');
    } else if (mode === 'print') {
      setPrintDoc({
        type: 'supplier_delivery',
        docTitle: 'תעודת משלוח / הזמנה לספק',
        orderId: String(now).slice(-5),
        date: new Date().toLocaleDateString('he-IL'),
        recipient: supName,
        items: printItems,
        notes: invoiceNotes.trim(),
        totalAmount
      });
    }
    showToast(`ההזמנה עבור "${supName}" נשמרה והמלאי עודכן!`, 'success');
  };

  const openConsignmentModal = (supplier) => {
    const held = getSupplierInventoryItems(supplier.name);
    const first = held[0];
    setConsignmentSupplier(supplier);
    setConsignmentForm({
      type: 'sale',
      bookId: first?.bookId || '',
      quantity: 1,
      unitPrice: first?.supplierPrice || 0,
      notes: ''
    });
    setIsConsignmentModalOpen(true);
  };

  const handleSaveConsignment = async (e) => {
    e.preventDefault();
    if (!consignmentSupplier || !consignmentForm.bookId) return;
    const supName = consignmentSupplier.name.trim();
    const book = inventoryList.find(b => b.id === consignmentForm.bookId);
    if (!book) return;

    const qty = Math.max(1, Number(consignmentForm.quantity || 1));
    const isSale = consignmentForm.type === 'sale';
    const unitPrice = isSale ? Math.max(0, Number(consignmentForm.unitPrice || 0)) : 0;
    const totalAmount = qty * unitPrice;
    const now = Date.now();

    const nextBreakdown = (book.breakdown || [])
      .map(r => (r.location || '').trim() === supName ? { ...r, amount: Math.max(0, Number(r.amount || 0) - qty) } : r)
      .filter(r => Number(r.amount) > 0);
    const nextWarehouse = isSale ? Number(book.publisherStock || 0) : Number(book.publisherStock || 0) + qty;

    setInventoryList(prev => prev.map(b => b.id === book.id ? { ...b, publisherStock: nextWarehouse, breakdown: nextBreakdown, updatedAt: now } : b));
    if (db && dbConnected && book.id) {
      try { await updateDoc(getDocRef('inventory', book.id), { publisherStock: nextWarehouse, breakdown: nextBreakdown, updatedAt: now }); } catch {}
    }

    const logObj = {
      supplierName: supName,
      type: isSale ? 'sale' : 'return',
      action: isSale ? 'דיווח מכירת קונסיגנציה' : 'החזרת ספרים למחסן הראשי',
      details: `1. ${book.title} — ${qty} עותקים` + (isSale ? ` × ₪${unitPrice} = ₪${totalAmount.toLocaleString()}` : ' (הוחזרו למחסן)') + (consignmentForm.notes ? `\nהערות: ${consignmentForm.notes}` : ''),
      totalAmount,
      paymentStatus: isSale ? 'unpaid' : 'paid',
      paidAmount: 0,
      user: currentUserName,
      date: new Date().toLocaleDateString('he-IL'),
      timestamp: now
    };
    if (db && dbConnected) {
      try { await addDoc(getCollRef('supplier_logs'), logObj); } catch { setSupplierLogs(prev => [{ ...logObj, id: now.toString() }, ...prev]); }
    } else {
      setSupplierLogs(prev => [{ ...logObj, id: now.toString() }, ...prev]);
    }
    setIsConsignmentModalOpen(false);
    showToast(isSale ? 'מכירת קונסיגנציה דווחה בהצלחה!' : 'הספרים הוחזרו למחסן הראשי!', 'success');
  };

  const handleUpdateLogPayment = async (log, status, partialVal) => {
    const total = Number(log.totalAmount || 0);
    const paidAmount = status === 'paid' ? total : status === 'partial' ? Math.min(total, Math.max(0, Number(partialVal || 0))) : 0;
    setSupplierLogs(prev => prev.map(l => l.id === log.id ? { ...l, paymentStatus: status, paidAmount } : l));
    if (db && dbConnected && log.id) {
      try { await updateDoc(getDocRef('supplier_logs', log.id), { paymentStatus: status, paidAmount }); } catch {}
    }
    showToast('סטטוס התשלום עודכן!', 'success');
  };

  const handleSendDebtWhatsAppReminder = (supplier) => {
    const debt = getSupplierOpenDebt(supplier.name);
    const phone = formatWhatsAppPhone(supplier.phone);
    const msg = `שלום ${supplier.contact || supplier.name},\nתזכורת נעימה מהוצאת ספרי ישיבת ירוחם לגבי יתרת חשבון פתוחה ע"ס ₪${debt.toLocaleString()}.\nנשמח לעדכון לאחר ההעברה. תודה רבה!`;
    window.open(phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleToggleSupplierOrderConfirmed = async (log) => {
    const nextConfirmed = !log.supplierConfirmed;
    const confirmedAt = nextConfirmed ? new Date().toLocaleDateString('he-IL') : '';
    setSupplierLogs(prev => prev.map(l => l.id === log.id ? { ...l, supplierConfirmed: nextConfirmed, supplierConfirmedAt: confirmedAt } : l));
    if (db && dbConnected && log.id) {
      try { await updateDoc(getDocRef('supplier_logs', log.id), { supplierConfirmed: nextConfirmed, supplierConfirmedAt: confirmedAt }); } catch {}
    }
    logAuditAction(
      'ספקים',
      nextConfirmed ? `אישור קבלת סחורה מספק: ${log.supplierName}` : `ביטול אישור ספק: ${log.supplierName}`,
      `${log.action} (${log.date})`
    );
    showToast(nextConfirmed ? `המשלוח סומן כ"אושר ע"י הספק" (${confirmedAt})!` : 'סימון האישור הוסר.', 'info');
  };

  const handleSendOrderDeliveryConfirmWhatsApp = (supplier, log) => {
    const phone = formatWhatsAppPhone(supplier?.phone);
    const msg =
      `שלום ${supplier?.contact || supplier?.name || ''},\n` +
      `מהוצאת ספרי ישיבת ירוחם 📚\n` +
      `נשמח לאישורך כי המשלוח מתאריך ${log.date} התקבל בשלמותו:\n\n` +
      `${log.details || log.action}\n\n` +
      `אנא השב "מאשר" להודעה זו. תודה רבה!`;
    window.open(phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  // --- פענוח חכם של הודעת הזמנה מספק ---
  const levenshteinDist = (a = '', b = '') => {
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[m][n];
  };

  const matchBookByFuzzyText = (fragment) => {
    const clean = normalizeBookTitle(fragment).replace(/^(עותקים|ספרים|מ|של|את|ו)\s+/g, '').trim();
    if (!clean || clean.length < 2) return null;

    const catMatch = findMatchingCatalogBook(clean);
    if (catMatch) {
      const inInv = inventoryList.find(b => b.id === catMatch.id || normalizeBookTitle(b.title) === normalizeBookTitle(catMatch.title));
      if (inInv) return inInv;
    }

    const isSetHint = clean.includes('סט');
    const tokens = clean.split(' ').filter(w => w.length >= 2);
    let bestBook = null;
    let bestScore = 0;

    for (const book of inventoryList) {
      const bNorm = normalizeBookTitle(book.title);
      if (bNorm === clean) return book;
      let score = 0;
      if (bNorm.includes(clean)) score += 60 + clean.length;
      for (const tok of tokens) {
        const strippedTok = tok.replace(/^[והבלמ]/, '');
        if (bNorm.includes(tok) || (strippedTok.length >= 3 && bNorm.includes(strippedTok))) {
          score += 25;
        } else {
          for (const bWord of bNorm.split(' ')) {
            if (bWord.length >= 4 && levenshteinDist(tok, bWord) <= 1) score += 18;
          }
        }
      }
      if (isSetHint && bNorm.includes('סט')) score += 25;
      if (!isSetHint && bNorm.includes('סט')) score -= 15;
      if (score > bestScore) {
        bestScore = score;
        bestBook = book;
      }
    }
    return bestScore >= 22 ? bestBook : null;
  };

  const handleParseSupplierMessageText = (text) => {
    setRawOrderMessage(text);
    if (!text.trim()) {
      setParsedItems([]);
      return;
    }
    const foundSupplier = suppliersList.find(s => s.name && text.includes(s.name));
    if (foundSupplier) setParsedSupplierName(foundSupplier.name);

    const segments = text
      .split(/[\n,،;]+|\s+ו(?=\d)|\s*\+\s*/)
      .map(s => s.trim())
      .filter(Boolean);

    const results = [];
    for (const seg of segments) {
      const mFront = seg.match(/(\d+)\s*(?:עותקים\s*(?:מ|של)?\s*)?(.+)/);
      const mBack = seg.match(/(.+?)\s*[×xX*:-]?\s*(\d+)\s*(?:עותקים|יח'?|יחידות)?$/);
      let qty = 0;
      let titlePart = '';
      if (mFront) {
        qty = Number(mFront[1]);
        titlePart = mFront[2];
      } else if (mBack) {
        titlePart = mBack[1];
        qty = Number(mBack[2]);
      }
      if (qty > 0 && titlePart) {
        const matched = matchBookByFuzzyText(titlePart);
        if (matched) {
          const existing = results.find(r => r.bookId === matched.id);
          if (existing) existing.quantity += qty;
          else results.push({
            bookId: matched.id,
            title: matched.title,
            quantity: qty,
            unitPrice: Number(getEffectiveBookPrices(matched).supplier || getEffectiveBookPrices(matched).general || 0)
          });
        }
      }
    }
    setParsedItems(results);
  };

  const handleConfirmParsedOrderAndReceipt = async () => {
    if (parsedItems.length === 0) {
      showToast('לא זוהו ספרים בהזמנה.', 'warning');
      return;
    }
    const supName = (parsedSupplierName || 'לקוח / ספק כללי').trim();
    const now = Date.now();
    let totalAmount = 0;
    const detailLines = [];
    const printItems = [];

    let workingInv = [...inventoryList];
    if (parsedDeductWarehouse) {
      const { nextInventory } = applySaleInventoryDeduction(workingInv, parsedItems.map(r => ({ bookId: r.bookId, qty: Number(r.quantity) })));
      workingInv = nextInventory;
    }

    parsedItems.forEach((row, idx) => {
      const book = workingInv.find(b => b.id === row.bookId);
      const qty = Math.max(1, Number(row.quantity));
      const unitPrice = Math.max(0, Number(row.unitPrice));
      const lineTotal = qty * unitPrice;
      totalAmount += lineTotal;
      detailLines.push(`${idx + 1}. ${book?.title || row.title} — ${qty} עותקים × ₪${unitPrice} = ₪${lineTotal.toLocaleString()}`);
      printItems.push({ name: book?.title || row.title, quantity: qty, price: unitPrice, lineTotal });

      if (parsedDeductWarehouse && book) {
        const bd = [...(book.breakdown || [])];
        const bIdx = bd.findIndex(x => (x.location || '').trim() === supName);
        if (bIdx >= 0) bd[bIdx] = { ...bd[bIdx], amount: Number(bd[bIdx].amount || 0) + qty };
        else bd.push({ location: supName, amount: qty });
        book.breakdown = bd;
        book.updatedAt = now;
      }
    });

    setInventoryList(workingInv);
    if (db && dbConnected && parsedDeductWarehouse) {
      try {
        await Promise.all(workingInv.filter(b => b.updatedAt === now).map(b => updateDoc(getDocRef('inventory', b.id), { publisherStock: b.publisherStock, breakdown: b.breakdown, updatedAt: now })));
      } catch {}
    }

    const logObj = {
      supplierName: supName,
      type: 'order',
      action: parsedMarkAsPaid ? 'הזמנה וקבלה אוטומטית (שולם)' : 'הזמנה אוטומטית מהודעת ספק',
      details: detailLines.join('\n'),
      totalAmount,
      paymentStatus: parsedMarkAsPaid ? 'paid' : 'unpaid',
      paidAmount: parsedMarkAsPaid ? totalAmount : 0,
      user: currentUserName,
      date: new Date().toLocaleDateString('he-IL'),
      timestamp: now
    };
    if (db && dbConnected) {
      try { await addDoc(getCollRef('supplier_logs'), logObj); } catch { setSupplierLogs(prev => [{ ...logObj, id: now.toString() }, ...prev]); }
    } else {
      setSupplierLogs(prev => [{ ...logObj, id: now.toString() }, ...prev]);
    }

    setIsParseOrderModalOpen(false);
    setPrintDoc({
      type: 'supplier_delivery',
      docTitle: parsedMarkAsPaid ? 'קבלה / אישור הזמנה' : 'תעודת משלוח / הזמנה',
      orderId: String(now).slice(-5),
      date: new Date().toLocaleDateString('he-IL'),
      recipient: supName,
      items: printItems,
      notes: parsedMarkAsPaid ? 'שולם במלואו' : 'טרם שולם',
      totalAmount
    });
    showToast('ההזמנה והקבלה הופקו והמלאי עודכן!', 'success');
  };

  // --- התאמות דאשבורד וניקוי חובות יתומים ---
  const handleSaveDashboardAdjustments = async (e) => {
    e.preventDefault();
    if (db && dbConnected) {
      try { await setDoc(getDocRef('settings', 'dashboard_adjustments'), dashboardAdjustments, { merge: true }); } catch {}
    }
    setIsDashboardEditOpen(false);
    showToast('נתוני ההתאמה של הדאשבורד נשמרו!', 'success');
  };

  const handlePurgeOrphanSupplierDebts = async () => {
    const activeNames = new Set(suppliersList.map(s => (s.name || '').trim()));
    const orphans = supplierLogs.filter(l => !activeNames.has((l.supplierName || '').trim()));
    if (orphans.length === 0) {
      showToast('לא נמצאו חובות של ספקים שנמחקו.', 'info');
      return;
    }
    setSupplierLogs(prev => prev.filter(l => activeNames.has((l.supplierName || '').trim())));
    if (db && dbConnected) {
      try {
        await Promise.all(orphans.filter(l => l.id).map(l => deleteDoc(getDocRef('supplier_logs', l.id))));
      } catch {}
    }
    showToast(`נוקו ${orphans.length} רשומות חוב של ספקים שנמחקו!`, 'success');
  };

  // --- הזמנות חנות ו-Webhook ---
  const getWebhookUrl = () => `${window.location.origin}/api/webhook`;

  const handlePingWebhook = async () => {
    setWebhookCheckState({ loading: true, status: null, message: 'בודק חיבור לשרת...' });
    try {
      const res = await fetch(getWebhookUrl());
      const data = await res.json();
      if (res.ok && data.ok) {
        setWebhookCheckState({ loading: false, status: 'ok', message: 'השרת מחובר ופעיל! מוכן לקבל הזמנות מ-WooCommerce.' });
      } else {
        setWebhookCheckState({ loading: false, status: 'error', message: 'השרת החזיר שגיאה בבדיקה.' });
      }
    } catch {
      setWebhookCheckState({ loading: false, status: 'error', message: 'לא ניתן להגיע לכתובת השרת כרגע.' });
    }
  };

  const handleSendTestOrder = async () => {
    setSendingTestOrder(true);
    const testId = 'TEST-' + String(Date.now()).slice(-4);
    const orderObj = {
      orderId: testId,
      customerName: 'הזמנת בדיקה — צוות הישיבה',
      phone: '050-0000000',
      email: '',
      address: 'ישיבת ההסדר ירוחם',
      shippingMethod: 'איסוף עצמי',
      customerNote: 'הזמנת בדיקה פנימית (לא מפחיתה מלאי)',
      items: [{ name: inventoryList[0]?.title || 'אותך אבקש', quantity: 1 }],
      total: Number(inventoryList[0]?.prices?.general || 59),
      date: new Date().toLocaleDateString('he-IL'),
      time: new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }),
      timestamp: Date.now(),
      status: 'pending',
      isTest: true
    };
    if (db && dbConnected) {
      try { await addDoc(getCollRef('orders'), orderObj); } catch { setOrdersList(prev => [{ ...orderObj, id: testId }, ...prev]); }
    } else {
      setOrdersList(prev => [{ ...orderObj, id: testId }, ...prev]);
    }
    setSendingTestOrder(false);
    showToast(`הזמנת בדיקה #${testId} נוצרה!`, 'success');
  };

  const handleMarkOrderShipped = async (order) => {
    const now = Date.now();
    setOrdersList(prev => prev.map(o => o.id === order.id ? { ...o, status: 'shipped', shippedAt: now } : o));
    if (db && dbConnected && order.id) {
      try { await updateDoc(getDocRef('orders', order.id), { status: 'shipped', shippedAt: now }); } catch {}
    }
    showToast(`הזמנה #${order.orderId} סומנה כנארזה ונשלחה!`, 'success');
  };

  const handleDeleteOrder = (order) => {
    setConfirmDialog({
      title: 'מחיקת הזמנה',
      message: `האם למחוק את הזמנה #${order.orderId} (${order.customerName})?`,
      confirmText: 'מחק הזמנה',
      onConfirm: async () => {
        setOrdersList(prev => prev.filter(o => o.id !== order.id));
        if (db && dbConnected && order.id) {
          try { await deleteDoc(getDocRef('orders', order.id)); } catch {}
        }
        showToast('ההזמנה נמחקה.', 'info');
      }
    });
  };

  // --- סורק ברקוד / דאנאק מקצועי (100% זיהוי + מצב לימוד ברקוד + פנס) ---
  const normalizeBarcode = (code) => String(code || '').trim().replace(/[-\s]/g, '').replace(/^0+/, '');

  const playScanSuccessBeep = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.setValueAtTime(1320, now + 0.06);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {}
  };

  const executeMatchedScanAction = (foundBook) => {
    if (!foundBook) return;
    playScanSuccessBeep();
    setScanSuccessFlash(true);
    setTimeout(() => setScanSuccessFlash(false), 450);

    if (scannerTarget === 'pos') {
      handleAddToPosCart(foundBook);
      showToast(`"${foundBook.title}" נוסף לסל בקופה!`, 'success');
    } else if (scannerTarget === 'inventory') {
      setSearchQuery(foundBook.title);
      showToast(`נמצא הספר: "${foundBook.title}"`, 'success');
    }
    setTimeout(() => {
      setUnmatchedScanCode('');
      setScannerTarget(null);
    }, 220);
  };

  const handleBarcodeDetected = (code) => {
    const clean = String(code || '').trim();
    if (!clean) return;
    const cleanRawDigits = clean.replace(/[-\s]/g, '');
    const cleanNorm = normalizeBarcode(clean);

    const found = inventoryList.find(b => {
      const isbnRaw = String(b.isbn || '').replace(/[-\s]/g, '').trim();
      const isbnNorm = normalizeBarcode(b.isbn);
      const altList = Array.isArray(b.altBarcodes) ? b.altBarcodes : [];
      const altMatch = altList.some(alt => {
        const aRaw = String(alt || '').replace(/[-\s]/g, '').trim();
        const aNorm = normalizeBarcode(alt);
        return (aRaw && aRaw === cleanRawDigits) || (aNorm && cleanNorm && aNorm === cleanNorm);
      });
      return (
        (isbnRaw && isbnRaw === cleanRawDigits) ||
        (isbnNorm && cleanNorm && isbnNorm === cleanNorm) ||
        altMatch ||
        (b.title || '').toLowerCase().includes(clean.toLowerCase())
      );
    });

    if (!found) {
      playPosTone('add');
      setUnmatchedScanCode(clean);
      setLinkBarcodeBookId(prev => prev || inventoryList[0]?.id || '');
      showToast(`קוד "${clean}" לא משויך עדיין — ניתן לשייך אותו כעת בלחיצה אחת!`, 'warning');
      return;
    }

    executeMatchedScanAction(found);
  };

  const handleLinkBarcodeToBook = async () => {
    const code = String(unmatchedScanCode || '').trim();
    const targetBook = inventoryList.find(b => b.id === linkBarcodeBookId) || inventoryList[0];
    if (!code || !targetBook) return;

    const now = Date.now();
    const prevAlt = Array.isArray(targetBook.altBarcodes) ? targetBook.altBarcodes : [];
    const nextIsbn = (targetBook.isbn || '').trim() ? targetBook.isbn : code;
    const nextAlt = Array.from(new Set([...prevAlt, code]));

    setInventoryList(prev => prev.map(b => b.id === targetBook.id ? { ...b, isbn: nextIsbn, altBarcodes: nextAlt, updatedAt: now } : b));
    if (db && dbConnected && targetBook.id) {
      try {
        await updateDoc(getDocRef('inventory', targetBook.id), { isbn: nextIsbn, altBarcodes: nextAlt, updatedAt: now });
      } catch {}
    }

    logAuditAction('סורק דאנאק', `שיוך ברקוד חדש לספר: ${targetBook.title}`, `קוד: ${code}`);
    showToast(`הברקוד ${code} נשמר ושויך ל-"${targetBook.title}"!`, 'success');
    executeMatchedScanAction({ ...targetBook, isbn: nextIsbn, altBarcodes: nextAlt });
  };

  const handleToggleScannerTorch = async () => {
    const track = scannerTrackRef.current;
    if (!track) return;
    try {
      const next = !torchEnabled;
      await track.applyConstraints({ advanced: [{ torch: next }] });
      setTorchEnabled(next);
    } catch {
      showToast('הפנס אינו נתמך במכשיר זה.', 'warning');
    }
  };

  useEffect(() => {
    if (!scannerTarget) {
      setTorchSupported(false);
      setTorchEnabled(false);
      setUnmatchedScanCode('');
      scannerTrackRef.current = null;
      return;
    }
    let html5QrScanner = null;
    let nativeStream = null;
    let rafId = null;
    let cancelled = false;

    const loadHtml5QrcodeScript = () => new Promise((resolve, reject) => {
      if (window.Html5Qrcode) return resolve(window.Html5Qrcode);
      const existing = document.getElementById('html5-qrcode-cdn');
      if (existing) {
        existing.addEventListener('load', () => resolve(window.Html5Qrcode));
        existing.addEventListener('error', reject);
        return;
      }
      const script = document.createElement('script');
      script.id = 'html5-qrcode-cdn';
      script.src = 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';
      script.async = true;
      script.onload = () => resolve(window.Html5Qrcode);
      script.onerror = reject;
      document.head.appendChild(script);
    });

    const detectTorchFromDomVideo = () => {
      setTimeout(() => {
        if (cancelled) return;
        const vid = document.querySelector('#qr-reader-container video') || videoRef.current;
        const track = vid?.srcObject?.getVideoTracks?.()[0];
        if (track) {
          scannerTrackRef.current = track;
          try {
            const caps = track.getCapabilities?.();
            if (caps && 'torch' in caps) setTorchSupported(true);
          } catch {}
        }
      }, 650);
    };

    const startUniversalScanner = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setScannerError('הדפדפן אינו תומך בגישה למצלמה — ניתן להקליד דאנאקור או לסרוק עם סורק חיצוני למטה.');
          return;
        }

        const Html5Qrcode = await loadHtml5QrcodeScript().catch(() => null);
        if (cancelled) return;

        if (Html5Qrcode && document.getElementById('qr-reader-container')) {
          const Fmt = window.Html5QrcodeSupportedFormats;
          const formatsToSupport = Fmt
            ? [Fmt.EAN_13, Fmt.EAN_8, Fmt.CODE_128, Fmt.CODE_39, Fmt.UPC_A, Fmt.UPC_E, Fmt.ITF, Fmt.QR_CODE].filter(v => v !== undefined)
            : undefined;
          html5QrScanner = new Html5Qrcode('qr-reader-container', formatsToSupport ? { formatsToSupport, verbose: false } : { verbose: false });
          const camConstraints = { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } };
          const scanConfig = { fps: 15, qrbox: { width: 260, height: 150 }, aspectRatio: 1.5 };
          const onSuccess = (decodedText) => {
            if (cancelled) return;
            cancelled = true;
            html5QrScanner.stop().catch(() => {});
            handleBarcodeDetected(decodedText);
          };

          try {
            await html5QrScanner.start(camConstraints, scanConfig, onSuccess, () => {});
          } catch {
            await html5QrScanner.start({ facingMode: 'environment' }, scanConfig, onSuccess, () => {});
          }
          detectTorchFromDomVideo();
          return;
        }

        // גיבוי: שימוש ב-BarcodeDetector מובנה (כולל כל הפורמטים)
        nativeStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } });
        if (cancelled) {
          nativeStream.getTracks().forEach(t => t.stop());
          return;
        }
        const track = nativeStream.getVideoTracks()[0];
        if (track) {
          scannerTrackRef.current = track;
          try {
            const caps = track.getCapabilities?.();
            if (caps && 'torch' in caps) setTorchSupported(true);
          } catch {}
        }
        if (videoRef.current) {
          videoRef.current.classList.remove('hidden');
          videoRef.current.srcObject = nativeStream;
          await videoRef.current.play();
        }
        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e', 'itf', 'qr_code'] });
          const scanLoop = async () => {
            if (cancelled || !videoRef.current) return;
            try {
              const barcodes = await detector.detect(videoRef.current);
              if (barcodes.length > 0 && barcodes[0].rawValue) {
                cancelled = true;
                handleBarcodeDetected(barcodes[0].rawValue);
                return;
              }
            } catch {}
            rafId = requestAnimationFrame(scanLoop);
          };
          rafId = requestAnimationFrame(scanLoop);
        } else {
          setScannerError('מצב אופליין: הקלד את מספר הדאנאקור או סרוק עם סורק ברקוד חיצוני למטה.');
        }
      } catch {
        setScannerError('לא ניתנה הרשאת מצלמה — ניתן להקליד דאנאקור ידנית או לסרוק עם סורק חיצוני למטה.');
      }
    };

    startUniversalScanner();
    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (html5QrScanner) {
        html5QrScanner.stop().then(() => html5QrScanner.clear()).catch(() => {});
      }
      if (nativeStream) nativeStream.getTracks().forEach(t => t.stop());
    };
  }, [scannerTarget]);

  // ==========================================
  // פעולות קופה מהירה (POS) — כולל עריכת מחיר לכל פריט בסל
  // ==========================================
  const getPosBookPrice = (book, mode = posPriceMode) => {
    const eff = getEffectiveBookPrices(book);
    if (mode === 'yeshiva') return eff.yeshiva;
    if (mode === 'yeshivaGuest') return eff.yeshivaGuest;
    return eff.general;
  };

  const getPosCartItemPrice = (item, mode = posPriceMode) => {
    if (item.customPrice !== undefined && item.customPrice !== '' && item.customPrice !== null) {
      return Math.max(0, Number(item.customPrice));
    }
    const book = inventoryList.find(b => b.id === item.bookId);
    return book ? getPosBookPrice(book, mode) : 0;
  };

  const handleAddToPosCart = (book) => {
    playPosTone('add');
    setPosCart(prev => {
      const existing = prev.find(i => i.bookId === book.id);
      if (existing) return prev.map(i => i.bookId === book.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { bookId: book.id, title: book.title, qty: 1, customPrice: undefined }];
    });
  };

  const handleUpdatePosCartQty = (bookId, delta) => {
    setPosCart(prev => prev.map(i => i.bookId === bookId ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0));
  };

  const handleUpdatePosCartPrice = (bookId, val) => {
    setPosCart(prev => prev.map(i => {
      if (i.bookId !== bookId) return i;
      if (val === '' || val === null || val === undefined) {
        return { ...i, customPrice: undefined };
      }
      return { ...i, customPrice: val };
    }));
  };

  // --- מחולל שוברי מתנה / זיכוי אישי ומימוש בקופה ---
  const handleCreateVoucher = async (e) => {
    e?.preventDefault?.();
    const amount = Math.max(10, Number(voucherForm.amount || 0));
    if (!voucherForm.recipientName.trim() || amount <= 0) return;
    const now = Date.now();
    const existingCodes = new Set(vouchersList.map(v => v.code));
    let code = `YHY-${Math.floor(1000 + Math.random() * 9000)}`;
    while (existingCodes.has(code)) {
      code = `YHY-${Math.floor(1000 + Math.random() * 9000)}`;
    }
    const entry = {
      id: 'vch_' + now + '_' + Math.random().toString(36).slice(2, 6),
      code,
      recipientName: voucherForm.recipientName.trim(),
      recipientPhone: (voucherForm.recipientPhone || '').trim(),
      initialAmount: amount,
      remainingBalance: amount,
      message: (voucherForm.message || '').trim(),
      notes: (voucherForm.notes || '').trim(),
      status: 'active',
      history: [{ date: new Date().toLocaleDateString('he-IL'), action: 'הנפקת שובר', delta: amount, balance: amount }],
      createdAt: now,
      date: new Date().toLocaleDateString('he-IL'),
      createdBy: currentUserName
    };
    setVouchersList(prev => [entry, ...prev]);
    if (db && dbConnected) {
      try { await setDoc(getDocRef('gift_vouchers', entry.id), entry); } catch {}
    }
    logAuditAction('שוברי מתנה', `הנפקת שובר ${entry.code}`, `עבור ${entry.recipientName} — ₪${amount}`);
    setVoucherForm({ recipientName: '', recipientPhone: '', amount: 150, message: '', notes: '' });
    showToast(`שובר ${entry.code} ע"ס ₪${amount} הונפק בהצלחה!`, 'success');
    return entry;
  };

  const handleApplyPosVoucher = (rawCode) => {
    const clean = String(rawCode ?? posVoucherCodeInput).trim().toUpperCase();
    if (!clean) {
      setAppliedPosVoucher(null);
      return;
    }
    const found = vouchersList.find(v => String(v.code || '').toUpperCase() === clean);
    if (!found) {
      showToast(`לא נמצא שובר מתנה עם הקוד ${clean}.`, 'error');
      return;
    }
    if (Number(found.remainingBalance || 0) <= 0) {
      showToast(`השובר ${found.code} מומש במלואו (יתרה ₪0).`, 'warning');
      return;
    }
    setAppliedPosVoucher(found);
    showToast(`שובר ${found.code} (${found.recipientName}) הוחל — יתרה זמינה ₪${Number(found.remainingBalance).toLocaleString()}`, 'success');
  };

  // --- הפקת תמונה ממותגת רשמית של תעודת משלוח / חשבונית לוואטסאפ ---
  const generateBrandedDocumentImageBlob = async (docData) => {
    if (!docData) return null;
    const items = Array.isArray(docData.items) ? docData.items : [];
    const rowH = 38;
    const baseHeight = 420 + items.length * rowH + (docData.signatureData ? 120 : 0) + (docData.notes ? 70 : 0);
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = Math.max(640, baseHeight);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // רקע נייר נקי
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // כותרת מוסדית כהה עם פס בורדו עדין
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, canvas.width, 132);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(0, 132, canvas.width, 6);

    // סמל ספר מצויר בקווים נקיים בצד ימין
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(862, 34, 58, 64);
    ctx.beginPath();
    ctx.moveTo(891, 34);
    ctx.lineTo(891, 98);
    ctx.stroke();

    // טקסט כותרת
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px Heebo, Arial, sans-serif';
    ctx.fillText('הוצאת ספרי ישיבת ירוחם', 840, 62);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 18px Heebo, Arial, sans-serif';
    ctx.fillText(String(docData.docTitle || 'תעודת משלוח וחשבונית'), 840, 96);

    // פרטים משמאל בכותרת
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 16px Heebo, Arial, sans-serif';
    ctx.fillText(`מס׳ מסמך: ${docData.orderId || '—'}`, 44, 62);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 15px Heebo, Arial, sans-serif';
    ctx.fillText(`תאריך: ${docData.date || new Date().toLocaleDateString('he-IL')}`, 44, 92);

    // כרטיס נמען
    ctx.textAlign = 'right';
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(44, 162, 872, 64);
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(44, 162, 872, 64);
    ctx.fillStyle = '#475569';
    ctx.font = '600 14px Heebo, Arial, sans-serif';
    ctx.fillText('לכבוד:', 894, 186);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 20px Heebo, Arial, sans-serif';
    ctx.fillText(String(docData.recipient || 'לקוח / ספק'), 894, 213);

    // כותרת טבלת פריטים
    let y = 256;
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(44, y, 872, 40);
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 15px Heebo, Arial, sans-serif';
    ctx.fillText('#', 892, y + 26);
    ctx.fillText('שם הכותר', 845, y + 26);
    ctx.textAlign = 'center';
    ctx.fillText('כמות', 330, y + 26);
    ctx.fillText('מחיר יח׳', 205, y + 26);
    ctx.textAlign = 'left';
    ctx.fillText('סה"כ', 62, y + 26);
    y += 40;

    items.forEach((it, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#FAFAFA';
      ctx.fillRect(44, y, 872, rowH);
      ctx.strokeStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.moveTo(44, y + rowH);
      ctx.lineTo(916, y + rowH);
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.textAlign = 'right';
      ctx.font = '600 14px Heebo, Arial, sans-serif';
      ctx.fillText(String(idx + 1), 892, y + 24);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 15px Heebo, Arial, sans-serif';
      const title = String(it.name || it.title || '').slice(0, 48);
      ctx.fillText(title, 845, y + 24);

      ctx.textAlign = 'center';
      ctx.fillText(String(it.quantity ?? it.qty ?? 1), 330, y + 24);
      const uPrice = Number(it.price ?? it.unitPrice ?? 0);
      ctx.fillText(uPrice > 0 ? `₪${uPrice.toLocaleString()}` : '—', 205, y + 24);

      ctx.textAlign = 'left';
      ctx.font = 'bold 15px Heebo, Arial, sans-serif';
      const lTotal = Number(it.lineTotal ?? (uPrice * Number(it.quantity ?? it.qty ?? 1)));
      ctx.fillText(lTotal > 0 ? `₪${lTotal.toLocaleString()}` : '—', 62, y + 24);
      y += rowH;
    });

    y += 18;
    if (docData.notes) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(44, y, 872, 48);
      ctx.strokeStyle = '#E2E8F0';
      ctx.strokeRect(44, y, 872, 48);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#475569';
      ctx.font = '500 14px Heebo, Arial, sans-serif';
      ctx.fillText(`הערות: ${String(docData.notes).slice(0, 95)}`, 894, y + 30);
      y += 66;
    }

    if (Number(docData.totalAmount || 0) > 0) {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(44, y, 872, 54);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'bold 18px Heebo, Arial, sans-serif';
      ctx.fillText('סה"כ לתשלום:', 894, y + 34);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 24px Heebo, Arial, sans-serif';
      ctx.fillText(`₪${Number(docData.totalAmount).toLocaleString()}`, 64, y + 36);
      y += 74;
    }

    if (docData.signatureData) {
      await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          ctx.textAlign = 'right';
          ctx.fillStyle = '#334155';
          ctx.font = 'bold 14px Heebo, Arial, sans-serif';
          ctx.fillText(`אישור חתימה דיגיטלית — ${docData.signerName || docData.recipient} (${docData.signedAt || ''})`, 894, y + 22);
          ctx.strokeStyle = '#CBD5E1';
          ctx.strokeRect(44, y + 4, 210, 74);
          ctx.drawImage(img, 50, y + 8, 198, 66);
          y += 96;
          resolve();
        };
        img.onerror = resolve;
        img.src = docData.signatureData;
      });
    }

    // שורת סיום מוסדית
    ctx.textAlign = 'center';
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 13px Heebo, Arial, sans-serif';
    ctx.fillText('הוצאת ספרי ישיבת ירוחם · מסמך רשמי ממוחשב · לימוד תורה מתוך שמחה', canvas.width / 2, canvas.height - 22);

    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  };

  const handleShareBrandedDocWhatsApp = async (docData, downloadOnly = false) => {
    const blob = await generateBrandedDocumentImageBlob(docData);
    if (!blob) {
      showToast('לא ניתן להפיק את תמונת המסמך בדפדפן זה.', 'error');
      return;
    }
    const fileName = `YHY_${String(docData.orderId || Date.now()).replace(/[^\w-]/g, '')}.png`;
    const file = new File([blob], fileName, { type: 'image/png' });
    const summaryText =
      `הוצאת ספרי ישיבת ירוחם — ${docData.docTitle}\n` +
      `לכבוד: ${docData.recipient}\n` +
      `תאריך: ${docData.date} | מס׳: ${docData.orderId}\n` +
      (Number(docData.totalAmount || 0) > 0 ? `סה"כ: ₪${Number(docData.totalAmount).toLocaleString()}` : '');

    if (!downloadOnly && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: docData.docTitle, text: summaryText });
        showToast('תעודת המשלוח/חשבונית שותפה בהצלחה!', 'success');
        return;
      } catch {}
    }

    // הורדה + העתקת התמונה ללוח להדבקה ישירה בוואטסאפ שולחני (Ctrl+V)
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    if (!downloadOnly) {
      try {
        if (navigator.clipboard?.write && window.ClipboardItem) {
          await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
          showToast('התמונה הממותגת הועתקה ללוח והורדה! פותח וואטסאפ — לחץ Ctrl+V להדבקה.', 'success');
        } else {
          showToast('התמונה הורדה למחשב — צרף אותה בשיחת הוואטסאפ.', 'info');
        }
      } catch {
        showToast('התמונה הורדה למחשב — צרף אותה בשיחת הוואטסאפ.', 'info');
      }
      const phone = formatWhatsAppPhone(docData.phone || '');
      window.open(phone ? `https://wa.me/${phone}?text=${encodeURIComponent(summaryText)}` : `https://wa.me/?text=${encodeURIComponent(summaryText)}`, '_blank');
    } else {
      showToast('קובץ ה-PNG הממותג הורד בהצלחה!', 'success');
    }
  };

  // --- יעדי גיוס והקדשות למהדורות חדשות ---
  const handleAddDedication = async (e) => {
    e.preventDefault();
    if (!dedicationForm.donorName.trim()) return;
    const now = Date.now();
    const matchedTask = tasksList.find(t => t.id === dedicationForm.projectKey);
    const entry = {
      id: 'ded_' + now + '_' + Math.random().toString(36).slice(2, 6),
      projectKey: dedicationForm.projectKey || 'general',
      bookTitle: dedicationForm.bookTitle.trim() || matchedTask?.title || 'מהדורה כללית של ההוצאה',
      donorName: dedicationForm.donorName.trim(),
      donorPhone: (dedicationForm.donorPhone || '').trim(),
      amount: Math.max(0, Number(dedicationForm.amount || 0)),
      dedicationType: dedicationForm.dedicationType || 'לעילוי נשמת',
      dedicationText: (dedicationForm.dedicationText || '').trim(),
      paid: Boolean(dedicationForm.paid),
      date: new Date().toLocaleDateString('he-IL'),
      createdAt: now
    };
    setDedicationsList(prev => [entry, ...prev]);
    if (db && dbConnected) {
      try { await setDoc(getDocRef('editions_dedications', entry.id), entry); } catch {}
    }
    logAuditAction('הקדשות וגיוס', `הקדשה חדשה: ${entry.bookTitle}`, `${entry.dedicationType} — ${entry.donorName} (₪${entry.amount})`);
    setDedicationForm(prev => ({ ...prev, donorName: '', donorPhone: '', dedicationText: '' }));
    showToast(`ההקדשה של ${entry.donorName} נשמרה!`, 'success');
  };

  const handleSaveDedicationTarget = async (projectKey, targetAmount) => {
    const cleanAmt = Math.max(0, Number(targetAmount || 0));
    const next = { ...dedicationTargets, [projectKey]: cleanAmt };
    setDedicationTargets(next);
    if (db && dbConnected) {
      try { await setDoc(getDocRef('settings', 'dedication_targets'), next, { merge: true }); } catch {}
    }
    showToast('יעד הגיוס עודכן!', 'success');
  };

  const handleToggleDedicationPaid = async (ded) => {
    const nextPaid = !ded.paid;
    setDedicationsList(prev => prev.map(d => d.id === ded.id ? { ...d, paid: nextPaid } : d));
    if (db && dbConnected && ded.id) {
      try { await updateDoc(getDocRef('editions_dedications', ded.id), { paid: nextPaid }); } catch {}
    }
  };

  // --- ארגזי ספרים לקהילות ובתי כנסת (Community Book-Box) ---
  const handleCreateCommunityBox = async (e) => {
    e.preventDefault();
    if (!communityBoxForm.ambassadorName.trim() || !communityBoxForm.communityName.trim()) return;
    const validItems = (communityBoxForm.items || [])
      .map(it => {
        const b = inventoryList.find(x => x.id === it.bookId) || inventoryList[0];
        const qty = Math.max(1, Number(it.qty || 1));
        const unitPrice = b ? (getEffectiveBookPrices(b).yeshivaGuest || getEffectiveBookPrices(b).yeshiva || getEffectiveBookPrices(b).general) : 50;
        return b ? { bookId: b.id, title: b.title, sentQty: qty, returnedQty: 0, soldQty: 0, unitPrice } : null;
      })
      .filter(Boolean);
    if (validItems.length === 0) return;

    const now = Date.now();
    const totalSentCopies = validItems.reduce((s, it) => s + it.sentQty, 0);
    const boxObj = {
      id: 'cbox_' + now + '_' + Math.random().toString(36).slice(2, 6),
      ambassadorName: communityBoxForm.ambassadorName.trim(),
      communityName: communityBoxForm.communityName.trim(),
      city: (communityBoxForm.city || '').trim(),
      phone: (communityBoxForm.phone || '').trim(),
      seasonLabel: communityBoxForm.seasonLabel || 'כללי',
      items: validItems,
      totalSentCopies,
      totalReturnedCopies: 0,
      totalSoldCopies: 0,
      totalDueAmount: 0,
      paidAmount: 0,
      status: 'open', // 'open' | 'settled'
      date: new Date().toLocaleDateString('he-IL'),
      createdAt: now
    };

    if (communityBoxForm.deductFromWarehouse) {
      const deductItems = validItems.map(it => ({ bookId: it.bookId, title: it.title, qty: it.sentQty }));
      const { nextInventory, updatedBooks } = applySaleInventoryDeduction(inventoryList, deductItems);
      setInventoryList(nextInventory);
      if (db && dbConnected) {
        try {
          await Promise.all(updatedBooks.map(b => updateDoc(getDocRef('inventory', b.id), { publisherStock: b.publisherStock, updatedAt: now })));
        } catch {}
      }
    }

    setCommunityBoxes(prev => [boxObj, ...prev]);
    if (db && dbConnected) {
      try { await setDoc(getDocRef('community_boxes', boxObj.id), boxObj); } catch {}
    }
    logAuditAction('ארגזי קהילות', `שליחת ארגז קהילתי: ${boxObj.communityName}`, `שגריר: ${boxObj.ambassadorName} (${totalSentCopies} עותקים)`);
    setCommunityBoxForm({ ambassadorName: '', communityName: '', city: '', phone: '', seasonLabel: 'שבת בוגרים / חגים', deductFromWarehouse: true, items: [{ bookId: inventoryList[0]?.id || '', qty: 10 }] });
    showToast(`ארגז הספרים לקהילת "${boxObj.communityName}" נרשם בהצלחה!`, 'success');
  };

  const handleCloseCommunityBox = async (e) => {
    e.preventDefault();
    if (!closingBoxTarget) return;
    const now = Date.now();
    const updatedItems = (closingBoxTarget.items || []).map(it => {
      const ret = Math.max(0, Math.min(it.sentQty, Number(closingBoxReturns[it.bookId] ?? 0)));
      const sold = Math.max(0, it.sentQty - ret);
      return { ...it, returnedQty: ret, soldQty: sold };
    });
    const totalReturnedCopies = updatedItems.reduce((s, it) => s + it.returnedQty, 0);
    const totalSoldCopies = updatedItems.reduce((s, it) => s + it.soldQty, 0);
    const totalDueAmount = updatedItems.reduce((s, it) => s + it.soldQty * Number(it.unitPrice || 0), 0);

    // החזרת העותקים שלא נמכרו למלאי המחסן הראשי
    if (totalReturnedCopies > 0) {
      setInventoryList(prev => prev.map(b => {
        const retRow = updatedItems.find(it => it.bookId === b.id && it.returnedQty > 0);
        if (!retRow) return b;
        return { ...b, publisherStock: Number(b.publisherStock || 0) + retRow.returnedQty, updatedAt: now };
      }));
      if (db && dbConnected) {
        try {
          await Promise.all(
            updatedItems
              .filter(it => it.returnedQty > 0)
              .map(it => {
                const orig = inventoryList.find(b => b.id === it.bookId);
                return orig ? updateDoc(getDocRef('inventory', orig.id), { publisherStock: Number(orig.publisherStock || 0) + it.returnedQty, updatedAt: now }) : null;
              })
              .filter(Boolean)
          );
        } catch {}
      }
    }

    const updatedBox = {
      ...closingBoxTarget,
      items: updatedItems,
      totalReturnedCopies,
      totalSoldCopies,
      totalDueAmount,
      paidAmount: totalDueAmount,
      paymentMethod: closingBoxPaymentMethod,
      status: 'settled',
      settledDate: new Date().toLocaleDateString('he-IL'),
      settledAt: now
    };
    setCommunityBoxes(prev => prev.map(c => c.id === updatedBox.id ? updatedBox : c));
    if (db && dbConnected) {
      try { await updateDoc(getDocRef('community_boxes', updatedBox.id), updatedBox); } catch {}
    }

    // תיעוד המכירה בהכנסות הקופה לצורך סנכרון מלא בדאשבורד
    if (totalSoldCopies > 0 && totalDueAmount > 0) {
      const saleRecord = {
        id: 'pos_cbox_' + now,
        items: updatedItems.filter(it => it.soldQty > 0).map(it => ({
          bookId: it.bookId,
          title: it.title,
          qty: it.soldQty,
          unitPrice: it.unitPrice,
          lineTotal: it.soldQty * it.unitPrice
        })),
        subtotal: totalDueAmount,
        discountAmount: 0,
        totalAmount: totalDueAmount,
        priceMode: 'yeshivaGuest',
        paymentMethod: closingBoxPaymentMethod,
        buyerNote: `סגירת ארגז קהילתי: ${closingBoxTarget.communityName} (${closingBoxTarget.ambassadorName})`,
        date: new Date().toLocaleString('he-IL'),
        timestamp: now
      };
      setPosSales(prev => [saleRecord, ...prev]);
      if (db && dbConnected) {
        try { await setDoc(getDocRef('pos_sales', saleRecord.id), saleRecord); } catch {}
      }
    }

    logAuditAction('ארגזי קהילות', `סגירת חשבון ארגז: ${closingBoxTarget.communityName}`, `נמכרו ${totalSoldCopies} (₪${totalDueAmount.toLocaleString()}), הוחזרו ${totalReturnedCopies} למחסן`);
    setClosingBoxTarget(null);
    showToast(`החשבון נסגר! נרשמו ₪${totalDueAmount.toLocaleString()} והוחזרו ${totalReturnedCopies} ספרים למלאי.`, 'success');
  };

  // --- ספירה קולית רציפה במחסן (Continuous Voice Stock Count) ---
  const parseHebrewNumberToken = (tok) => {
    const clean = String(tok || '').trim();
    if (/^\d+$/.test(clean)) return Number(clean);
    const map = {
      'אפס': 0, 'אחד': 1, 'אחת': 1, 'שניים': 2, 'שתיים': 2, 'שתי': 2, 'שני': 2,
      'שלושה': 3, 'שלוש': 3, 'ארבעה': 4, 'ארבע': 4, 'חמישה': 5, 'חמש': 5,
      'שישה': 6, 'שש': 6, 'שבעה': 7, 'שבע': 7, 'שמונה': 8, 'תשעה': 9, 'תשע': 9,
      'עשרה': 10, 'עשר': 10, 'עשרים': 20, 'שלושים': 30, 'ארבעים': 40, 'חמישים': 50,
      'שישים': 60, 'שבעים': 70, 'שמונים': 80, 'תשעים': 90, 'מאה': 100, 'מאתיים': 200
    };
    return map[clean] ?? null;
  };

  const parseContinuousVoiceStockText = (rawText) => {
    const text = String(rawText || '').trim();
    if (!text) return [];
    const normalized = text
      .replace(/מאתיים/g, '200')
      .replace(/\bמאה\b/g, '100')
      .replace(/\bתשעים\b/g, '90')
      .replace(/\bשמונים\b/g, '80')
      .replace(/\bשבעים\b/g, '70')
      .replace(/\bשישים\b/g, '60')
      .replace(/\bחמישים\b/g, '50')
      .replace(/\bארבעים\b/g, '40')
      .replace(/\bשלושים\b/g, '30')
      .replace(/\bעשרים\b/g, '20')
      .replace(/\bעשרה\b|\bעשר\b/g, '10');

    // פיצול למקטעים שבהם מופיע ספר וכמות
    const rawChunks = normalized.split(/[,;\n]+|(?<=\d)\s+(?=[א-ת]{2,})/g).map(s => s.trim()).filter(Boolean);
    const parsed = [];

    rawChunks.forEach(chunk => {
      const nums = chunk.match(/\d+/g);
      if (!nums || nums.length === 0) return;
      const qty = Number(nums[nums.length - 1]);
      if (isNaN(qty)) return;
      const titleFrag = chunk.replace(/\d+/g, '').replace(/עותקים|עותק|יחידות|מדף|במלאי|ספרים|ספר/g, '').trim();
      if (titleFrag.length < 2) return;

      const matched = inventoryList
        .map(b => {
          const normTitle = normalizeBookTitle(b.title);
          const fragWords = normalizeBookTitle(titleFrag).split(' ').filter(w => w.length >= 2);
          let score = 0;
          if (normTitle.includes(normalizeBookTitle(titleFrag))) score += 10;
          fragWords.forEach(w => { if (normTitle.includes(w)) score += 3; });
          return { book: b, score };
        })
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score)[0]?.book;

      if (matched) {
        const existingIdx = parsed.findIndex(p => p.bookId === matched.id);
        const item = {
          bookId: matched.id,
          title: matched.title,
          currentStock: Number(matched.publisherStock || 0),
          qty,
          rawPhrase: chunk
        };
        if (existingIdx >= 0) parsed[existingIdx] = item;
        else parsed.push(item);
      }
    });
    return parsed;
  };

  const handleToggleContinuousVoiceCount = async () => {
    if (voiceCountListening) {
      try { voiceCountRecRef.current?.stop(); } catch {}
      voiceCountRecRef.current = null;
      setVoiceCountListening(false);
      return;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('דפדפן זה אינו תומך בתמלול קולי — ניתן להקליד או להדביק רשימת ספירה בתיבה.', 'warning');
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = 'he-IL';
      rec.continuous = true;
      rec.interimResults = true;
      voiceCountRecRef.current = rec;
      rec.onresult = (ev) => {
        let txt = '';
        for (let i = 0; i < ev.results.length; i++) {
          txt += (ev.results[i][0]?.transcript || '') + ' ';
        }
        const cleaned = txt.trim();
        setVoiceCountTranscript(cleaned);
        const parsed = parseContinuousVoiceStockText(cleaned);
        if (parsed.length > 0) setVoiceCountQueue(parsed);
      };
      rec.onerror = () => {
        setVoiceCountListening(false);
      };
      rec.onend = () => {
        setVoiceCountListening(false);
      };
      rec.start();
      setVoiceCountListening(true);
    } catch {
      showToast('לא ניתן להפעיל מיקרופון.', 'error');
    }
  };

  const handleCommitVoiceCountQueue = async () => {
    if (voiceCountQueue.length === 0) return;
    const now = Date.now();
    const updatesMap = {};
    voiceCountQueue.forEach(item => {
      updatesMap[item.bookId] = voiceCountMode === 'add'
        ? Math.max(0, Number(item.currentStock || 0) + Number(item.qty || 0))
        : Math.max(0, Number(item.qty || 0));
    });

    setInventoryList(prev => prev.map(b => updatesMap[b.id] !== undefined ? { ...b, publisherStock: updatesMap[b.id], updatedAt: now } : b));
    if (db && dbConnected) {
      try {
        await Promise.all(
          Object.entries(updatesMap).map(([id, stockVal]) =>
            updateDoc(getDocRef('inventory', id), { publisherStock: stockVal, updatedAt: now })
          )
        );
      } catch {}
    }

    logAuditAction(
      'ספירה קולית',
      `עדכון ${voiceCountQueue.length} מדפים בספירה קולית רציפה`,
      voiceCountQueue.map(x => `${x.title}: ${updatesMap[x.bookId]}`).join(', ')
    );
    showToast(`עודכנו ${voiceCountQueue.length} כותרים במחסן בבת אחת!`, 'success');
    if (voiceCountListening) {
      try { voiceCountRecRef.current?.stop(); } catch {}
      setVoiceCountListening(false);
    }
    setVoiceCountQueue([]);
    setVoiceCountTranscript('');
    setIsContinuousVoiceCountOpen(false);
  };

  const handleCompletePosSale = async () => {
    if (posCart.length === 0) return;

    const saleItems = posCart.map(item => {
      const unitPrice = getPosCartItemPrice(item, posPriceMode);
      const qty = Math.max(1, Number(item.qty || 1));
      return {
        bookId: item.bookId,
        title: item.title,
        qty,
        unitPrice,
        lineTotal: Number((unitPrice * qty).toFixed(2))
      };
    });

    const subtotal = saleItems.reduce((s, it) => s + it.lineTotal, 0);
    const rawDisc = Math.max(0, Number(posDiscountValue || 0));
    const discountAmt = posDiscountType === 'pct'
      ? Math.round((subtotal * Math.min(100, rawDisc)) / 100)
      : Math.min(subtotal, rawDisc);
    const afterDiscount = Math.max(0, Number((subtotal - discountAmt).toFixed(2)));
    const voucherUsedAmount = appliedPosVoucher
      ? Math.min(afterDiscount, Number(appliedPosVoucher.remainingBalance || 0))
      : 0;
    const totalAmount = Math.max(0, Number((afterDiscount - voucherUsedAmount).toFixed(2)));

    const { nextInventory, updatedBooks } = applySaleInventoryDeduction(inventoryList, saleItems);
    setInventoryList(nextInventory);

    const now = Date.now();
    const selectedCust = customersList.find(c => c.id === selectedPosCustomerId);
    const saleObj = {
      id: 'pos_' + now + '_' + Math.random().toString(36).slice(2, 6),
      items: saleItems,
      subtotal,
      discountType: posDiscountType,
      discountValue: rawDisc,
      discountAmount: discountAmt,
      voucherCode: appliedPosVoucher?.code || '',
      voucherUsedAmount,
      totalAmount,
      priceMode: posPriceMode,
      paymentMethod: voucherUsedAmount > 0 && totalAmount === 0 ? 'שובר מתנה' : posPaymentMethod,
      buyerNote: posBuyerNote.trim(),
      buyerPhone: selectedCust?.phone || '',
      customerId: selectedPosCustomerId || '',
      eventName: activeEventName || '',
      user: currentUserName,
      date: new Date().toLocaleString('he-IL'),
      timestamp: now
    };

    // עדכון יתרת שובר מתנה אם מומש בעסקה זו
    if (appliedPosVoucher && voucherUsedAmount > 0) {
      const nextBalance = Math.max(0, Number((Number(appliedPosVoucher.remainingBalance || 0) - voucherUsedAmount).toFixed(2)));
      const nextStatus = nextBalance <= 0 ? 'redeemed' : 'partial';
      const nextHistory = [
        ...(appliedPosVoucher.history || []),
        { date: new Date().toLocaleDateString('he-IL'), action: `מימוש בקופה (${saleItems.map(i => i.title).join(', ')})`, delta: -voucherUsedAmount, balance: nextBalance }
      ];
      setVouchersList(prev => prev.map(v => v.id === appliedPosVoucher.id ? { ...v, remainingBalance: nextBalance, status: nextStatus, history: nextHistory } : v));
      if (db && dbConnected && appliedPosVoucher.id) {
        try {
          await updateDoc(getDocRef('gift_vouchers', appliedPosVoucher.id), { remainingBalance: nextBalance, status: nextStatus, history: nextHistory });
        } catch {}
      }
    }

    setPosSales(prev => [saleObj, ...prev]);
    setLastPosSaleReceipt(saleObj);

    if (db && dbConnected) {
      try {
        await setDoc(getDocRef('pos_sales', saleObj.id), saleObj);
        await Promise.all(
          updatedBooks.map(b => updateDoc(getDocRef('inventory', b.id), { publisherStock: b.publisherStock, updatedAt: now }))
        );
      } catch {}
    }

    logAuditAction(
      'קופה',
      `מכירה בקופה: ₪${totalAmount.toLocaleString()} (${saleObj.paymentMethod})${voucherUsedAmount > 0 ? ` + שובר ${appliedPosVoucher.code} (₪${voucherUsedAmount})` : ''}`,
      saleItems.map(i => `${i.title} ×${i.qty}`).join(', ') + (saleObj.buyerNote ? ` · ${saleObj.buyerNote}` : '')
    );
    playPosTone('sale');
    setPosCart([]);
    setPosDiscountValue(0);
    setPosBuyerNote('');
    setSelectedPosCustomerId('');
    setPosVoucherCodeInput('');
    setAppliedPosVoucher(null);
    showToast(`המכירה ע"ס ₪${totalAmount.toLocaleString()} נרשמה והמלאי עודכן!`, 'success');
  };

  // --- מנוע עוזר AI בשפה חופשית, ניתוח עסקי מתקדם וביצוע פקודות ---
  const handleAskAiAssistant = (rawQuestion) => {
    const q = String(rawQuestion || aiQueryText || '').trim();
    if (!q) return;
    setAiQueryText('');
    const normQ = q.toLowerCase();
    let answer = '';
    let actions = [];

    const autoSeason = detectAutoPeakSeason();
    const hebrewWindow = getHebrewOpportunityWindow();
    const isPeak = peakSeasonMode || autoSeason.active;
    const effThreshold = (b) => (isPeak && isSeasonalTitle(b?.title)) ? Math.max(150, Number(b?.threshold || 30)) : Number(b?.threshold || 30);

    // א. הנפקת שובר מתנה / זיכוי דיגיטלי מתוך הצ'אט
    if ((normQ.includes('קופון') || normQ.includes('שובר')) && (normQ.includes('הנפק') || normQ.includes('תנפיק') || normQ.includes('צור') || normQ.includes('פתח') || normQ.includes('לזכות') || normQ.includes('עבור') || /\d{2,4}/.test(normQ))) {
      const amtMatch = q.match(/(\d{2,4})\s*(?:ש"ח|שח|שקל|₪)?/);
      if (amtMatch && (normQ.includes('הנפק') || normQ.includes('תנפיק') || normQ.includes('צור'))) {
        const amt = Math.max(10, Number(amtMatch[1]));
        const nameMatch = q.match(/(?:עבור|לכבוד|ל)\s+([א-ת"'\s]{2,24}?)(?:\s+בסך|\s+על\s+סך|\s+\d|$)/i);
        const recName = nameMatch?.[1]?.trim() || 'אורח / בוגר הישיבה';
        const now = Date.now();
        const code = `YHY-${Math.floor(1000 + Math.random() * 9000)}`;
        const vEntry = {
          id: 'vch_' + now + '_' + Math.random().toString(36).slice(2, 6),
          code,
          recipientName: recName,
          recipientPhone: '',
          initialAmount: amt,
          remainingBalance: amt,
          message: 'הופק דרך העוזר החכם — הוצאת ספרי ישיבת ירוחם',
          notes: 'נוצר בפקודת AI',
          status: 'active',
          history: [{ date: new Date().toLocaleDateString('he-IL'), action: 'הנפקת שובר (AI)', delta: amt, balance: amt }],
          createdAt: now,
          date: new Date().toLocaleDateString('he-IL'),
          createdBy: currentUserName
        };
        setVouchersList(prev => [vEntry, ...prev]);
        if (db && dbConnected) {
          try { setDoc(getDocRef('gift_vouchers', vEntry.id), vEntry); } catch {}
        }
        logAuditAction('שוברי מתנה (AI)', `הנפקת שובר ${code}`, `${recName} — ₪${amt}`);
        answer = `הונפק שובר מתנה חדש בהצלחה:\n• קוד שובר: ${code}\n• ע"ש: ${recName}\n• סכום זיכוי זמין: ₪${amt.toLocaleString()}\nניתן לממש אותו מיידית בקופה המהירה או לשלוח עותק דיגיטלי דרך מנהל השוברים.`;
        actions = [
          { label: 'פתח ניהול שוברי מתנה', type: 'open_vouchers' },
          { label: 'עבור לקופה למימוש', type: 'go_tab', payload: 'pos' }
        ];
        setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
        return;
      }
      const activeVouchers = vouchersList.filter(v => Number(v.remainingBalance || 0) > 0);
      const totalVchBalance = activeVouchers.reduce((s, v) => s + Number(v.remainingBalance || 0), 0);
      answer = `מצב שוברי המתנה והזיכוי:\n• שוברים פעילים למימוש: ${activeVouchers.length} (יתרה מצטברת: ₪${totalVchBalance.toLocaleString()})\n• סה"כ שוברים שהונפקו: ${vouchersList.length}`;
      actions = [{ label: 'פתח מחולל שוברי מתנה', type: 'open_vouchers' }];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    // ב. חישוב משקל משלוח / ספרים לפי עמודים או כמות מתוך הצ'אט
    if (normQ.includes('עמוד') && (normQ.includes('שוקל') || normQ.includes('משקל'))) {
      const pMatch = q.match(/(\d{2,4})\s*עמוד/);
      const pages = pMatch ? Number(pMatch[1]) : 320;
      const binding = normQ.includes('רכה') ? 'soft' : normQ.includes('חוברת') ? 'booklet' : 'hard';
      const gsm = normQ.includes('100') ? 100 : normQ.includes('80') ? 80 : 90;
      const estGr = calculateWeightFromPagesGr({ pages, paperGsm: gsm, bindingType: binding });
      const per15Kg = Math.max(1, Math.floor((15000 - 450) / estGr));
      answer =
        `חישוב משקל ספר לפי מפרט דפוס (${pages} עמודים, נייר ${gsm} גרם, ${binding === 'soft' ? 'כריכה רכה' : binding === 'booklet' ? 'חוברת' : 'כריכה קשה'}):\n` +
        `• משקל מוערך לספר בודד: ~${estGr.toLocaleString()} גרם (${(estGr / 1000).toFixed(2)} ק"ג)\n` +
        `• כמות מקסימלית בארגז סטנדרטי (עד 15 ק"ג): עד ${per15Kg} עותקים בארגז.`;
      actions = [{ label: 'פתח מחשבון משקל וארגזים', type: 'open_box_calc' }];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    if (normQ.includes('שוקל') || normQ.includes('משקל') || normQ.includes('ארגז')) {
      const qtyMatch = q.match(/(\d{1,4})/);
      const qty = qtyMatch ? Math.max(1, Number(qtyMatch[1])) : 20;
      const bMatch = inventoryList.find(b => {
        const words = normalizeBookTitle(b.title).split(' ').filter(w => w.length >= 3);
        return words.some(w => normQ.includes(w.toLowerCase()));
      });
      if (bMatch) {
        const unitGr = getBookEstimatedWeightGr(bMatch, inventoryList);
        const netKg = (unitGr * qty) / 1000;
        const boxesNeeded = Math.max(1, Math.ceil((unitGr * qty) / (15000 - 450)));
        const grossKg = netKg + boxesNeeded * 0.45;
        answer =
          `אומדן משקל משלוח עבור ${qty} עותקים של "${bMatch.title}":\n` +
          `• משקל ליחידה: ${unitGr} גרם\n` +
          `• משקל ספרים נטו: ${netKg.toFixed(2)} ק"ג\n` +
          `• ארגזים נדרשים (מגבלת 15 ק"ג): ${boxesNeeded} ארגזים\n` +
          `• משקל כולל עם קרטונים (ברוטו): ${grossKg.toFixed(2)} ק"ג`;
        actions = [{ label: 'פתח במחשבון המשלוח', type: 'open_box_calc' }];
        setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
        return;
      }
      if (normQ.includes('ארגזי קהילות') || normQ.includes('שגריר')) {
        const openBoxes = communityBoxes.filter(c => c.status !== 'settled');
        const settledTotal = communityBoxes.filter(c => c.status === 'settled').reduce((s, c) => s + Number(c.totalDueAmount || 0), 0);
        answer =
          `תמונת מצב ארגזי ספרים לקהילות ובתי כנסת:\n` +
          `• ארגזים פתוחים אצל שגרירים כעת: ${openBoxes.length}\n` +
          `• סה"כ עותקים בשטח אצל שגרירים: ${openBoxes.reduce((s, c) => s + Number(c.totalSentCopies || 0), 0)}\n` +
          `• סה"כ גבייה מארגזים שנסגרו: ₪${settledTotal.toLocaleString()}`;
        actions = [{ label: 'עבור לניהול ארגזי קהילות', type: 'go_tab', payload: 'community_boxes' }];
        setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
        return;
      }
    }

    // ג. הקדשות, גיוס למהדורות, לוח עברי, גיאוגרפיה וספירה קולית
    if (normQ.includes('הקדש') || normQ.includes('גיוס') || normQ.includes('לעילוי') || normQ.includes('תורם')) {
      const totalRaised = dedicationsList.filter(d => d.paid).reduce((s, d) => s + Number(d.amount || 0), 0);
      const pendingRaised = dedicationsList.filter(d => !d.paid).reduce((s, d) => s + Number(d.amount || 0), 0);
      answer =
        `מצב גיוס והקדשות למהדורות חדשות:\n` +
        `• סה"כ גויס ושולם: ₪${totalRaised.toLocaleString()} (${dedicationsList.length} הקדשות רשומות)\n` +
        (pendingRaised > 0 ? `• התחייבויות פתוחות לגבייה: ₪${pendingRaised.toLocaleString()}\n` : '') +
        (dedicationsList.slice(0, 3).map(d => `  - ${d.dedicationType}: ${d.donorName} (${d.bookTitle}) — ₪${Number(d.amount || 0).toLocaleString()}`).join('\n') || '  - עדיין לא הוזנו הקדשות.');
      actions = [{ label: 'פתח ניהול הקדשות ויעדי גיוס', type: 'open_dedications' }];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    if (normQ.includes('חלון הזדמנות') || normQ.includes('עברי') || normQ.includes('קמפיין בזק') || normQ.includes('מועד')) {
      answer =
        `${hebrewWindow.title} (${hebrewWindow.hebrewDateText}):\n` +
        `• ${hebrewWindow.subtitle}\n\n` +
        `נוסח מוצע לקמפיין בזק:\n"${hebrewWindow.campaignTemplate}"`;
      actions = [
        { label: 'שגר קמפיין בזק לבוגרים', type: 'open_flash_campaign' },
        { label: 'הפעל מצב עונה בוערת', type: 'go_tab', payload: 'inventory' }
      ];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    if (normQ.includes('מפת חום') || normQ.includes('ריכוז') || normQ.includes('איפה הבוגרים') || normQ.includes('אזור') || normQ.includes('גיאוגרפי')) {
      const topRegs = geoHeatmapData.regions.slice(0, 4);
      answer =
        `ניתוח ריכוזים גיאוגרפיים של קוראים, בוגרים ומזמינים:\n` +
        topRegs.map((r, i) => `${i + 1}. ${r.name}: ${r.totalTouchpoints} נקודות קשר (${r.orders} הזמנות אתר, ${r.customers} לקוחות, ${r.subscribers} מנויים)`).join('\n');
      actions = [{ label: 'פתח מפת חום גיאוגרפית מלאה', type: 'open_geo' }];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    if (normQ.includes('ספירה קולית') || normQ.includes('ספור מדפים') || normQ.includes('ספירת מלאי בקול')) {
      setIsAiAssistantOpen(false);
      setIsContinuousVoiceCountOpen(true);
      showToast('נפתח מסך הספירה הקולית הרציפה במחסן.', 'info');
      return;
    }

    // 0. ביצוע פעולות אמיתיות במערכת מתוך הצ'אט (עדכון מלאי / רשימת המתנה / פקודות קונטקסטואליות)
    const stockDeltaMatch = q.match(/(תוסיף|הוסף|עדכן\s*\+|תוריד|הורד|הפחת)\s+(\d+)\s*(?:עותק(?:ים)?|יח(?:ידות)?|ספר(?:ים)?)?\s*(?:של|ל|מ|את)?\s*(.+?)(?:\s+למחסן|\s+מהמחסן|\s+במחסן|$)/i);
    if (stockDeltaMatch && (normQ.includes('עותק') || normQ.includes('מחסן') || normQ.includes('מלאי'))) {
      const qty = Math.max(1, Number(stockDeltaMatch[2] || 0));
      const isDeduct = stockDeltaMatch[1].includes('תוריד') || stockDeltaMatch[1].includes('הורד') || stockDeltaMatch[1].includes('הפחת');
      const bookQuery = (stockDeltaMatch[3] || '').trim();
      const targetBook = inventoryList.find(b => {
        const words = normalizeBookTitle(b.title).split(' ').filter(w => w.length >= 3);
        return normalizeBookTitle(b.title).includes(normalizeBookTitle(bookQuery)) || words.some(w => bookQuery.includes(w));
      });
      if (targetBook && qty > 0) {
        const now = Date.now();
        const prevStock = Number(targetBook.publisherStock || 0);
        const nextStock = isDeduct ? Math.max(0, prevStock - qty) : prevStock + qty;
        setInventoryList(prev => prev.map(b => b.id === targetBook.id ? { ...b, publisherStock: nextStock, updatedAt: now } : b));
        if (db && dbConnected && targetBook.id) {
          try { updateDoc(getDocRef('inventory', targetBook.id), { publisherStock: nextStock, updatedAt: now }); } catch {}
        }
        logAuditAction('עוזר AI', `עדכון מלאי מפקודת AI: ${targetBook.title}`, `${isDeduct ? '-' : '+'}${qty} עותקים (${prevStock} ← ${nextStock})`);
        showToast(`מלאי "${targetBook.title}" עודכן ל-${nextStock} עותקים!`, 'success');
        answer = `✅ בוצע! עודכן מלאי המחסן עבור *"${targetBook.title}"*:\n• כמות קודמת: ${prevStock}\n• שינוי: ${isDeduct ? `-${qty}` : `+${qty}`}\n• מלאי חדש במחסן: *${nextStock} עותקים*`;
        actions = [{ label: 'פתח כרטסת ספר 360°', type: 'open_book360', payload: targetBook.id }, { label: 'עבור למלאי', type: 'go_tab', payload: 'inventory' }];
        setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
        return;
      }
    }

    if ((normQ.includes('תרשום') || normQ.includes('רשום') || normQ.includes('הוסף')) && (normQ.includes('המתנה') || normQ.includes('ממתינ'))) {
      const phoneMatch = q.match(/(05\d[\d-]{7,8}|\+972\d[\d-]{7,8})/);
      const matchedWaitBook = inventoryList.find(b => {
        const words = normalizeBookTitle(b.title).split(' ').filter(w => w.length >= 3);
        return words.some(w => normQ.includes(w.toLowerCase()));
      });
      if (matchedWaitBook) {
        let namePart = q
          .replace(/(תרשום|רשום|הוסף)\s+(את\s+)?/i, '')
          .replace(phoneMatch ? phoneMatch[0] : '', '')
          .replace(/ל?רשימת\s+המתנה.*/i, '')
          .trim();
        if (!namePart || namePart.length < 2) namePart = 'לקוח מהעוזר הקולי';
        const now = Date.now();
        const entry = {
          id: 'wait_' + now + '_' + Math.random().toString(36).slice(2, 6),
          bookId: matchedWaitBook.id,
          bookTitle: matchedWaitBook.title,
          customerName: namePart,
          phone: phoneMatch ? phoneMatch[0] : '',
          quantity: 1,
          notes: 'נרשם דרך עוזר ה-AI',
          notified: false,
          notifiedAt: null,
          date: new Date().toLocaleDateString('he-IL'),
          createdAt: now
        };
        setWaitlist(prev => [entry, ...prev]);
        if (db && dbConnected) {
          try { setDoc(getDocRef('waitlist', entry.id), entry); } catch {}
        }
        logAuditAction('רשימת המתנה (AI)', `נוסף ממתין: ${matchedWaitBook.title}`, `${entry.customerName} ${entry.phone}`);
        showToast(`${entry.customerName} נרשם לרשימת ההמתנה של "${matchedWaitBook.title}"!`, 'success');
        answer = `🔔 נרשם בהצלחה לרשימת ההמתנה!\n• לקוח: ${entry.customerName}${entry.phone ? ` (${entry.phone})` : ''}\n• ספר: ${matchedWaitBook.title}\n• כשתקלטו הדפסה חדשה תופיע התראה לשליחת וואטסאפ.`;
        actions = [{ label: `פתח רשימת המתנה: ${matchedWaitBook.title}`, type: 'open_waitlist', payload: matchedWaitBook.id }];
        setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
        return;
      }
    }

    if (normQ.includes('המלץ אילו ספרים להדפיס') || (normQ.includes('המלץ') && normQ.includes('להדפיס'))) {
      const printRecs = inventoryList.map(b => {
        const normT = normalizeBookTitle(b.title);
        let sold = 0;
        posSales.forEach(s => (s.items || []).forEach(it => { if (it.bookId === b.id || normalizeBookTitle(it.title) === normT) sold += Number(it.qty || 0); }));
        ordersList.filter(o => !o.isTest).forEach(o => (o.items || []).forEach(it => { if (normalizeBookTitle(it.name) === normT) sold += Number(it.quantity || 0); }));
        supplierLogs.filter(l => l.type !== 'return').forEach(log => {
          String(log.details || '').split('\n').forEach(line => {
            const m = line.match(/^\d+\.\s*(.+?)\s*[—–-]\s*(\d+)\s*עותקים/);
            if (m && normalizeBookTitle(m[1]) === normT) sold += Number(m[2] || 0);
          });
        });
        const pace = sold > 0 ? Math.max(0.15, sold / 60) : 0.25;
        const stock = calculateTotalStock(b);
        const daysLeft = Math.round(stock / pace);
        const recQty = Math.max(200, Math.ceil((360 * pace - stock) / 50) * 50);
        return { id: b.id, title: b.title, stock, sold, daysLeft, recQty, isLow: stock < effThreshold(b) };
      }).sort((a, b) => (a.isLow === b.isLow ? a.daysLeft - b.daysLeft : a.isLow ? -1 : 1)).slice(0, 5);
      answer =
        `🖨️ המלצת AI להדפסות דחופות (מלאי מול קצב מכירות):\n` +
        printRecs.map((r, i) => `${i + 1}. *${r.title}* — נותרו ${r.stock} עותקים (~${r.daysLeft} ימים) · מומלץ להדפיס: *${r.recQty.toLocaleString()}* עותקים`).join('\n');
      actions = [
        { label: 'פתח סימולטור הדפסה מול מלאי', type: 'open_print_planner' },
        { label: 'השווה הצעות מדפוסים', type: 'go_tab', payload: 'print_quotes' }
      ];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    if (normQ.includes('סיכום מנהלים') || normQ.includes('דוח מנהלים')) {
      answer =
        `🏛️ סיכום מנהלים חכם — הוצאת ספרי ישיבת ירוחם:\n` +
        `• שווי מלאי כולל: ₪${totalRetailValue.toLocaleString()} (${totalCopiesInSystem.toLocaleString()} עותקים)\n` +
        `• סה"כ הכנסות מתועדות: ₪${Math.round(salesAnalytics.totalGrossRevenue).toLocaleString()} | רווח נקי משוער: ₪${Math.round(salesAnalytics.netProfitEstimate).toLocaleString()}\n` +
        `• יתרת גבייה מספקים: ₪${totalOpenSupplierDebt.toLocaleString()}\n` +
        `• הזמנות ממתינות לליקוט: ${pendingOrders.length} | מנויים פעילים: ${subscribersList.filter(s => s.status === 'active').length} | ספרים מתחת לרף: ${lowStockBooks.length}`;
      actions = [
        { label: 'ייצא דוח הנהלת חשבונות CSV', type: 'export_accounting' },
        { label: 'תחקור רווחיות בדאשבורד', type: 'drilldown', payload: 'revenue' }
      ];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    if (normQ.includes('נתח חובות') || (normQ.includes('חובות') && normQ.includes('גבייה'))) {
      const now = Date.now();
      const dayMs = 24 * 60 * 60 * 1000;
      const debtors = suppliersList
        .map(s => {
          const oldest = supplierLogs.filter(l => (l.supplierName || '').trim() === (s.name || '').trim() && getLogRemainingDebt(l) > 0).sort((a, b) => Number(a.timestamp || 0) - Number(b.timestamp || 0))[0];
          const ageDays = oldest ? Math.floor((now - Number(oldest.timestamp || now)) / dayMs) : 0;
          return { supplier: s, name: s.name, debt: getSupplierOpenDebt(s.name), ageDays };
        })
        .filter(x => x.debt > 0)
        .sort((a, b) => b.ageDays - a.ageDays || b.debt - a.debt);
      answer = debtors.length === 0
        ? '✅ אין כרגע יתרות חוב פתוחות מספקים! מצב הגבייה נקי.'
        : `💳 ניתוח חובות וגבייה מספקים (סה"כ ₪${totalOpenSupplierDebt.toLocaleString()}):\n` +
          debtors.map((d, i) => `${i + 1}. *${d.name}* — ₪${d.debt.toLocaleString()} (${d.ageDays} ימים פתוחים${d.ageDays >= 30 ? ' ⚠️ דחוף' : ''})`).join('\n') +
          `\n\n💬 נוסח מוכן לשליחה לגדול החייבים (${debtors[0].name}):\n"שלום ${debtors[0].supplier.contact || debtors[0].name}, תזכורת נעימה מהוצאת ישיבת ירוחם על יתרה פתוחה בסך ₪${debtors[0].debt.toLocaleString()}."`;
      actions = [
        { label: 'פתח תחקור חובות ושלח וואטסאפ', type: 'drilldown', payload: 'debt' },
        { label: `דף חשבון: ${debtors[0]?.name || ''}`, type: 'open_statement', payload: debtors[0]?.supplier?.id }
      ].filter(a => a.payload);
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    // 1. פקודות ביצוע וקישורים ישירים
    if (normQ.includes('פתח קופה') || normQ.includes('עבור לקופה') || (normQ.includes('דוכן') && normQ.includes('פתח'))) {
      setActiveTab('pos');
      setIsAiAssistantOpen(false);
      showToast('עברנו למסך הקופה המהירה!', 'success');
      return;
    }
    if (normQ.includes('פתח מלאי') || normQ.includes('עבור למלאי') || normQ.includes('טבלת מלאי')) {
      setActiveTab('inventory');
      setIsAiAssistantOpen(false);
      return;
    }
    if (normQ.includes('הראה ספרים שאזלו') || normQ.includes('ספרים שאזלו') || normQ.includes('אזלו מהמלאי')) {
      const outBooks = inventoryList.filter(b => calculateTotalStock(b) === 0);
      answer = outBooks.length === 0
        ? '✅ אין כרגע ספרים עם מלאי 0 מוחלט במערכת!'
        : `🚨 ${outBooks.length} ספרים אזלו מהמלאי:\n${outBooks.map(b => `• ${b.title} (מחסן: 0, ממתינים: ${waitlist.filter(w => w.bookId === b.id && !w.notified).length})`).join('\n')}`;
      actions = [
        { label: 'עבור למלאי (סינון מלאי נמוך)', type: 'filter_low' },
        { label: 'פתח סימולטור הדפסה', type: 'open_print_planner' }
      ];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }
    if (normQ.includes('דף חשבון') && (normQ.includes('ספק') || suppliersList.some(s => s.name && normQ.includes(s.name.toLowerCase())))) {
      const supMatch = suppliersList.find(s => s.name && normQ.includes(s.name.toLowerCase())) || suppliersList.find(s => getSupplierOpenDebt(s.name) > 0) || suppliersList[0];
      if (supMatch) {
        answer = `📄 מוכן לפתוח את דף החשבון החודשי של "${supMatch.name}" (יתרה פתוחה: ₪${getSupplierOpenDebt(supMatch.name).toLocaleString()}).`;
        actions = [{ label: `פתח דף חשבון: ${supMatch.name}`, type: 'open_statement', payload: supMatch.id }];
        setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
        return;
      }
    }
    if (normQ.includes('רשימת המתנה') || normQ.includes('הוסף לממתינים') || normQ.includes('ממתינים')) {
      const bookMatch = inventoryList.find(b => normalizeBookTitle(b.title).split(' ').filter(w => w.length >= 3).some(w => normQ.includes(w.toLowerCase())));
      if (bookMatch && (normQ.includes('הוסף') || normQ.includes('פתח'))) {
        answer = `🔔 אפשר לרשום לקוח לרשימת ההמתנה עבור "${bookMatch.title}" ישירות בלחיצה למטה:`;
        actions = [{ label: `פתח רשימת המתנה: ${bookMatch.title}`, type: 'open_waitlist', payload: bookMatch.id }];
        setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
        return;
      }
      const pendingWaiters = waitlist.filter(w => !w.notified);
      answer = pendingWaiters.length === 0
        ? '✅ אין כרגע לקוחות ממתינים שטרם עודכנו.'
        : `🔔 יש ${pendingWaiters.length} בקשות ממתינים פתוחות:\n${pendingWaiters.slice(0, 8).map(w => `• ${w.customerName} (×${w.quantity}) — ${w.bookTitle}`).join('\n')}`;
      actions = [{ label: 'עבור לניהול מלאי', type: 'go_tab', payload: 'inventory' }];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }
    if (normQ.includes('להיום') || normQ.includes('מכירות היום') || normQ.includes('סיכום יומי')) {
      answer =
        `📅 סיכום פעילות להיום (${dailySummaryData.dateLabel}):\n` +
        `• עסקאות בדוכן (POS): ${dailySummaryData.posCount} עסקאות — ₪${dailySummaryData.posTotal.toLocaleString()}\n` +
        `• הזמנות מאתר הישיבה: ${dailySummaryData.ordersCount} הזמנות — ₪${dailySummaryData.webTotal.toLocaleString()}\n` +
        `• סה"כ הכנסות היום: ₪${dailySummaryData.grandTotal.toLocaleString()}` +
        (dailySummaryData.booksSold.length > 0 ? `\n\nספרים שנמכרו היום:\n${dailySummaryData.booksSold.map(b => `• ${b.title}: ${b.qty}`).join('\n')}` : '');
      actions = [{ label: 'פתח דוח סיכום יומי לוואטסאפ', type: 'open_daily_report' }];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }
    if (normQ.includes('צור גיבוי') || normQ.includes('שמור גיבוי')) {
      createAutoSnapshot('גיבוי יזום דרך עוזר AI', false);
      answer = '🛡️ נוצרה ונשמרה נקודת שחזור חדשה למערכת בהצלחה!';
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer }]);
      return;
    }

    // 2. אנליטיקת רווחיות השוואתית ותחזית אזילה
    if (normQ.includes('שולי רווח') || normQ.includes('השווא') || normQ.includes('הכי רווחי')) {
      const marginList = inventoryList
        .map(b => {
          const eff = getEffectiveBookPrices(b);
          const cost = Number(b.productionCost || findMatchingCatalogBook(b.title)?.productionCost || 0);
          const price = eff.general || eff.yeshiva || 0;
          const margin = price > 0 ? Math.round(((price - cost) / price) * 100) : 0;
          return { title: b.title, price, cost, margin, profitPerUnit: Number((price - cost).toFixed(2)) };
        })
        .filter(x => x.price > 0)
        .sort((a, b) => b.margin - a.margin)
        .slice(0, 6);
      answer = `📈 השוואת שולי רווח בין ספרי ההוצאה (מחיר צרכן מול עלות הפקה):\n` +
        marginList.map((m, idx) => `${idx + 1}. ${m.title}: רווח ${m.margin}% (₪${m.profitPerUnit} ליח׳ | מחיר ₪${m.price}, הפקה ₪${m.cost.toFixed(1)})`).join('\n');
      actions = [{ label: 'פתח פירוט רווחיות בדאשבורד', type: 'drilldown', payload: 'revenue' }];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    if (normQ.includes('מתי ייגמר') || normQ.includes('אזיל') || normQ.includes('תחזית') || normQ.includes('קצב')) {
      const forecasts = inventoryList.map(b => {
        const normT = normalizeBookTitle(b.title);
        let sold = 0;
        posSales.forEach(s => (s.items || []).forEach(it => { if (it.bookId === b.id || normalizeBookTitle(it.title) === normT) sold += Number(it.qty || 0); }));
        ordersList.filter(o => !o.isTest).forEach(o => (o.items || []).forEach(it => { if (normalizeBookTitle(it.name) === normT) sold += Number(it.quantity || 0); }));
        const pace = sold > 0 ? Math.max(0.1, sold / 60) : 0.25;
        const stock = calculateTotalStock(b);
        return { id: b.id, title: b.title, stock, daysLeft: Math.round(stock / pace) };
      }).sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 5);
      answer = `⏳ תחזית אזילת מלאי (5 הספרים הקרובים ביותר להדפסה):\n` +
        forecasts.map(f => `• ${f.title}: ${f.stock} עותקים (~${f.daysLeft} ימים עד אזילה)`).join('\n');
      actions = [{ label: 'פתח סימולטור הדפסה מול מלאי', type: 'open_print_planner' }];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    if (normQ.includes('תקוע') || normQ.includes('אטי') || normQ.includes('ללא תנועה')) {
      const now = Date.now();
      const dayMs = 24 * 60 * 60 * 1000;
      const staleSups = suppliersList.map(s => {
        const held = getSupplierInventoryItems(s.name).reduce((sum, x) => sum + x.amount, 0);
        const lastSale = supplierLogs.filter(l => (l.supplierName || '').trim() === (s.name || '').trim() && l.type === 'sale').sort((a, b) => Number(b.timestamp || 0) - Number(a.timestamp || 0))[0];
        const days = Math.floor((now - Number(lastSale?.timestamp || s.updatedAt || s.createdAt || now)) / dayMs);
        return { id: s.id, name: s.name, held, days };
      }).filter(x => x.held > 0 && x.days >= 30).sort((a, b) => b.days - a.days);
      answer = staleSups.length === 0
        ? '✅ אין כרגע מלאי קונסיגנציה אטי/תקוע אצל ספקים מעל 30 יום.'
        : `📦 ספקים עם מלאי מוחזק ללא דיווח מכירה לאחרונה:\n${staleSups.map(s => `• ${s.name}: ${s.held} עותקים (${s.days} ימים)`).join('\n')}`;
      actions = [{ label: 'עבור למסך ספקים', type: 'go_tab', payload: 'suppliers' }];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    if (normQ.includes('השאל') || normQ.includes('בישיבה')) {
      const activeLoans = internalLoans.filter(l => l.status !== 'returned');
      const totalOut = activeLoans.reduce((s, l) => s + Number(l.quantity || 0), 0);
      answer = activeLoans.length === 0
        ? '✅ כל הספרים שהושאלו בישיבה הוחזרו למלאי!'
        : `📖 יש כרגע ${activeLoans.length} השאלות פתוחות (${totalOut} עותקים):\n${activeLoans.slice(0, 6).map(l => `• ${l.borrowerName} (${l.roleOrDept}) — ${l.bookTitle} ×${l.quantity}`).join('\n')}`;
      actions = [{ label: 'עבור למעקב השאלות בישיבה', type: 'go_tab', payload: 'internal_loans' }];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    // 3. שאלות על ספק ספציפי (מלאי מוחזק + יתרת חוב)
    const matchedSupplier = suppliersList.find(s =>
      s.name && (normQ.includes(s.name.toLowerCase()) || s.name.toLowerCase().includes(normQ.replace(/ספק|חנות|כמה|חוב|מלאי/g, '').trim()))
    );
    if (matchedSupplier && matchedSupplier.name.length >= 2 && (normQ.includes('ספק') || normQ.includes('חנות') || normQ.includes('חוב') || normQ.includes('אצל'))) {
      const held = getSupplierInventoryItems(matchedSupplier.name);
      const debt = getSupplierOpenDebt(matchedSupplier.name);
      const totalHeld = held.reduce((s, x) => s + x.amount, 0);
      answer =
        `🏪 מצב מול "${matchedSupplier.name}":\n` +
        `• יתרת חוב פתוחה: ₪${debt.toLocaleString()}\n` +
        `• סה"כ ספרים מוחזקים אצל הספק: ${totalHeld} עותקים\n` +
        (held.length > 0
          ? held.map(h => `  - ${h.title}: ${h.amount} עותקים`).join('\n')
          : '  - אין כרגע ספרים רשומים אצל ספק זה.');
      actions = [{ label: `פתח דף חשבון: ${matchedSupplier.name}`, type: 'open_statement', payload: matchedSupplier.id }];
      setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
      return;
    }

    // 4. שאלות על ספר ספציפי (מלאי / מחיר / ספקים / עלות הפקה)
    const matchedBook = inventoryList.find(b => {
      const words = normalizeBookTitle(b.title).split(' ').filter(w => w.length >= 3);
      return words.some(w => normQ.includes(w.toLowerCase()));
    });

    if (matchedBook && (normQ.includes('כמה') || normQ.includes('מלאי') || normQ.includes('עותק') || normQ.includes('מחיר') || normQ.includes('ספק') || normQ.includes('עלות'))) {
      const total = calculateTotalStock(matchedBook);
      const supStock = calculateSuppliersStock(matchedBook);
      const eff = getEffectiveBookPrices(matchedBook);
      const supListStr = (matchedBook.breakdown || []).filter(r => Number(r.amount) > 0).map(r => `${r.location} (${r.amount})`).join(', ');
      answer =
        `📚 "${matchedBook.title}":\n` +
        `• במחסן הראשי: ${matchedBook.publisherStock} עותקים\n` +
        `• אצל ספקים: ${supStock} עותקים${supListStr ? ` (${supListStr})` : ''}\n` +
        `• סה"כ במערכת: ${total} עותקים (רף התראה: ${effThreshold(matchedBook)})\n` +
        `• מחירים: צרכן ₪${eff.general} | תלמיד ₪${eff.yeshiva} | ספק ₪${eff.supplier}` +
        (Number(matchedBook.productionCost) > 0 ? `\n• עלות הפקה לעותק: ₪${Number(matchedBook.productionCost).toFixed(2)}` : '');
      actions = [{ label: 'פתח כרטסת ספר 360°', type: 'open_book360', payload: matchedBook.id }];
    } else if (normQ.includes('רב מכר') || normQ.includes('הכי נמכר') || normQ.includes('מוביל')) {
      answer = salesAnalytics.topBooks.length === 0
        ? 'עדיין לא נרשמו מספיק מכירות לדירוג רבי-מכר.'
        : `🏆 רבי-המכר המובילים שלנו:\n${salesAnalytics.topBooks.map((b, i) => `${i + 1}. ${b.title} — ${b.units} עותקים (₪${Math.round(b.revenue).toLocaleString()})`).join('\n')}`;
      actions = [{ label: 'פירוט הכנסות ורווח בדאשבורד', type: 'drilldown', payload: 'revenue' }];
    } else if (normQ.includes('רווח') || normQ.includes('הכנס') || normQ.includes('מכיר') || normQ.includes('כסף') || normQ.includes('חודש')) {
      answer =
        `💰 תמונת הכנסות ורווחיות:\n` +
        `• הכנסות מאתר הישיבה: ₪${liveStoreRevenue.toLocaleString()}\n` +
        `• הכנסות מספקים וחנויות: ₪${liveSupplierRevenue.toLocaleString()}\n` +
        `• הכנסות מקופת דוכן: ₪${livePosRevenue.toLocaleString()}\n` +
        `• סה"כ הכנסות ברוטו: ₪${Math.round(salesAnalytics.totalGrossRevenue).toLocaleString()}\n` +
        `• רווח נקי משוער (לאחר הפקה, שיווק ותמלוגים): ₪${Math.round(salesAnalytics.netProfitEstimate).toLocaleString()}`;
      actions = [
        { label: 'תחקור הכנסות ורווח', type: 'drilldown', payload: 'revenue' },
        { label: 'ייצא דוח הנהלת חשבונות CSV', type: 'export_accounting' }
      ];
    } else if (normQ.includes('חוב') || normQ.includes('גבייה') || normQ.includes('ספק') || normQ.includes('איחור')) {
      const now = Date.now();
      const dayMs = 24 * 60 * 60 * 1000;
      const debtors = suppliersList
        .map(s => {
          const oldest = supplierLogs.filter(l => (l.supplierName || '').trim() === (s.name || '').trim() && getLogRemainingDebt(l) > 0).sort((a, b) => Number(a.timestamp || 0) - Number(b.timestamp || 0))[0];
          const ageDays = oldest ? Math.floor((now - Number(oldest.timestamp || now)) / dayMs) : 0;
          return { name: s.name, debt: getSupplierOpenDebt(s.name), ageDays };
        })
        .filter(x => x.debt > 0)
        .sort((a, b) => b.debt - a.debt);
      answer = debtors.length === 0
        ? '✅ אין כרגע חובות פתוחים מספקים!'
        : `🚚 יתרת חוב פתוחה כוללת: ₪${totalOpenSupplierDebt.toLocaleString()}\nהספקים עם יתרה פתוחה:\n${debtors.map(d => `• ${d.name}: ₪${d.debt.toLocaleString()}${d.ageDays >= 30 ? ` (בפיגור ${d.ageDays} יום)` : ''}`).join('\n')}`;
      actions = [{ label: 'פתח פירוט חובות וגבייה', type: 'drilldown', payload: 'debt' }];
    } else if (normQ.includes('מלאי נמוך') || normQ.includes('חסר') || normQ.includes('להדפיס')) {
      answer = lowStockBooks.length === 0
        ? '✅ כל הספרים מעל רף המלאי המינימלי!'
        : `⚠️ ${lowStockBooks.length} ספרים מתחת לרף ההתראה${isPeak ? ' (כולל מצב עונה בוערת)' : ''}:\n${lowStockBooks.map(b => `• ${b.title} (${calculateTotalStock(b)} / רף ${effThreshold(b)})`).join('\n')}`;
      actions = [
        { label: 'הצג ספרים במלאי נמוך', type: 'filter_low' },
        { label: 'פתח סימולטור הדפסה', type: 'open_print_planner' }
      ];
    } else if (normQ.includes('שווי') || normQ.includes('ערך')) {
      answer = `📦 שווי המלאי הנוכחי:\n• לפי מחיר צרכן: ₪${totalRetailValue.toLocaleString()}\n• לפי עלות הדפסה והפקה: ₪${totalProductionValue.toLocaleString()}\n• סה"כ עותקים במערכת: ${totalCopiesInSystem.toLocaleString()}`;
      actions = [{ label: 'פתח פירוט שווי מלאי', type: 'drilldown', payload: 'valuation' }];
    } else if (normQ.includes('הזמנ')) {
      answer = `📦 יש כרגע ${pendingOrders.length} הזמנות פתוחות מהאתר (סה"כ ${aggregatedPickingItems.reduce((s, i) => s + i.totalQty, 0)} ספרים לליקוט) ו-${shippedOrders.length} הזמנות שכבר נשלחו.`;
      actions = [{ label: 'עבור להזמנות חנות', type: 'go_tab', payload: 'orders' }];
    } else {
      answer =
        `📊 סיכום מצב ההוצאה${isPeak ? ' (🔥 מצב עונה בוערת פעיל)' : ''}:\n` +
        `• מלאי כולל: ${totalCopiesInSystem.toLocaleString()} עותקים (שווי צרכן ₪${totalRetailValue.toLocaleString()})\n` +
        `• הזמנות פתוחות מהאתר: ${pendingOrders.length} | השאלות בישיבה: ${internalLoans.filter(l => l.status !== 'returned').length}\n` +
        `• יתרת גבייה מספקים: ₪${totalOpenSupplierDebt.toLocaleString()}\n\n` +
        `💡 אפשר לשאול אותי על שולי רווח, מלאי תקוע אצל ספקים, תחזית אזילה, השאלות בישיבה, או לבקש "סכם מכירות להיום" / "הראה ספרים שאזלו" / "פתח דף חשבון לספק...".`;
      actions = [
        { label: 'סיכום היום', type: 'ask', payload: 'סכם מכירות להיום' },
        { label: 'השוואת שולי רווח', type: 'ask', payload: 'השוואת שולי רווח בין ספרים' }
      ];
    }

    setAiHistory(prev => [...prev, { role: 'user', text: q }, { role: 'bot', text: answer, actions }]);
  };

  const handleExecuteAiAction = (act) => {
    if (!act) return;
    if (act.type === 'ask') {
      handleAskAiAssistant(act.payload);
    } else if (act.type === 'go_tab') {
      setActiveTab(act.payload);
      setIsAiAssistantOpen(false);
    } else if (act.type === 'filter_low') {
      setInventoryFilterChip('low');
      setActiveTab('inventory');
      setIsAiAssistantOpen(false);
    } else if (act.type === 'open_print_planner') {
      setPrintPlannerBookId(prev => prev || inventoryList[0]?.id || '');
      setIsAiAssistantOpen(false);
      setIsPrintPlannerOpen(true);
    } else if (act.type === 'open_daily_report') {
      setIsAiAssistantOpen(false);
      setIsDailyReportOpen(true);
    } else if (act.type === 'drilldown') {
      setActiveTab('dashboard');
      setIsAiAssistantOpen(false);
      setKpiDrilldownModal(act.payload);
    } else if (act.type === 'export_accounting') {
      handleExportAccountingCSV();
    } else if (act.type === 'open_statement') {
      const sup = suppliersList.find(s => s.id === act.payload);
      if (sup) {
        setSupplierStatementMonth('ALL');
        setSupplierStatementTarget(sup);
        setIsAiAssistantOpen(false);
      }
    } else if (act.type === 'open_waitlist') {
      const b = inventoryList.find(x => x.id === act.payload);
      if (b) {
        setWaitlistForm({ customerName: '', phone: '', quantity: 1, notes: '' });
        setWaitlistModalBook(b);
        setIsAiAssistantOpen(false);
      }
    } else if (act.type === 'open_book360') {
      const b = inventoryList.find(x => x.id === act.payload);
      if (b) {
        setDrawerBook360(b);
        setIsAiAssistantOpen(false);
      }
    } else if (act.type === 'open_vouchers') {
      setIsAiAssistantOpen(false);
      setIsVouchersModalOpen(true);
    } else if (act.type === 'open_dedications') {
      setIsAiAssistantOpen(false);
      setIsDedicationsModalOpen(true);
    } else if (act.type === 'open_box_calc') {
      setIsAiAssistantOpen(false);
      setIsBoxCalcOpen(true);
    } else if (act.type === 'open_geo') {
      setIsAiAssistantOpen(false);
      setIsGeoHeatmapOpen(true);
    } else if (act.type === 'open_flash_campaign') {
      setIsAiAssistantOpen(false);
      setFlashCampaignModal({ ...hebrewOpportunityWindow, draftText: hebrewOpportunityWindow.campaignTemplate });
    }
  };

  const cleanupVoiceResources = () => {
    if (recordingTimerRef.current) { clearInterval(recordingTimerRef.current); recordingTimerRef.current = null; }
    if (waveformTimerRef.current) { clearInterval(waveformTimerRef.current); waveformTimerRef.current = null; }
    if (speechRecRef.current) {
      try { speechRecRef.current.stop(); } catch {}
      speechRecRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.stop(); } catch {}
    }
    mediaRecorderRef.current = null;
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(t => t.stop());
      audioStreamRef.current = null;
    }
    setIsListeningVoice(false);
    setIsRecordingAudio(false);
    setRecordingSeconds(0);
  };

  const handleStartVoiceRecognition = async () => {
    if (isRecordingAudio || isListeningVoice) {
      handleStopAndSendVoice();
      return;
    }
    setVoiceMicError('');
    setLiveTranscript('');
    liveTranscriptRef.current = '';
    setRecordingSeconds(0);
    setIsListeningVoice(true);
    setIsRecordingAudio(true);

    // 1. הפעלת הקלטת מיקרופון אמיתית + מד גלי קול חי (Waveform)
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioStreamRef.current = stream;
        if (window.MediaRecorder) {
          try {
            const mr = new MediaRecorder(stream);
            mediaRecorderRef.current = mr;
            mr.start();
          } catch {}
        }
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            const actx = new AudioCtx();
            const src = actx.createMediaStreamSource(stream);
            const analyser = actx.createAnalyser();
            analyser.fftSize = 32;
            src.connect(analyser);
            const data = new Uint8Array(analyser.frequencyBinCount);
            waveformTimerRef.current = setInterval(() => {
              analyser.getByteFrequencyData(data);
              const bars = Array.from({ length: 12 }, (_, idx) => {
                const v = data[idx % data.length] || 0;
                return Math.max(15, Math.min(100, Math.round((v / 255) * 100) + 14));
              });
              setWaveformLevels(bars);
            }, 90);
          }
        } catch {}
      }
    } catch (err) {
      setVoiceMicError('הגישה למיקרופון נדחתה או אינה זמינה בדפדפן. אפשר לאשר הרשאת מיקרופון בסרגל הכתובת או להקליד שאלה.');
      cleanupVoiceResources();
      return;
    }

    recordingTimerRef.current = setInterval(() => {
      setRecordingSeconds(s => s + 1);
    }, 1000);

    // 2. תמלול חי בעברית בזמן אמת (SpeechRecognition)
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = 'he-IL';
        rec.interimResults = true;
        rec.continuous = true;
        speechRecRef.current = rec;
        rec.onresult = (ev) => {
          let full = '';
          for (let i = 0; i < ev.results.length; i++) {
            full += ev.results[i][0]?.transcript || '';
          }
          const trimmed = full.trim();
          liveTranscriptRef.current = trimmed;
          setLiveTranscript(trimmed);
        };
        rec.onerror = () => {};
        rec.start();
      } catch {}
    }
  };

  const handleStopAndSendVoice = () => {
    const text = (liveTranscriptRef.current || liveTranscript || '').trim();
    cleanupVoiceResources();
    setLiveTranscript('');
    liveTranscriptRef.current = '';
    if (text) {
      handleAskAiAssistant(text);
    } else {
      showToast('לא זוהה דיבור בהקלטה — ניתן לנסות שוב או להקליד את הבקשה.', 'warning');
    }
  };

  const handleCancelVoiceRecording = () => {
    cleanupVoiceResources();
    setLiveTranscript('');
    liveTranscriptRef.current = '';
  };

  // --- הפקת ספרים (Kanban Tasks) ---
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskForm.title.trim()) return;
    const now = Date.now();
    const taskObj = {
      title: newTaskForm.title.trim(),
      author: (newTaskForm.author || '').trim(),
      status: newTaskForm.status || 'planned',
      notes: (newTaskForm.notes || '').trim(),
      invoices: [],
      addedToInventory: false,
      createdAt: now,
      updatedAt: now
    };
    if (db && dbConnected) {
      try { await addDoc(getCollRef('tasks'), taskObj); } catch { setTasksList(prev => [{ ...taskObj, id: 'task_' + now }, ...prev]); }
    } else {
      setTasksList(prev => [{ ...taskObj, id: 'task_' + now }, ...prev]);
    }
    setNewTaskForm({ title: '', author: '', status: 'planned', notes: '' });
    setIsAddTaskModalOpen(false);
    showToast(`פרויקט הספר "${taskObj.title}" נוצר בהצלחה!`, 'success');
  };

  const handleUpdateTaskStatus = async (task, nextStatus) => {
    const now = Date.now();
    const updated = { ...task, status: nextStatus, updatedAt: now };
    setTasksList(prev => prev.map(t => t.id === task.id ? updated : t));
    setSelectedTask(updated);
    if (db && dbConnected && task.id) {
      try { await updateDoc(getDocRef('tasks', task.id), { status: nextStatus, updatedAt: now }); } catch {}
    }
    showToast('שלב ההפקה עודכן!', 'success');
  };

  const handleAddTaskInvoice = async (e) => {
    e.preventDefault();
    if (!selectedTask || !taskInvoiceForm.description.trim() || !taskInvoiceForm.amount) return;
    const nextInvoices = [
      ...(selectedTask.invoices || []),
      { id: Date.now().toString(), description: taskInvoiceForm.description.trim(), amount: Number(taskInvoiceForm.amount), date: new Date().toLocaleDateString('he-IL') }
    ];
    const updated = { ...selectedTask, invoices: nextInvoices, updatedAt: Date.now() };
    setTasksList(prev => prev.map(t => t.id === selectedTask.id ? updated : t));
    setSelectedTask(updated);
    setTaskInvoiceForm({ description: '', amount: '' });
    if (db && dbConnected && selectedTask.id) {
      try { await updateDoc(getDocRef('tasks', selectedTask.id), { invoices: nextInvoices, updatedAt: Date.now() }); } catch {}
    }
    showToast('הוצאת הפקה נוספה לפרויקט!', 'success');
  };

  const handleDeleteTask = (task) => {
    setConfirmDialog({
      title: 'מחיקת פרויקט הפקה',
      message: `האם למחוק את הפרויקט "${task.title}" לצמיתות?`,
      confirmText: 'מחק פרויקט',
      confirmStyle: 'bg-red-600 hover:bg-red-700',
      icon: <Trash2 className="w-6 h-6" />,
      iconStyle: 'bg-red-100 text-red-600',
      onConfirm: async () => {
        setTasksList(prev => prev.filter(t => t.id !== task.id));
        if (selectedTask?.id === task.id) setSelectedTask(null);
        if (db && dbConnected && task.id) {
          try { await deleteDoc(getDocRef('tasks', task.id)); } catch {}
        }
        showToast('הפרויקט נמחק.', 'info');
      }
    });
  };

  const handleTransferTaskToInventory = async (task) => {
    const totalExpenses = (task.invoices || []).reduce((s, i) => s + Number(i.amount || 0), 0);
    const newBook = {
      title: task.title,
      author: task.author || 'הוצאת ישיבת ירוחם',
      isbn: '',
      threshold: 30,
      publisherStock: 0,
      productionCost: totalExpenses,
      royaltyPct: 0,
      isSet: false,
      setComponents: [],
      prices: { catalog: 0, general: 0, supplier: 0, yeshiva: 0, yeshivaGuest: 0 },
      editions: [{ name: 'מהדורה 1', printRun: 0 }],
      breakdown: [],
      updatedAt: Date.now()
    };
    if (db && dbConnected) {
      try { await addDoc(getCollRef('inventory'), newBook); } catch { setInventoryList(prev => [...prev, { ...newBook, id: 'book_' + Date.now() }]); }
    } else {
      setInventoryList(prev => [...prev, { ...newBook, id: 'book_' + Date.now() }]);
    }
    const updatedTask = { ...task, addedToInventory: true, status: 'done', updatedAt: Date.now() };
    setTasksList(prev => prev.map(t => t.id === task.id ? updatedTask : t));
    setSelectedTask(updatedTask);
    if (db && dbConnected && task.id) {
      try { await updateDoc(getDocRef('tasks', task.id), { addedToInventory: true, status: 'done', updatedAt: Date.now() }); } catch {}
    }
    showToast(`הספר "${task.title}" הועבר אוטומטית לטבלת המלאי!`, 'success');
  };

  // ==========================================
  // השוואת הצעות מחיר מבתי דפוס
  // ==========================================
  const handleQuoteFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 700 * 1024) {
      showToast('הקובץ גדול מ-700KB. אנא כווץ את המסמך או העלה קובץ קל יותר.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setQuoteForm(prev => ({
        ...prev,
        fileName: file.name,
        fileType: file.type || 'application/octet-stream',
        fileData: ev.target.result
      }));
      showToast(`המסמך "${file.name}" צורף בהצלחה!`, 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleSavePrintQuote = async (e) => {
    e.preventDefault();
    if (!quoteForm.projectTitle.trim() || !quoteForm.printerName.trim() || !quoteForm.totalPrice) return;
    const totalPriceNum = Number(quoteForm.totalPrice);
    const copiesNum = Math.max(1, Number(quoteForm.copies || 1));
    const finalPriceWithVat = quoteForm.includesVat ? totalPriceNum : Math.round(totalPriceNum * 1.18);

    const newQuote = {
      projectTitle: quoteForm.projectTitle.trim(),
      printerName: quoteForm.printerName.trim(),
      copies: copiesNum,
      totalPrice: totalPriceNum,
      includesVat: quoteForm.includesVat,
      effectivePrice: finalPriceWithVat,
      costPerCopy: Number((finalPriceWithVat / copiesNum).toFixed(2)),
      pages: quoteForm.pages ? Number(quoteForm.pages) : 0,
      coverType: quoteForm.coverType,
      paperType: quoteForm.paperType.trim(),
      deliveryDays: quoteForm.deliveryDays ? Number(quoteForm.deliveryDays) : 0,
      notes: quoteForm.notes.trim(),
      fileName: quoteForm.fileName,
      fileType: quoteForm.fileType,
      fileData: quoteForm.fileData,
      user: currentUserName,
      date: new Date().toLocaleDateString('he-IL'),
      timestamp: Date.now()
    };

    if (db && dbConnected) {
      try { await addDoc(getCollRef('print_quotes'), newQuote); } catch { setPrintQuotes(prev => [{ ...newQuote, id: Date.now().toString() }, ...prev]); }
    } else {
      setPrintQuotes(prev => [{ ...newQuote, id: Date.now().toString() }, ...prev]);
    }
    setSelectedQuoteProject(newQuote.projectTitle);
    setIsAddQuoteModalOpen(false);
    setQuoteForm(prev => ({ ...prev, printerName: '', totalPrice: '', deliveryDays: '', notes: '', fileName: '', fileType: '', fileData: '' }));
    showToast(`הצעת המחיר מ"${newQuote.printerName}" נשמרה!`, 'success');
  };

  const handleDeletePrintQuote = (quote) => {
    setConfirmDialog({
      title: 'מחיקת הצעת מחיר',
      message: `האם למחוק את ההצעה של "${quote.printerName}" עבור "${quote.projectTitle}"?`,
      confirmText: 'מחק הצעה',
      confirmStyle: 'bg-red-600 hover:bg-red-700',
      icon: <Trash2 className="w-6 h-6" />,
      iconStyle: 'bg-red-100 text-red-600',
      onConfirm: async () => {
        setPrintQuotes(prev => prev.filter(q => q.id !== quote.id));
        if (db && dbConnected && quote.id) {
          try { await deleteDoc(getDocRef('print_quotes', quote.id)); } catch {}
        }
        showToast('ההצעה נמחקה.', 'info');
      }
    });
  };

  // ==========================================
  // פתקים, שיווק, גיבוי וקטלוג
  // ==========================================
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    const noteObj = { text: newNoteText.trim(), date: new Date().toLocaleString('he-IL'), timestamp: Date.now(), user: currentUserName };
    if (db && dbConnected) {
      try { await addDoc(getCollRef('notes'), noteObj); } catch { setNotesList(prev => [{ ...noteObj, id: Date.now().toString() }, ...prev]); }
    } else {
      setNotesList(prev => [{ ...noteObj, id: Date.now().toString() }, ...prev]);
    }
    setNewNoteText('');
    showToast('הפתק נשמר!', 'success');
  };

  const handleDeleteNote = (note) => {
    setConfirmDialog({
      title: 'מחיקת פתק',
      message: 'האם למחוק פתק זה לצמיתות?',
      confirmText: 'מחק פתק',
      confirmStyle: 'bg-red-600 hover:bg-red-700',
      icon: <Trash2 className="w-6 h-6" />,
      iconStyle: 'bg-red-100 text-red-600',
      onConfirm: async () => {
        setNotesList(prev => prev.filter(n => n.id !== note.id));
        if (db && dbConnected && note.id) {
          try { await deleteDoc(getDocRef('notes', note.id)); } catch {}
        }
        showToast('הפתק נמחק.', 'info');
      }
    });
  };

  // --- איפוס ומחיקה בשיווק ויח"צ ---
  const handleDeleteCampaign = async (camp) => {
    setCampaignsList(prev => prev.filter(c => c.id !== camp.id));
    logAuditAction('שיווק', `מחיקת קמפיין: ${camp.name}`);
    if (db && dbConnected && camp.id) {
      try { await deleteDoc(getDocRef('campaigns', camp.id)); } catch {}
    }
    showToast('הקמפיין נמחק.', 'info');
  };

  const handleResetAllCampaigns = () => {
    setConfirmDialog({
      title: 'איפוס נתוני קמפיינים',
      message: `האם למחוק את כל ${campaignsList.length} הקמפיינים ולאפס את הוצאות הפרסום?`,
      confirmText: 'אפס קמפיינים',
      confirmStyle: 'bg-red-600 hover:bg-red-700',
      icon: <RotateCcw className="w-6 h-6" />,
      iconStyle: 'bg-red-100 text-red-600',
      onConfirm: async () => {
        const toDelete = [...campaignsList];
        setCampaignsList([]);
        logAuditAction('שיווק', 'איפוס מלא של כל הקמפיינים', `נמחקו ${toDelete.length} קמפיינים`);
        if (db && dbConnected) {
          try { await Promise.all(toDelete.filter(c => c.id).map(c => deleteDoc(getDocRef('campaigns', c.id)))); } catch {}
        }
        showToast('כל נתוני הקמפיינים אופסו!', 'success');
      }
    });
  };

  const handleDeletePrCopy = async (pr) => {
    setPrCopies(prev => prev.filter(p => p.id !== pr.id));
    logAuditAction('יח"צ', `מחיקת תיעוד עותק ביקורת: ${pr.bookTitle}`, pr.recipient);
    if (db && dbConnected && pr.id) {
      try { await deleteDoc(getDocRef('pr_copies', pr.id)); } catch {}
    }
    showToast('הרשומה נמחקה.', 'info');
  };

  const handleResetAllPrCopies = () => {
    setConfirmDialog({
      title: 'איפוס נתוני עותקי ביקורת ויח"צ',
      message: `האם למחוק את כל ${prCopies.length} הרשומות של עותקי הביקורת ויח"צ?`,
      confirmText: 'אפס יח"צ',
      confirmStyle: 'bg-red-600 hover:bg-red-700',
      icon: <RotateCcw className="w-6 h-6" />,
      iconStyle: 'bg-red-100 text-red-600',
      onConfirm: async () => {
        const toDelete = [...prCopies];
        setPrCopies([]);
        logAuditAction('יח"צ', 'איפוס מלא של עותקי ביקורת ויח"צ', `נמחקו ${toDelete.length} רשומות`);
        if (db && dbConnected) {
          try { await Promise.all(toDelete.filter(p => p.id).map(p => deleteDoc(getDocRef('pr_copies', p.id)))); } catch {}
        }
        showToast('כל נתוני היח"צ אופסו!', 'success');
      }
    });
  };

  // --- ניהול לקוחות קבועים ובוגרים (CRM) ---
  const handleAddCustomer = async (e) => {
    e.preventDefault();
    if (!customerForm.name.trim()) return;
    const custObj = {
      id: 'cust_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      name: customerForm.name.trim(),
      phone: customerForm.phone.trim(),
      address: customerForm.address.trim(),
      category: customerForm.category,
      notes: customerForm.notes.trim(),
      interestTags: Array.isArray(customerForm.interestTags) ? customerForm.interestTags : [],
      createdAt: Date.now()
    };
    setCustomersList(prev => [custObj, ...prev]);
    if (db && dbConnected) {
      try { await setDoc(getDocRef('customers', custObj.id), custObj); } catch {}
    }
    setCustomerForm({ name: '', phone: '', address: '', category: 'בוגר ישיבה', notes: '', interestTags: [] });
    setCustomInterestTagDraft('');
    showToast(`הלקוח "${custObj.name}" נשמר ברשימה!`, 'success');
  };

  const handleToggleCustomerInterestTag = async (cust, tag) => {
    const prevTags = Array.isArray(cust.interestTags) ? cust.interestTags : [];
    const nextTags = prevTags.includes(tag) ? prevTags.filter(t => t !== tag) : [...prevTags, tag];
    setCustomersList(prev => prev.map(c => c.id === cust.id ? { ...c, interestTags: nextTags } : c));
    if (db && dbConnected && cust.id) {
      try { await updateDoc(getDocRef('customers', cust.id), { interestTags: nextTags }); } catch {}
    }
  };

  const handleDeleteCustomer = async (cust) => {
    setCustomersList(prev => prev.filter(c => c.id !== cust.id));
    if (db && dbConnected && cust.id) {
      try { await deleteDoc(getDocRef('customers', cust.id)); } catch {}
    }
    showToast('הלקוח הוסר מהרשימה.', 'info');
  };

  // --- רשימת המתנה לספרים שאזלו (Waitlist) ---
  const handleAddWaitlistEntry = async (e) => {
    e.preventDefault();
    if (!waitlistModalBook || !waitlistForm.customerName.trim()) return;
    const entry = {
      id: 'wait_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      bookId: waitlistModalBook.id,
      bookTitle: waitlistModalBook.title,
      customerName: waitlistForm.customerName.trim(),
      phone: waitlistForm.phone.trim(),
      quantity: Math.max(1, Number(waitlistForm.quantity || 1)),
      notes: waitlistForm.notes.trim(),
      notified: false,
      notifiedAt: null,
      date: new Date().toLocaleDateString('he-IL'),
      createdAt: Date.now()
    };
    setWaitlist(prev => [entry, ...prev]);
    if (db && dbConnected) {
      try { await setDoc(getDocRef('waitlist', entry.id), entry); } catch {}
    }
    logAuditAction('רשימת המתנה', `נוסף ממתין לספר: ${waitlistModalBook.title}`, `${entry.customerName} (×${entry.quantity})`);
    setWaitlistForm({ customerName: '', phone: '', quantity: 1, notes: '' });
    showToast(`${entry.customerName} נוסף לרשימת ההמתנה עבור "${waitlistModalBook.title}"!`, 'success');
  };

  const handleMarkWaitlistNotified = async (entry) => {
    const now = Date.now();
    setWaitlist(prev => prev.map(w => w.id === entry.id ? { ...w, notified: true, notifiedAt: now } : w));
    setRestockWaitlistAlert(prev => prev ? {
      ...prev,
      waitingEntries: (prev.waitingEntries || []).map(w => w.id === entry.id ? { ...w, notified: true, notifiedAt: now } : w)
    } : prev);
    if (db && dbConnected && entry.id) {
      try { await updateDoc(getDocRef('waitlist', entry.id), { notified: true, notifiedAt: now }); } catch {}
    }
  };

  const handleDeleteWaitlistEntry = async (entry) => {
    setWaitlist(prev => prev.filter(w => w.id !== entry.id));
    if (db && dbConnected && entry.id) {
      try { await deleteDoc(getDocRef('waitlist', entry.id)); } catch {}
    }
    showToast('הרשומה הוסרה מרשימת ההמתנה.', 'info');
  };

  // --- מועדון מנויים שנתי לבוגרים (Subscribers) ---
  const handleSaveSubscriber = async (e) => {
    e.preventDefault();
    if (!subscriberForm.name.trim()) return;
    if (editingSubscriber) {
      const updated = {
        ...editingSubscriber,
        name: subscriberForm.name.trim(),
        phone: subscriberForm.phone.trim(),
        address: subscriberForm.address.trim(),
        planType: subscriberForm.planType,
        monthlyAmount: Math.max(0, Number(subscriberForm.monthlyAmount || 0)),
        status: subscriberForm.status,
        notes: subscriberForm.notes.trim(),
        updatedAt: Date.now()
      };
      setSubscribersList(prev => prev.map(s => s.id === updated.id ? updated : s));
      if (db && dbConnected && updated.id) {
        try { await updateDoc(getDocRef('subscribers', updated.id), updated); } catch {}
      }
      logAuditAction('מועדון מנויים', `עדכון מנוי: ${updated.name}`, `${updated.planType} · ₪${updated.monthlyAmount}/חודש`);
      setEditingSubscriber(null);
      showToast(`פרטי המנוי "${updated.name}" עודכנו!`, 'success');
    } else {
      const subObj = {
        id: 'sub_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        name: subscriberForm.name.trim(),
        phone: subscriberForm.phone.trim(),
        address: subscriberForm.address.trim(),
        planType: subscriberForm.planType,
        monthlyAmount: Math.max(0, Number(subscriberForm.monthlyAmount || 0)),
        status: subscriberForm.status || 'active',
        notes: subscriberForm.notes.trim(),
        date: new Date().toLocaleDateString('he-IL'),
        createdAt: Date.now()
      };
      setSubscribersList(prev => [subObj, ...prev]);
      if (db && dbConnected) {
        try { await setDoc(getDocRef('subscribers', subObj.id), subObj); } catch {}
      }
      logAuditAction('מועדון מנויים', `הצטרפות מנוי חדש: ${subObj.name}`, `${subObj.planType} · ₪${subObj.monthlyAmount}/חודש`);
      showToast(`המנוי "${subObj.name}" נוסף למועדון המנויים!`, 'success');
    }
    setSubscriberForm({ name: '', phone: '', address: '', planType: 'מנוי שנתי — כל ספר חדש', monthlyAmount: 50, status: 'active', notes: '' });
  };

  const handleToggleSubscriberStatus = async (sub) => {
    const nextStatus = sub.status === 'active' ? 'paused' : 'active';
    setSubscribersList(prev => prev.map(s => s.id === sub.id ? { ...s, status: nextStatus, updatedAt: Date.now() } : s));
    if (db && dbConnected && sub.id) {
      try { await updateDoc(getDocRef('subscribers', sub.id), { status: nextStatus, updatedAt: Date.now() }); } catch {}
    }
    showToast(nextStatus === 'active' ? `המנוי של ${sub.name} הופעל מחדש.` : `המנוי של ${sub.name} הושהה.`, 'info');
  };

  const handleDeleteSubscriber = async (sub) => {
    setSubscribersList(prev => prev.filter(s => s.id !== sub.id));
    if (db && dbConnected && sub.id) {
      try { await deleteDoc(getDocRef('subscribers', sub.id)); } catch {}
    }
    showToast('המנוי הוסר מהרשימה.', 'info');
  };

  // --- השאלות והחזרות בתוך הישיבה (Internal Loans) ---
  const handleAddInternalLoan = async (e) => {
    e.preventDefault();
    const book = inventoryList.find(b => b.id === internalLoanForm.bookId) || inventoryList[0];
    if (!book || !internalLoanForm.borrowerName.trim()) return;
    const qty = Math.max(1, Number(internalLoanForm.quantity || 1));
    const now = Date.now();
    const nextStock = Math.max(0, Number(book.publisherStock || 0) - qty);
    const loanObj = {
      id: 'loan_' + now + '_' + Math.random().toString(36).slice(2, 6),
      borrowerName: internalLoanForm.borrowerName.trim(),
      roleOrDept: internalLoanForm.roleOrDept || 'ר"מ בישיבה',
      bookId: book.id,
      bookTitle: book.title,
      quantity: qty,
      loanDate: internalLoanForm.loanDate || new Date().toISOString().slice(0, 10),
      returnDueDate: internalLoanForm.returnDueDate || '',
      notes: (internalLoanForm.notes || '').trim(),
      status: 'loaned',
      returnedAt: null,
      createdAt: now
    };

    setInventoryList(prev => prev.map(b => b.id === book.id ? { ...b, publisherStock: nextStock, updatedAt: now } : b));
    setInternalLoans(prev => [loanObj, ...prev]);

    if (db && dbConnected) {
      try {
        await setDoc(getDocRef('internal_loans', loanObj.id), loanObj);
        await updateDoc(getDocRef('inventory', book.id), { publisherStock: nextStock, updatedAt: now });
      } catch {}
    }

    logAuditAction('השאלות בישיבה', `השאלה פנימית: ${book.title} (×${qty})`, `ל-${loanObj.borrowerName} (${loanObj.roleOrDept})`);
    setInternalLoanForm({
      borrowerName: '',
      roleOrDept: 'ר"מ בישיבה',
      bookId: book.id,
      quantity: 1,
      loanDate: new Date().toISOString().slice(0, 10),
      returnDueDate: '',
      notes: ''
    });
    showToast(`נרשמה השאלה של ${qty} עותקים ל-${loanObj.borrowerName}!`, 'success');
  };

  const handleMarkInternalLoanReturned = async (loan) => {
    if (!loan || loan.status === 'returned') return;
    const now = Date.now();
    const qty = Math.max(1, Number(loan.quantity || 1));
    const book = inventoryList.find(b => b.id === loan.bookId);
    const nextStock = book ? Number(book.publisherStock || 0) + qty : null;

    if (book && nextStock !== null) {
      setInventoryList(prev => prev.map(b => b.id === book.id ? { ...b, publisherStock: nextStock, updatedAt: now } : b));
    }
    setInternalLoans(prev => prev.map(l => l.id === loan.id ? { ...l, status: 'returned', returnedAt: new Date().toLocaleDateString('he-IL') } : l));

    if (db && dbConnected) {
      try {
        await updateDoc(getDocRef('internal_loans', loan.id), { status: 'returned', returnedAt: new Date().toLocaleDateString('he-IL') });
        if (book && nextStock !== null) {
          await updateDoc(getDocRef('inventory', book.id), { publisherStock: nextStock, updatedAt: now });
        }
      } catch {}
    }

    logAuditAction('השאלות בישיבה', `החזרה למלאי: ${loan.bookTitle} (×${qty})`, `הוחזר ע"י ${loan.borrowerName}`);
    showToast(`${qty} עותקים של "${loan.bookTitle}" הוחזרו למלאי המחסן!`, 'success');
  };

  const handleDeleteInternalLoan = async (loan) => {
    setInternalLoans(prev => prev.filter(l => l.id !== loan.id));
    if (db && dbConnected && loan.id) {
      try { await deleteDoc(getDocRef('internal_loans', loan.id)); } catch {}
    }
    showToast('רשומת ההשאלה הוסרה.', 'info');
  };

  // --- סימון כל חוב פתוח של ספק כשולם מתוך תחקור הדאשבורד ---
  const handleMarkAllSupplierDebtPaid = async (supplierName) => {
    const targetLogs = supplierLogs.filter(l => (l.supplierName || '').trim() === (supplierName || '').trim() && getLogRemainingDebt(l) > 0);
    if (targetLogs.length === 0) return;
    setSupplierLogs(prev => prev.map(l => {
      if ((l.supplierName || '').trim() === (supplierName || '').trim() && getLogRemainingDebt(l) > 0) {
        return { ...l, paymentStatus: 'paid', paidAmount: Number(l.totalAmount || 0) };
      }
      return l;
    }));
    if (db && dbConnected) {
      try {
        await Promise.all(targetLogs.map(l => updateDoc(getDocRef('supplier_logs', l.id), { paymentStatus: 'paid', paidAmount: Number(l.totalAmount || 0) })));
      } catch {}
    }
    logAuditAction('גבייה מספקים', `סגירת יתרת חוב: ${supplierName}`, `${targetLogs.length} תנועות סומנו כשולם`);
    showToast(`כל החוב הפתוח של "${supplierName}" סומן כשולם!`, 'success');
  };

  // --- ייצוא דוח חודשי להנהלת חשבונות (CSV מוכן ל-Excel עם UTF-8 BOM) ---
  const handleExportAccountingCSV = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rangeLabel =
      dashboardDatePreset === 'all' ? 'כל הזמן' :
      dashboardDatePreset === 'month' ? 'החודש הנוכחי' :
      dashboardDatePreset === '30d' ? '30 ימים אחרונים' :
      `${dashboardDateFrom || '...'} עד ${dashboardDateTo || '...'}`;

    const lines = [];
    lines.push(['דוח הנהלת חשבונות ומנהלים — הוצאת ספרי ישיבת ירוחם', `טווח: ${rangeLabel}`, `הופק: ${new Date().toLocaleString('he-IL')}`].map(esc).join(','));
    lines.push('');
    lines.push(['סעיף כספי', 'סכום (₪)', 'הערות'].map(esc).join(','));
    lines.push(['הכנסות אתר הישיבה', Math.round(liveStoreRevenue), `${filteredDashboardOrders.length} הזמנות`].map(esc).join(','));
    lines.push(['הכנסות ספקים וחנויות', Math.round(liveSupplierRevenue), `${filteredDashboardSupplierLogs.filter(l => l.type !== 'return').length} חיובים`].map(esc).join(','));
    lines.push(['הכנסות קופת דוכן (POS)', Math.round(livePosRevenue), `${filteredDashboardPosSales.length} עסקאות`].map(esc).join(','));
    lines.push(['סה"כ הכנסות ברוטו', Math.round(salesAnalytics.totalGrossRevenue), ''].map(esc).join(','));
    lines.push(['עלות הפקת ספרים שנמכרו', -Math.round(salesAnalytics.totalBooksProductionCost), ''].map(esc).join(','));
    lines.push(['הוצאות שיווק וקמפיינים', -Math.round(salesAnalytics.totalMarketingSpent), `${campaignsList.length} קמפיינים`].map(esc).join(','));
    lines.push(['תמלוגים צבורים למחברים', -Math.round(salesAnalytics.totalRoyaltiesDue), ''].map(esc).join(','));
    lines.push(['רווח נקי משוער', Math.round(salesAnalytics.netProfitEstimate), ''].map(esc).join(','));
    lines.push(['יתרת חוב פתוחה לגבייה מספקים', Math.round(totalOpenSupplierDebt), ''].map(esc).join(','));
    lines.push(['שווי מלאי נוכחי (מחיר צרכן)', Math.round(totalRetailValue), `${totalCopiesInSystem} עותקים`].map(esc).join(','));
    lines.push(['שווי מלאי נוכחי (עלות הפקה)', Math.round(totalProductionValue), ''].map(esc).join(','));

    lines.push('');
    lines.push(['פירוט עסקאות קופה (POS)', 'תאריך', 'אמצעי תשלום', 'סכום (₪)', 'קונה / הערה', 'פריטים'].map(esc).join(','));
    filteredDashboardPosSales.forEach(s => {
      lines.push(['POS', s.date, s.paymentMethod, Number(s.totalAmount || 0), s.buyerNote || '', (s.items || []).map(i => `${i.title} x${i.qty}`).join(' | ')].map(esc).join(','));
    });

    lines.push('');
    lines.push(['פירוט הזמנות אתר', 'תאריך', 'לקוח', 'סכום (₪)', 'סטטוס', 'פריטים'].map(esc).join(','));
    filteredDashboardOrders.filter(o => !o.isTest).forEach(o => {
      lines.push([`#${String(o.orderId || '').replace(/^#/, '')}`, o.date, o.customerName, Number(o.total || 0), o.status === 'shipped' ? 'נשלח' : 'ממתין', (o.items || []).map(i => `${i.name} x${i.quantity}`).join(' | ')].map(esc).join(','));
    });

    lines.push('');
    lines.push(['פירוט תנועות ספקים', 'תאריך', 'ספק', 'פעולה', 'סכום (₪)', 'סטטוס תשלום', 'יתרה פתוחה (₪)'].map(esc).join(','));
    filteredDashboardSupplierLogs.forEach(l => {
      const statusLabel = l.type === 'return' ? 'החזרה' : l.paymentStatus === 'paid' ? 'שולם' : l.paymentStatus === 'partial' ? `חלקי (שולם ₪${l.paidAmount || 0})` : 'טרם שולם';
      lines.push(['ספק', l.date, l.supplierName, l.action, Number(l.totalAmount || 0), statusLabel, getLogRemainingDebt(l)].map(esc).join(','));
    });

    const csvContent = '\uFEFF' + lines.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yhy_accounting_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    logAuditAction('הנהלת חשבונות', 'ייצוא דוח הנהלת חשבונות חודשי (CSV)', `טווח: ${rangeLabel}`);
    showToast('דוח הנהלת החשבונות (CSV מוכן ל-Excel) ירד בהצלחה!', 'success');
  };

  const handleExportFullBackup = () => {
    const payload = {
      version: '3.3',
      exportedAt: new Date().toISOString(),
      data: { inventory: inventoryList, suppliers: suppliersList, tasks: tasksList, orders: ordersList, notes: notesList, supplierLogs, giftLogs, posSales, printQuotes, campaigns: campaignsList, prCopies, waitlist, subscribers: subscribersList, internalLoans, dashboardAdjustments }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yhy_publisher_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('קובץ גיבוי מלא (JSON) הורד בהצלחה!', 'success');
  };

  const handleImportBackupFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        const d = parsed.data || parsed;
        if (!Array.isArray(d.inventory)) {
          showToast('קובץ הגיבוי אינו תקין.', 'error');
          return;
        }
        setConfirmDialog({
          title: 'שחזור מגיבוי מלא',
          message: `נמצאו ${d.inventory.length} ספרים ו-${(d.suppliers || []).length} ספקים. לשחזר?`,
          confirmText: 'שחזר נתונים',
          confirmStyle: 'bg-indigo-600 hover:bg-indigo-700',
          icon: <Database className="w-6 h-6" />,
          iconStyle: 'bg-indigo-100 text-indigo-600',
          onConfirm: () => {
            if (d.inventory) setInventoryList(d.inventory);
            if (d.suppliers) setSuppliersList(d.suppliers);
            if (d.tasks) setTasksList(d.tasks);
            if (d.orders) setOrdersList(d.orders);
            if (d.notes) setNotesList(d.notes);
            if (d.supplierLogs) setSupplierLogs(d.supplierLogs);
            if (d.giftLogs) setGiftLogs(d.giftLogs);
            if (d.posSales) setPosSales(d.posSales);
            if (d.printQuotes) setPrintQuotes(d.printQuotes);
            if (d.campaigns) setCampaignsList(d.campaigns);
            if (d.prCopies) setPrCopies(d.prCopies);
            if (d.waitlist) setWaitlist(d.waitlist);
            if (d.subscribers) setSubscribersList(d.subscribers);
            if (d.internalLoans) setInternalLoans(d.internalLoans);
            if (d.dashboardAdjustments) setDashboardAdjustments(d.dashboardAdjustments);
            showToast('הנתונים שוחזרו בהצלחה!', 'success');
          }
        });
      } catch {
        showToast('שגיאה בקריאת קובץ JSON.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // ==========================================
  // מנוע גיבוי אוטומטי ונקודות שחזור (Time Machine)
  // ==========================================
  const persistSnapshotsSafely = (snapshotsArr) => {
    let list = [...snapshotsArr];
    while (list.length > 0) {
      try {
        localStorage.setItem('yhy_erp_auto_snapshots', JSON.stringify(list));
        setAutoSnapshots(list);
        return true;
      } catch {
        list.pop();
      }
    }
    return false;
  };

  const createAutoSnapshot = (reason = 'גיבוי אוטומטי מתוזמן', silent = true) => {
    try {
      const current = latestDataRef.current;
      const compactQuotes = (current.printQuotes || []).map(q => {
        if (q.fileData && String(q.fileData).length > 150000) {
          return { ...q, fileData: '' };
        }
        return q;
      });
      const dataPayload = { ...current, printQuotes: compactQuotes };
      const jsonStr = JSON.stringify(dataPayload);
      const sizeKB = Math.max(1, Math.round((jsonStr.length * 2) / 1024));

      const snapshot = {
        id: 'snap_' + Date.now(),
        createdAt: Date.now(),
        dateLabel: new Date().toLocaleString('he-IL'),
        reason,
        sizeKB,
        summary: {
          books: (current.inventory || []).length,
          suppliers: (current.suppliers || []).length,
          orders: (current.orders || []).length,
          quotes: (current.printQuotes || []).length
        },
        data: dataPayload
      };

      const maxKeep = Math.max(1, Number(autoBackupSettings.maxSnapshots || 5));
      const existing = loadLocal('yhy_erp_auto_snapshots', []);
      const nextSnapshots = [snapshot, ...existing].slice(0, maxKeep);
      const saved = persistSnapshotsSafely(nextSnapshots);
      if (saved && !silent) {
        showToast('נקודת שחזור נוצרה ונשמרה בהצלחה!', 'success');
      }
    } catch (err) {
      console.warn('Auto-backup snapshot error:', err);
      if (!silent) showToast('לא ניתן היה לשמור נקודת שחזור בזיכרון הדפדפן.', 'warning');
    }
  };

  useEffect(() => {
    if (!currentUser || !autoBackupSettings.enabled) return;

    const checkAndRunBackup = () => {
      const intervalMs = Math.max(5, Number(autoBackupSettings.intervalMinutes || 30)) * 60 * 1000;
      const existing = loadLocal('yhy_erp_auto_snapshots', []);
      const lastTime = existing[0]?.createdAt || 0;
      if (Date.now() - lastTime >= intervalMs) {
        createAutoSnapshot('גיבוי אוטומטי מתוזמן', true);
      }
    };

    const initialTimer = setTimeout(checkAndRunBackup, 10000);
    const intervalId = setInterval(checkAndRunBackup, 60000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(intervalId);
    };
  }, [currentUser, autoBackupSettings.enabled, autoBackupSettings.intervalMinutes, autoBackupSettings.maxSnapshots]);

  const handleRestoreSnapshot = (snapshot) => {
    if (!snapshot?.data) return;
    setConfirmDialog({
      title: 'שחזור מנקודת גיבוי אוטומטי',
      message: `האם לשחזר את כל נתוני המערכת לנקודת הזמן ${snapshot.dateLabel}? (${snapshot.summary?.books || 0} ספרים, ${snapshot.summary?.suppliers || 0} ספקים)`,
      confirmText: 'שחזר נקודה זו',
      confirmStyle: 'bg-indigo-600 hover:bg-indigo-700',
      icon: <RotateCcw className="w-6 h-6" />,
      iconStyle: 'bg-indigo-100 text-indigo-600',
      onConfirm: () => {
        const d = snapshot.data;
        if (d.inventory) setInventoryList(d.inventory);
        if (d.suppliers) setSuppliersList(d.suppliers);
        if (d.tasks) setTasksList(d.tasks);
        if (d.orders) setOrdersList(d.orders);
        if (d.notes) setNotesList(d.notes);
        if (d.supplierLogs) setSupplierLogs(d.supplierLogs);
        if (d.giftLogs) setGiftLogs(d.giftLogs);
        if (d.posSales) setPosSales(d.posSales);
        if (d.printQuotes) setPrintQuotes(d.printQuotes);
        if (d.campaigns) setCampaignsList(d.campaigns);
        if (d.prCopies) setPrCopies(d.prCopies);
        showToast(`המערכת שוחזרה בהצלחה לנקודה מתאריך ${snapshot.dateLabel}!`, 'success');
      }
    });
  };

  const handleDownloadSnapshot = (snapshot) => {
    const payload = {
      version: '3.2-snapshot',
      exportedAt: new Date(snapshot.createdAt).toISOString(),
      reason: snapshot.reason,
      data: snapshot.data
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yhy_autobackup_${new Date(snapshot.createdAt).toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('קובץ נקודת השחזור הורד למחשב!', 'success');
  };

  const handleDeleteSnapshot = (snapId) => {
    const next = autoSnapshots.filter(s => s.id !== snapId);
    persistSnapshotsSafely(next);
    showToast('נקודת השחזור הוסרה.', 'info');
  };

  // --- קטלוג דיגיטלי ---
  const getCatalogBooks = () => [...inventoryList].filter(b => !catalogOnlyInStock || calculateTotalStock(b) > 0).sort((a, b) => a.title.localeCompare(b.title, 'he'));
  const getCatalogBookPrice = (book) => catalogPriceTier === 'supplier' ? Number(book.prices?.supplier || 0) : catalogPriceTier === 'yeshiva' ? Number(book.prices?.yeshiva || book.prices?.general || 0) : Number(book.prices?.general || 0);
  const buildCatalogWhatsAppText = () => {
    const tierLabel = catalogPriceTier === 'supplier' ? 'מחירון ספקים וחנויות' : catalogPriceTier === 'yeshiva' ? 'מחירון מיוחד לתלמידי ובוגרי הישיבה' : 'מחירון לצרכן';
    const lines = getCatalogBooks().map((b, i) => `${i + 1}. *${b.title}* — ${getCatalogBookPrice(b) > 0 ? `₪${getCatalogBookPrice(b)}` : 'בתיאום'}`);
    return `📚 *קטלוג הוצאת ספרי ישיבת ירוחם*\n_${tierLabel}_\n\n${lines.join('\n')}\n\nלהזמנות ופרטים נוספים ניתן להשיב להודעה זו.`;
  };

  const handleCopyCatalogText = () => {
    const text = buildCatalogWhatsAppText();
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast('הקטלוג הועתק לוואטסאפ!', 'success'); } catch { showToast('העתק ידנית מהתיבה.', 'warning'); }
    document.body.removeChild(ta);
  };

  // ==========================================
  // רשימות מסוננות וממוינות ומדדי דאשבורד חיים
  // ==========================================
  const autoPeakSeasonInfo = useMemo(() => detectAutoPeakSeason(), []);
  const hebrewOpportunityWindow = useMemo(() => getHebrewOpportunityWindow(), []);
  const isPeakSeasonActive = peakSeasonMode || autoPeakSeasonInfo.active;

  // --- אגרגציה גיאוגרפית אמיתית של קוראים, בוגרים, מנויים, חנויות וארגזים ---
  const geoHeatmapData = useMemo(() => {
    const REGION_DEFS = [
      { id: 'ירושלים והסביבה', re: /ירושלים|גבעת שאול|בית וגן|רמות|גילה|בקעה|פסגת זאב|מבשרת|בית שמש|מעלה אדומים/i, cx: 148, cy: 188 },
      { id: 'יו"ש וגוש עציון', re: /אפרת|גוש עציון|אלון שבות|כפר עציון|תקוע|נוקדים|קרית ארבע|חברון|קדומים|עלי|שילה|עפרה|בית אל|אריאל|אלון מורה|יצהר|סוסיא|עתניאל/i, cx: 158, cy: 172 },
      { id: 'גוש דן והמרכז', re: /תל אביב|ת"א|רמת גן|גבעתיים|בני ברק|גבעת שמואל|פתח תקווה|קריית אונו|חולון|בת ים|ראשון לציון|אור יהודה/i, cx: 112, cy: 162 },
      { id: 'השרון', re: /רעננה|כפר סבא|הוד השרון|הרצליה|רמת השרון|נתניה|כפר יונה|אבן יהודה|פרדס חנה|כרכור/i, cx: 118, cy: 136 },
      { id: 'השפלה ומודיעין', re: /מודיעין|רחובות|נס ציונה|יבנה|לוד|רמלה|שוהם|חשמונאים|מזכרת בתיה|גדרה/i, cx: 122, cy: 182 },
      { id: 'דרום וירוחם', re: /ירוחם|באר שבע|דימונה|מצפה רמון|ערד|נתיבות|שדרות|אופקים|אשקלון|אשדוד|קריית גת|קריית מלאכי|אילת/i, cx: 125, cy: 254 },
      { id: 'חיפה והצפון', re: /חיפה|קריות|קריית מוצקין|קריית ביאליק|עפולה|מגדל העמק|יקנעם|זכרון יעקב|נהריה|עכו|כרמיאל|טבריה|צפת|גולן|קצרין|ראש פינה|מעלות|קריית שמונה/i, cx: 144, cy: 76 }
    ];

    const classifyAddress = (rawText) => {
      const text = String(rawText || '').trim();
      for (const reg of REGION_DEFS) {
        if (reg.re.test(text)) return reg.id;
      }
      return 'אזורים נוספים / ארצי';
    };

    const regionMap = {};
    REGION_DEFS.forEach(r => {
      regionMap[r.id] = { name: r.id, cx: r.cx, cy: r.cy, customers: 0, orders: 0, subscribers: 0, suppliers: 0, boxes: 0, revenue: 0, cities: {}, samples: [] };
    });
    regionMap['אזורים נוספים / ארצי'] = { name: 'אזורים נוספים / ארצי', cx: 80, cy: 295, customers: 0, orders: 0, subscribers: 0, suppliers: 0, boxes: 0, revenue: 0, cities: {}, samples: [] };

    const recordCity = (regObj, rawAddr) => {
      const m = String(rawAddr || '').match(/(ירושלים|ירוחם|תל אביב|רמת גן|פתח תקווה|גבעת שמואל|בני ברק|מודיעין|רחובות|ראשון לציון|רעננה|כפר סבא|נתניה|הוד השרון|הרצליה|אפרת|אלון שבות|באר שבע|חיפה|אשדוד|אשקלון|בית שמש|עלי|קדומים|שילה|עפרה|עפולה|צפת|טבריה|דימונה)/);
      if (m) regObj.cities[m[1]] = (regObj.cities[m[1]] || 0) + 1;
    };

    customersList.forEach(c => {
      const addr = `${c.address || ''} ${c.notes || ''}`;
      if (!addr.trim()) return;
      const regName = classifyAddress(addr);
      regionMap[regName].customers += 1;
      recordCity(regionMap[regName], addr);
    });

    ordersList.filter(o => !o.isTest).forEach(o => {
      const addr = `${o.address || ''} ${o.city || ''}`;
      const regName = classifyAddress(addr);
      regionMap[regName].orders += 1;
      regionMap[regName].revenue += Number(o.total || 0);
      recordCity(regionMap[regName], addr);
    });

    subscribersList.forEach(s => {
      const addr = `${s.address || ''} ${s.notes || ''}`;
      const regName = classifyAddress(addr);
      regionMap[regName].subscribers += 1;
      recordCity(regionMap[regName], addr);
    });

    suppliersList.forEach(sup => {
      const addr = `${sup.address || ''} ${sup.name || ''}`;
      const regName = classifyAddress(addr);
      regionMap[regName].suppliers += 1;
      recordCity(regionMap[regName], addr);
    });

    communityBoxes.forEach(box => {
      const addr = `${box.city || ''} ${box.communityName || ''}`;
      const regName = classifyAddress(addr);
      regionMap[regName].boxes += 1;
      recordCity(regionMap[regName], addr);
    });

    const regions = Object.values(regionMap)
      .map(r => ({
        ...r,
        totalTouchpoints: r.customers + r.orders + r.subscribers + r.suppliers + r.boxes,
        topCities: Object.entries(r.cities).sort((a, b) => b[1] - a[1]).slice(0, 4)
      }))
      .sort((a, b) => b.totalTouchpoints - a.totalTouchpoints);

    const maxTouchpoints = Math.max(1, ...regions.map(r => r.totalTouchpoints));
    return { regions, maxTouchpoints, totalTracked: regions.reduce((s, r) => s + r.totalTouchpoints, 0) };
  }, [customersList, ordersList, subscribersList, suppliersList, communityBoxes]);
  const getEffectiveBookThreshold = (book) => {
    const base = Number(book?.threshold || 30);
    if (isPeakSeasonActive && isSeasonalTitle(book?.title)) {
      return Math.max(150, base);
    }
    return base;
  };

  const sortedInventory = useMemo(() => {
    return [...inventoryList]
      .filter(b => {
        const matchesSearch =
          (b.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (b.author || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
          (b.isbn || '').toLowerCase().includes(searchQuery.toLowerCase());
        if (!matchesSearch) return false;
        if (inventoryFilterChip === 'low') return calculateTotalStock(b) < getEffectiveBookThreshold(b);
        if (inventoryFilterChip === 'sets') return Boolean(b.isSet || (b.setComponents || []).length > 0);
        if (inventoryFilterChip === 'nahar') return (b.title || '').includes('ונהר יוצא מעדן');
        if (inventoryFilterChip === 'gan') return (b.title || '').includes('להשקות את הגן');
        if (inventoryFilterChip === 'etza') return (b.title || '').includes('כעץ שתול');
        if (inventoryFilterChip === 'booklets') return (b.title || '').includes('חוברת');
        return true;
      })
      .sort((a, b) => {
        if (inventorySort === 'alphabetical') return (a.title || '').localeCompare(b.title || '', 'he');
        return Number(b.updatedAt || 0) - Number(a.updatedAt || 0);
      });
  }, [inventoryList, searchQuery, inventorySort, inventoryFilterChip, isPeakSeasonActive]);

  const sortedSuppliers = useMemo(() => {
    return [...suppliersList]
      .filter(s =>
        (s.name || '').toLowerCase().includes(supplierSearch.toLowerCase()) ||
        (s.contact || '').toLowerCase().includes(supplierSearch.toLowerCase()) ||
        (s.phone || '').toLowerCase().includes(supplierSearch.toLowerCase())
      )
      .sort((a, b) => {
        if (supplierSort === 'alphabetical') return (a.name || '').localeCompare(b.name || '', 'he');
        return Number(b.updatedAt || 0) - Number(a.updatedAt || 0);
      });
  }, [suppliersList, supplierSearch, supplierSort]);

  const pendingOrders = useMemo(
    () => [...ordersList].filter(o => o.status !== 'shipped').sort((a, b) => Number(b.timestamp || 0) - Number(a.timestamp || 0)),
    [ordersList]
  );
  const shippedOrders = useMemo(
    () => [...ordersList].filter(o => o.status === 'shipped').sort((a, b) => Number(b.shippedAt || b.timestamp || 0) - Number(a.shippedAt || a.timestamp || 0)),
    [ordersList]
  );

  // רשימת ליקוט מרוכזת לכל ההזמנות הפתוחות
  const aggregatedPickingItems = useMemo(() => {
    const map = new Map();
    pendingOrders.forEach(ord => {
      (ord.items || []).forEach(it => {
        const key = normalizeBookTitle(it.name) || it.name;
        const matched = inventoryList.find(b => normalizeBookTitle(b.title) === key);
        const cur = map.get(key) || {
          key,
          title: matched?.title || it.name,
          totalQty: 0,
          ordersCount: 0,
          warehouseStock: matched ? Number(matched.publisherStock || 0) : null
        };
        cur.totalQty += Math.max(1, Number(it.quantity || 1));
        cur.ordersCount += 1;
        map.set(key, cur);
      });
    });
    return Array.from(map.values()).sort((a, b) => b.totalQty - a.totalQty);
  }, [pendingOrders, inventoryList]);

  const totalWarehouseCopies = useMemo(
    () => Math.max(0, inventoryList.reduce((sum, b) => sum + Number(b.publisherStock || 0), 0) + Number(dashboardAdjustments.extraWarehouseCopies || 0)),
    [inventoryList, dashboardAdjustments.extraWarehouseCopies]
  );
  const totalSuppliersCopies = useMemo(
    () => Math.max(0, inventoryList.reduce((sum, b) => sum + calculateSuppliersStock(b), 0) + Number(dashboardAdjustments.extraSuppliersCopies || 0)),
    [inventoryList, dashboardAdjustments.extraSuppliersCopies]
  );
  const totalCopiesInSystem = useMemo(
    () => Math.max(0, totalWarehouseCopies + totalSuppliersCopies + Number(dashboardAdjustments.extraCopies || 0)),
    [totalWarehouseCopies, totalSuppliersCopies, dashboardAdjustments.extraCopies]
  );
  const totalRetailValue = useMemo(
    () => Math.max(0, inventoryList.reduce((sum, b) => sum + calculateTotalStock(b) * Number(b.prices?.general || 0), 0) + Number(dashboardAdjustments.extraRetailValue || 0)),
    [inventoryList, dashboardAdjustments.extraRetailValue]
  );
  const totalProductionValue = useMemo(
    () => Math.max(0, inventoryList.reduce((sum, b) => sum + calculateTotalStock(b) * Number(b.productionCost || 0), 0) + Number(dashboardAdjustments.extraProductionValue || 0)),
    [inventoryList, dashboardAdjustments.extraProductionValue]
  );

  // סינון רשומות לפי טווח תאריכים בדאשבורד
  const isTimestampInDashboardRange = (ts) => {
    if (dashboardDatePreset === 'all') return true;
    const t = Number(ts || 0);
    if (!t) return true;
    const now = new Date();
    if (dashboardDatePreset === 'month') {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      return t >= startOfMonth;
    }
    if (dashboardDatePreset === '30d') {
      return t >= Date.now() - 30 * 24 * 60 * 60 * 1000;
    }
    if (dashboardDatePreset === 'custom') {
      if (dashboardDateFrom) {
        const fromTs = new Date(dashboardDateFrom + 'T00:00:00').getTime();
        if (t < fromTs) return false;
      }
      if (dashboardDateTo) {
        const toTs = new Date(dashboardDateTo + 'T23:59:59').getTime();
        if (t > toTs) return false;
      }
      return true;
    }
    return true;
  };

  const filteredDashboardOrders = useMemo(
    () => ordersList.filter(o => isTimestampInDashboardRange(o.timestamp)),
    [ordersList, dashboardDatePreset, dashboardDateFrom, dashboardDateTo]
  );
  const filteredDashboardSupplierLogs = useMemo(
    () => supplierLogs.filter(l => isTimestampInDashboardRange(l.timestamp)),
    [supplierLogs, dashboardDatePreset, dashboardDateFrom, dashboardDateTo]
  );
  const filteredDashboardPosSales = useMemo(
    () => posSales.filter(s => isTimestampInDashboardRange(s.timestamp)),
    [posSales, dashboardDatePreset, dashboardDateFrom, dashboardDateTo]
  );

  const liveStoreRevenue = useMemo(
    () => Math.max(0, filteredDashboardOrders.reduce((sum, o) => sum + Number(o.total || 0), 0) + (dashboardDatePreset === 'all' ? Number(dashboardAdjustments.extraStoreRevenue || 0) : 0)),
    [filteredDashboardOrders, dashboardDatePreset, dashboardAdjustments.extraStoreRevenue]
  );
  const liveSupplierRevenue = useMemo(
    () => Math.max(0, filteredDashboardSupplierLogs.filter(l => l.type !== 'return').reduce((sum, l) => sum + Number(l.totalAmount || 0), 0) + (dashboardDatePreset === 'all' ? Number(dashboardAdjustments.extraSupplierRevenue || 0) : 0)),
    [filteredDashboardSupplierLogs, dashboardDatePreset, dashboardAdjustments.extraSupplierRevenue]
  );
  const livePosRevenue = useMemo(
    () => Math.max(0, filteredDashboardPosSales.reduce((sum, s) => sum + Number(s.totalAmount || 0), 0) + (dashboardDatePreset === 'all' ? Number(dashboardAdjustments.extraPosRevenue || 0) : 0)),
    [filteredDashboardPosSales, dashboardDatePreset, dashboardAdjustments.extraPosRevenue]
  );
  const totalOpenSupplierDebt = useMemo(
    () => Math.max(0, supplierLogs.reduce((sum, l) => sum + getLogRemainingDebt(l), 0) + Number(dashboardAdjustments.extraOpenDebt || 0)),
    [supplierLogs, dashboardAdjustments.extraOpenDebt]
  );
  const lowStockBooks = useMemo(() => inventoryList.filter(b => calculateTotalStock(b) < getEffectiveBookThreshold(b)), [inventoryList, isPeakSeasonActive]);

  // מרכז התראות חכם (מלאי נמוך + הזמנות מתעכבות + חובות ספקים מעל 30 יום)
  const smartNotifications = useMemo(() => {
    const items = [];
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    lowStockBooks.forEach(b => {
      const effThresh = getEffectiveBookThreshold(b);
      items.push({
        id: 'low_' + b.id,
        type: 'warning',
        title: `מלאי נמוך${isPeakSeasonActive && isSeasonalTitle(b.title) ? ' (כותר עונתי)' : ''}: ${b.title}`,
        desc: `נותרו ${calculateTotalStock(b)} עותקים (מתחת לרף ${effThresh})`,
        tab: 'inventory'
      });
    });

    pendingOrders.forEach(o => {
      const ageDays = Math.floor((now - Number(o.timestamp || now)) / dayMs);
      if (ageDays >= 1) {
        items.push({
          id: 'ord_' + o.id,
          type: 'urgent',
          title: `הזמנת חנות ממתינה (${ageDays} ימים)`,
          desc: `#${String(o.orderId || '').replace(/^#/, '')} — ${o.customerName}`,
          tab: 'orders'
        });
      }
    });

    suppliersList.forEach(s => {
      const openDebt = getSupplierOpenDebt(s.name);
      if (openDebt > 0) {
        const oldestUnpaid = supplierLogs
          .filter(l => (l.supplierName || '').trim() === (s.name || '').trim() && getLogRemainingDebt(l) > 0)
          .sort((a, b) => Number(a.timestamp || 0) - Number(b.timestamp || 0))[0];
        const ageDays = oldestUnpaid ? Math.floor((now - Number(oldestUnpaid.timestamp || now)) / dayMs) : 0;
        if (ageDays >= 30) {
          items.push({
            id: 'debt_' + s.id,
            type: 'debt',
            title: `חוב ספק פתוח מעל 30 יום: ${s.name}`,
            desc: `יתרה לגבייה: ₪${openDebt.toLocaleString()} (${ageDays} ימים)`,
            tab: 'suppliers'
          });
        }
      }

      // זיהוי מלאי קונסיגנציה ללא תנועה מעל 60 יום אצל ספק
      const held = getSupplierInventoryItems(s.name);
      const totalHeldQty = held.reduce((sum, x) => sum + x.amount, 0);
      if (totalHeldQty > 0) {
        const lastSale = supplierLogs
          .filter(l => (l.supplierName || '').trim() === (s.name || '').trim() && l.type === 'sale')
          .sort((a, b) => Number(b.timestamp || 0) - Number(a.timestamp || 0))[0];
        const lastActivityTs = lastSale?.timestamp || s.updatedAt || s.createdAt || now;
        const staleDays = Math.floor((now - Number(lastActivityTs)) / dayMs);
        if (staleDays >= 60) {
          items.push({
            id: 'stale_' + s.id,
            type: 'warning',
            title: `מלאי ללא דיווח מכירה (${staleDays} יום): ${s.name}`,
            desc: `${totalHeldQty} עותקים מוחזקים אצל הספק ללא מכירה לאחרונה`,
            tab: 'suppliers'
          });
        }
      }
    });

    return items;
  }, [lowStockBooks, pendingOrders, suppliersList, supplierLogs, inventoryList]);

  // --- אומדן רווחיות, רבי-מכר ותמלוגים ---
  const salesAnalytics = useMemo(() => {
    const getUnitProductionCost = (book, title = '') => {
      if (book && Number(book.productionCost) > 0) return Number(book.productionCost);
      const cat = findMatchingCatalogBook(title || book?.title || '');
      return Number(cat?.productionCost || 0);
    };

    const bookStats = new Map();
    const ensureStat = (title, matched) => {
      const key = matched?.id || normalizeBookTitle(title) || title;
      if (!bookStats.has(key)) {
        bookStats.set(key, {
          id: key,
          title: matched?.title || title,
          author: matched?.author || 'הוצאת ישיבת ירוחם',
          units: 0,
          revenue: 0,
          cost: 0,
          unitCost: getUnitProductionCost(matched, title),
          royaltyPct: Number(matched?.royaltyPct || 0)
        });
      }
      return bookStats.get(key);
    };

    // 1. מכירות דוכן (POS)
    filteredDashboardPosSales.forEach(sale => {
      (sale.items || []).forEach(it => {
        const b = inventoryList.find(x => x.id === it.bookId);
        const st = ensureStat(it.title, b);
        const qty = Number(it.qty || 0);
        const rev = Number(it.lineTotal || (Number(it.unitPrice || 0) * qty));
        st.units += qty;
        st.revenue += rev;
        st.cost += qty * st.unitCost;
      });
    });

    // 2. הזמנות מהחנות (אתר — ללא הזמנות בדיקה)
    filteredDashboardOrders.filter(o => !o.isTest).forEach(ord => {
      (ord.items || []).forEach(it => {
        const b = inventoryList.find(x => normalizeBookTitle(x.title) === normalizeBookTitle(it.name));
        const st = ensureStat(it.name, b);
        const qty = Number(it.quantity || 0);
        const estPrice = Number(b?.prices?.general || 0);
        st.units += qty;
        st.revenue += qty * estPrice;
        st.cost += qty * st.unitCost;
      });
    });

    // 3. הזמנות ומכירות מול ספקים וחנויות
    filteredDashboardSupplierLogs.filter(l => l.type !== 'return').forEach(log => {
      const lines = String(log.details || '').split('\n');
      lines.forEach(line => {
        const m = line.match(/^\d+\.\s*(.+?)\s*[—–-]\s*(\d+)\s*עותקים\s*[×x]\s*₪([\d.,]+)/);
        if (m) {
          const rawTitle = m[1].trim();
          const qty = Math.max(0, Number(m[2] || 0));
          const unitPrice = Number(String(m[3]).replace(/,/g, '')) || 0;
          if (qty > 0) {
            const b = inventoryList.find(x => normalizeBookTitle(x.title) === normalizeBookTitle(rawTitle));
            const st = ensureStat(rawTitle, b);
            st.units += qty;
            st.revenue += qty * unitPrice;
            st.cost += qty * st.unitCost;
          }
        }
      });
    });

    const allRanked = Array.from(bookStats.values()).sort((a, b) => b.units - a.units || b.revenue - a.revenue);
    const totalBooksProductionCost = allRanked.reduce((s, r) => s + r.cost, 0);
    const totalMarketingSpent = campaignsList.reduce((s, c) => s + Number(c.spent || 0), 0);
    const totalGrossRevenue = liveStoreRevenue + liveSupplierRevenue + livePosRevenue;

    const royaltyRows = allRanked
      .filter(r => r.royaltyPct > 0 && r.units > 0)
      .map(r => ({
        ...r,
        royaltyDue: Math.round((r.revenue * r.royaltyPct) / 100)
      }));
    const totalRoyaltiesDue = royaltyRows.reduce((s, r) => s + r.royaltyDue, 0);

    const totalAllExpenses = totalBooksProductionCost + totalMarketingSpent + totalRoyaltiesDue;
    const netProfitEstimate = totalGrossRevenue - totalAllExpenses;

    return {
      topBooks: allRanked.slice(0, 5),
      totalBooksProductionCost,
      totalMarketingSpent,
      totalAllExpenses,
      totalGrossRevenue,
      netProfitEstimate,
      royaltyRows,
      totalRoyaltiesDue
    };
  }, [filteredDashboardPosSales, filteredDashboardOrders, filteredDashboardSupplierLogs, campaignsList, inventoryList, liveStoreRevenue, liveSupplierRevenue, livePosRevenue]);

  const dailySummaryData = useMemo(() => {
    const todayStr = new Date().toLocaleDateString('he-IL');
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const startTs = todayStart.getTime();

    const todayPos = posSales.filter(s => Number(s.timestamp || 0) >= startTs || String(s.date || '').includes(todayStr));
    const todayOrders = ordersList.filter(o => !o.isTest && (Number(o.timestamp || 0) >= startTs || String(o.date || '').includes(todayStr)));

    const byPayment = { 'מזומן': 0, 'ביט': 0, 'פייבוקס': 0, 'אשראי': 0 };
    todayPos.forEach(s => {
      const m = s.paymentMethod || 'מזומן';
      byPayment[m] = (byPayment[m] || 0) + Number(s.totalAmount || 0);
    });

    const posTotal = todayPos.reduce((s, x) => s + Number(x.totalAmount || 0), 0);
    const webTotal = todayOrders.reduce((s, x) => s + Number(x.total || 0), 0);

    const booksMap = new Map();
    todayPos.forEach(s => (s.items || []).forEach(it => booksMap.set(it.title, (booksMap.get(it.title) || 0) + Number(it.qty || 0))));
    todayOrders.forEach(o => (o.items || []).forEach(it => booksMap.set(it.name, (booksMap.get(it.name) || 0) + Number(it.quantity || 0))));

    return {
      dateLabel: todayStr,
      posCount: todayPos.length,
      ordersCount: todayOrders.length,
      posTotal,
      webTotal,
      grandTotal: posTotal + webTotal,
      byPayment,
      booksSold: Array.from(booksMap.entries()).map(([title, qty]) => ({ title, qty }))
    };
  }, [posSales, ordersList]);

  const hasAnyDashboardAdjustment = useMemo(() => {
    const keys = ['extraCopies', 'extraWarehouseCopies', 'extraSuppliersCopies', 'extraRetailValue', 'extraProductionValue', 'extraStoreRevenue', 'extraSupplierRevenue', 'extraPosRevenue', 'extraOpenDebt'];
    return keys.some(k => Number(dashboardAdjustments[k] || 0) !== 0);
  }, [dashboardAdjustments]);

  // --- תפריט ניווט ראשי ---
  const navItems = [
    { id: 'dashboard', label: 'דאשבורד ובקרה', icon: LayoutDashboard, group: 'ראשי' },
    { id: 'pos', label: 'קופה מהירה (דוכן)', icon: CreditCard, group: 'מכירות והזמנות' },
    { id: 'orders', label: 'הזמנות חנות', icon: ShoppingCart, group: 'מכירות והזמנות', badge: pendingOrders.length },
    { id: 'subscribers', label: 'מועדון מנויים', icon: BookMarked, group: 'מכירות והזמנות', badge: subscribersList.filter(s => s.status === 'active').length },
    { id: 'inventory', label: 'ניהול מלאי', icon: Package, group: 'מלאי והפצה' },
    { id: 'internal_loans', label: 'השאלות בישיבה', icon: ArrowLeftRight, group: 'מלאי והפצה', badge: internalLoans.filter(l => l.status !== 'returned').length },
    { id: 'community_boxes', label: 'ארגזי קהילות ושגרירים', icon: Store, group: 'מלאי והפצה', badge: communityBoxes.filter(c => c.status !== 'settled').length },
    { id: 'suppliers', label: 'ספקים וחנויות', icon: Truck, group: 'מלאי והפצה' },
    { id: 'production', label: 'הפקת ספרים', icon: KanbanSquare, group: 'הפקה ושיווק' },
    { id: 'print_quotes', label: 'השוואת דפוסים', icon: Scale, group: 'הפקה ושיווק' },
    { id: 'marketing', label: 'שיווק ויח"צ', icon: Megaphone, group: 'הפקה ושיווק' },
    { id: 'notes', label: 'לוח פתקים', icon: StickyNote, group: 'מערכת' },
    { id: 'integrations', label: 'אוטומציה וגיבוי', icon: Settings, group: 'מערכת' },
    ...(userRole === 'admin' ? [{ id: 'users', label: 'ניהול משתמשים', icon: UserCog, group: 'מערכת' }] : [])
  ];

  const activeNavItem = navItems.find(i => i.id === activeTab) || navItems[0];
  const userInitial = (currentUserName || 'מ').trim().charAt(0);

  // סגנונות מערכת מתקדמים, אנימציות ומעברים חלקים (Editorial Studio Theme)
  const themeStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@600;700;800;900&family=Heebo:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700;800&display=swap');
    .erp-shell, .erp-shell * {
      font-family: 'Heebo', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .erp-shell .font-mono,
    .erp-shell kbd,
    .erp-shell code {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace !important;
    }
    .erp-large-font {
      zoom: 1.12;
    }
    .font-editorial {
      font-family: 'Frank Ruhl Libre', Georgia, serif !important;
      letter-spacing: -0.02em;
    }
    @keyframes pageEnter {
      0% { opacity: 0; transform: translateY(10px) scale(0.994); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes staggerItem {
      0% { opacity: 0; transform: translateY(8px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes modalPop {
      0% { opacity: 0; transform: translateY(14px) scale(0.965); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes backdropFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes toastSlideIn {
      from { opacity: 0; transform: translateY(16px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes tabProgressBar {
      0% { transform: scaleX(0); opacity: 1; }
      70% { transform: scaleX(0.88); opacity: 1; }
      100% { transform: scaleX(1); opacity: 0; }
    }
    .animate-page-enter {
      animation: pageEnter 0.34s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .animate-page-enter .grid > div {
      animation: staggerItem 0.36s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .animate-page-enter .grid > div:nth-child(2) { animation-delay: 35ms; }
    .animate-page-enter .grid > div:nth-child(3) { animation-delay: 70ms; }
    .animate-page-enter .grid > div:nth-child(4) { animation-delay: 105ms; }
    .animate-page-enter .grid > div:nth-child(5) { animation-delay: 140ms; }
    @keyframes drawerSlideIn {
      from { opacity: 0; transform: translateX(-28px); }
      to { opacity: 1; transform: translateX(0); }
    }
    .animate-drawer-slide {
      animation: drawerSlideIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    /* Physical Tactile 3D Hardcover & Page-Edge Book Card */
    .book-3d-card {
      position: relative;
      transform-style: preserve-3d;
      transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.28s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;
      box-shadow:
        -6px 8px 20px rgba(20, 20, 19, 0.08),
        inset -11px 0 14px -9px rgba(20, 20, 19, 0.32),
        inset -2px 0 3px rgba(255, 255, 255, 0.35),
        inset 3px 0 0 rgba(236, 229, 212, 0.72);
      background-image: linear-gradient(90deg, rgba(238,232,216,0.45) 0px, rgba(255,255,255,0) 4px);
    }
    .book-3d-card:hover {
      transform: translateY(-6px) scale(1.016);
      box-shadow:
        -10px 16px 32px rgba(20, 20, 19, 0.14),
        inset -12px 0 16px -8px rgba(20, 20, 19, 0.36),
        inset -2px 0 4px rgba(255, 255, 255, 0.42),
        inset 4px 0 0 rgba(229, 219, 198, 0.88);
    }
    .glass-panel {
      backdrop-filter: blur(22px) saturate(145%);
      -webkit-backdrop-filter: blur(22px) saturate(145%);
    }
    .premium-card {
      position: relative;
      overflow: hidden;
      transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.24s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease;
    }
    .premium-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 28px -10px rgba(20, 20, 19, 0.12);
    }
    .animate-tab-progress {
      transform-origin: right center;
      animation: tabProgressBar 0.34s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .animate-toast {
      animation: toastSlideIn 0.26s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .erp-shell .fixed.inset-0 {
      animation: backdropFade 0.18s ease-out both;
    }
    .erp-shell .fixed.inset-0 > div {
      animation: modalPop 0.24s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .erp-shell {
      font-feature-settings: "tnum" on, "lnum" on;
      font-variant-numeric: tabular-nums;
      background-color: #F6F5F2;
      background-image:
        radial-gradient(at 90% 5%, rgba(61, 74, 38, 0.045) 0px, transparent 48%),
        radial-gradient(at 10% 90%, rgba(180, 83, 9, 0.035) 0px, transparent 52%);
      color: #141413;
      overflow-x: hidden;
    }
    .erp-shell:not(.erp-dark) .bg-white,
    .erp-shell:not(.erp-dark) .bg-white\\/95 {
      background-color: rgba(255, 255, 255, 0.92);
    }
    .erp-shell:not(.erp-dark) .ring-slate-200\\/70,
    .erp-shell:not(.erp-dark) .ring-slate-200\\/80 {
      --tw-ring-color: rgba(20, 20, 19, 0.08);
    }
    .erp-shell:not(.erp-dark) .shadow-xs,
    .erp-shell:not(.erp-dark) .shadow-sm {
      box-shadow: 0 2px 10px rgba(20, 20, 19, 0.04), 0 1px 2px rgba(20, 20, 19, 0.03);
    }
    .erp-shell.erp-dark {
      background-color: #0A0B0D;
      background-image:
        radial-gradient(at 88% 8%, rgba(61, 74, 38, 0.14) 0px, transparent 45%),
        radial-gradient(at 12% 92%, rgba(180, 83, 9, 0.07) 0px, transparent 50%);
      color: #F4F4F5;
    }
    @keyframes scanLaser {
      0%, 100% { top: 12%; opacity: 0.75; }
      50% { top: 84%; opacity: 1; }
    }
    .animate-scan-laser {
      animation: scanLaser 1.8s ease-in-out infinite;
    }
    .erp-shell button {
      transition: transform 0.16s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s ease, color 0.2s ease, box-shadow 0.22s ease, border-color 0.2s ease;
    }
    .erp-shell button:active:not(:disabled) {
      transform: scale(0.97);
    }
    @media (max-width: 639px) {
      .erp-shell .fixed.inset-0.items-center:not(.print\\:static) {
        align-items: flex-end !important;
        padding: 0 !important;
      }
      .erp-shell .fixed.inset-0.items-center:not(.print\\:static) > div {
        border-top-left-radius: 1.5rem !important;
        border-top-right-radius: 1.5rem !important;
        border-bottom-left-radius: 0 !important;
        border-bottom-right-radius: 0 !important;
        max-height: 92vh !important;
        width: 100% !important;
        position: relative;
      }
      .erp-shell .fixed.inset-0.items-center:not(.print\\:static) > div::before {
        content: '';
        position: absolute;
        top: 8px;
        left: 50%;
        transform: translateX(-50%);
        width: 40px;
        height: 4px;
        border-radius: 9999px;
        background: rgba(148, 163, 184, 0.45);
        z-index: 30;
      }
      .erp-shell main button {
        min-height: 48px;
      }
    }
    .erp-shell ::-webkit-scrollbar { width: 7px; height: 7px; }
    .erp-shell ::-webkit-scrollbar-track { background: transparent; }
    .erp-shell ::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.35); border-radius: 9999px; }
    .erp-shell ::-webkit-scrollbar-thumb:hover { background: rgba(100, 116, 139, 0.55); }

    .erp-dark { color-scheme: dark; color: #F4F4F5; }
    .erp-dark .bg-white,
    .erp-dark .bg-white\\/95,
    .erp-dark .bg-white\\/80 {
      background-color: rgba(19, 21, 26, 0.92) !important;
      color: #F4F4F5 !important;
    }
    .erp-dark .border-slate-200,
    .erp-dark .border-slate-200\\/80,
    .erp-dark .border-slate-100 {
      border-color: rgba(255, 255, 255, 0.08) !important;
    }
    .erp-dark .bg-slate-50,
    .erp-dark .bg-slate-50\\/90,
    .erp-dark .bg-slate-50\\/80,
    .erp-dark .bg-slate-50\\/70,
    .erp-dark .bg-slate-50\\/50,
    .erp-dark .bg-stone-50 {
      background-color: rgba(26, 29, 36, 0.85) !important;
    }
    .erp-dark .bg-slate-100,
    .erp-dark .bg-slate-100\\/90 {
      background-color: rgba(34, 38, 48, 0.9) !important;
    }
    .erp-dark .bg-slate-200 { background-color: #273549 !important; }
    .erp-dark .bg-indigo-50,
    .erp-dark .bg-indigo-50\\/80,
    .erp-dark .bg-indigo-50\\/70,
    .erp-dark .bg-indigo-50\\/50,
    .erp-dark .bg-indigo-50\\/40,
    .erp-dark .bg-indigo-50\\/20 {
      background-color: rgba(37, 99, 235, 0.16) !important;
    }
    .erp-dark .bg-emerald-50,
    .erp-dark .bg-emerald-50\\/80,
    .erp-dark .bg-emerald-50\\/70,
    .erp-dark .bg-emerald-50\\/35 {
      background-color: rgba(5, 150, 105, 0.16) !important;
    }
    .erp-dark .bg-amber-50,
    .erp-dark .bg-amber-50\\/70,
    .erp-dark .bg-amber-50\\/30,
    .erp-dark .from-amber-50 {
      background-color: rgba(217, 119, 6, 0.16) !important;
    }
    .erp-dark .bg-rose-50,
    .erp-dark .bg-rose-50\\/80,
    .erp-dark .bg-rose-50\\/40,
    .erp-dark .bg-rose-50\\/25,
    .erp-dark .from-rose-50 {
      background-color: rgba(217, 26, 42, 0.16) !important;
    }
    .erp-dark .bg-purple-50,
    .erp-dark .bg-purple-50\\/70 {
      background-color: rgba(168, 85, 247, 0.16) !important;
    }
    .erp-dark .bg-pink-50 { background-color: rgba(236, 72, 153, 0.16) !important; }
    .erp-dark .bg-blue-50\\/70 { background-color: rgba(37, 99, 235, 0.16) !important; }

    .erp-dark .text-slate-900,
    .erp-dark .text-slate-800,
    .erp-dark .text-stone-900,
    .erp-dark .text-stone-800 { color: #F8FAFC !important; }
    .erp-dark .text-slate-700,
    .erp-dark .text-stone-700 { color: #E2E8F0 !important; }
    .erp-dark .text-slate-600,
    .erp-dark .text-stone-600 { color: #CBD5E1 !important; }
    .erp-dark .text-slate-500,
    .erp-dark .text-stone-500 { color: #94A3B8 !important; }
    .erp-dark .text-indigo-900,
    .erp-dark .text-indigo-800,
    .erp-dark .text-indigo-700,
    .erp-dark .text-indigo-600 { color: #93C5FD !important; }
    .erp-dark .text-emerald-900,
    .erp-dark .text-emerald-700,
    .erp-dark .text-emerald-600 { color: #6EE7B7 !important; }
    .erp-dark .text-amber-900,
    .erp-dark .text-amber-800,
    .erp-dark .text-amber-700 { color: #FCD34D !important; }
    .erp-dark .text-rose-800,
    .erp-dark .text-rose-700,
    .erp-dark .text-rose-600 { color: #FDA4AF !important; }
    .erp-dark .text-purple-900,
    .erp-dark .text-purple-700 { color: #D8B4FE !important; }
    .erp-dark .text-pink-700 { color: #F9A8D4 !important; }

    .erp-dark .border-slate-100,
    .erp-dark .border-slate-200,
    .erp-dark .border-slate-200\\/80,
    .erp-dark .border-slate-200\\/70,
    .erp-dark .border-slate-300,
    .erp-dark .border-stone-200,
    .erp-dark .divide-slate-100 > :not([hidden]) ~ :not([hidden]) {
      border-color: #1E293B !important;
    }
    .erp-dark [class*="ring-slate-200"],
    .erp-dark [class*="ring-slate-100"],
    .erp-dark [class*="ring-slate-300"],
    .erp-dark [class*="ring-stone-200"] {
      --tw-ring-color: #1E293B !important;
    }
    .erp-dark [class*="ring-indigo-100"],
    .erp-dark [class*="ring-indigo-200"] {
      --tw-ring-color: rgba(59, 130, 246, 0.35) !important;
    }
    .erp-dark [class*="ring-emerald-200"],
    .erp-dark [class*="ring-emerald-100"] {
      --tw-ring-color: rgba(16, 185, 129, 0.35) !important;
    }
    .erp-dark [class*="ring-amber-200"] {
      --tw-ring-color: rgba(217, 119, 6, 0.35) !important;
    }
    .erp-dark [class*="ring-rose-200"],
    .erp-dark [class*="ring-rose-100"] {
      --tw-ring-color: rgba(217, 26, 42, 0.4) !important;
    }
    .erp-dark [class*="ring-purple-200"] {
      --tw-ring-color: rgba(168, 85, 247, 0.35) !important;
    }
    .erp-dark input,
    .erp-dark select,
    .erp-dark textarea {
      background-color: #0F172A !important;
      color: #F8FAFC !important;
      border-color: #334155 !important;
    }
    .erp-dark input::placeholder,
    .erp-dark textarea::placeholder {
      color: #64748B !important;
    }
    .erp-dark tr:hover {
      background-color: rgba(30, 41, 59, 0.72) !important;
    }
    .erp-dark .print-paper-surface,
    .erp-dark .print-paper-surface * {
      background-color: #FFFFFF !important;
      color: #0F172A !important;
      border-color: #CBD5E1 !important;
    }
    @media print {
      body { background: #FFFFFF !important; }
      .print-paper-surface { box-shadow: none !important; }
    }
  `;

  // ==========================================
  // מסך התחברות
  // ==========================================
  if (!currentUser) {
    return (
      <div className={`min-h-screen relative flex items-center justify-center p-4 font-sans overflow-hidden transition-colors duration-300 ${darkMode ? 'bg-[#060A14]' : 'bg-gradient-to-br from-slate-100 via-indigo-50/60 to-slate-200'}`} dir="rtl">
        <style>{themeStyles}</style>
        <button
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          className={`fixed top-5 left-5 z-20 flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold shadow-lg backdrop-blur-md transition-all ${
            darkMode
              ? 'bg-slate-800/80 text-amber-300 ring-1 ring-slate-700 hover:bg-slate-700'
              : 'bg-white/85 text-slate-700 ring-1 ring-slate-200 hover:bg-white'
          }`}
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          <span>{darkMode ? 'מצב יום' : 'מצב לילה'}</span>
        </button>

        <div className="pointer-events-none absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#4B5320]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-indigo-600/25 blur-3xl" />

        <div className={`relative backdrop-blur-xl rounded-3xl shadow-2xl w-full max-w-md overflow-hidden ring-1 transition-colors ${darkMode ? 'bg-slate-900/95 ring-slate-700/80' : 'bg-white/95 ring-white/60'}`}>
          <div className="bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#580C15] p-8 text-center text-white space-y-3.5 relative">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#D91A2A] to-[#B91C1C] mx-auto flex items-center justify-center shadow-lg ring-1 ring-white/25">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">הוצאת ספרי הישיבה</h1>
              <p className="text-xs text-slate-300/90 mt-1">מערכת ניהול מלאי, הפצה והפקה — ישיבת ההסדר ירוחם</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="p-7 space-y-5">
            <div className="space-y-1.5">
              <label className={`block text-xs font-bold ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>שם משתמש</label>
              <div className="relative">
                <UserCog className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="text"
                  autoFocus
                  value={loginForm.username}
                  onChange={e => { setLoginForm({ ...loginForm, username: e.target.value }); setLoginError(''); }}
                  placeholder="הזן שם משתמש..."
                  className={`w-full pr-10 pl-3 py-3 border rounded-xl text-sm outline-none transition-all ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30'
                      : 'bg-slate-50/80 border-slate-200 text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500'
                  }`}
                  dir="ltr"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={`block text-xs font-bold ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>סיסמה</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="password"
                  value={loginForm.password}
                  onChange={e => { setLoginForm({ ...loginForm, password: e.target.value }); setLoginError(''); }}
                  placeholder="••••••••"
                  className={`w-full pr-10 pl-3 py-3 border rounded-xl text-sm outline-none transition-all ${
                    darkMode
                      ? 'bg-slate-800 border-slate-700 text-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30'
                      : 'bg-slate-50/80 border-slate-200 text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500'
                  }`}
                  dir="ltr"
                />
              </div>
            </div>

            {loginError && (
              <div className="bg-rose-500/15 border border-rose-500/30 text-rose-500 text-xs font-bold p-3 rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-l from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-600 text-white py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
            >
              <LogIn className="w-4 h-4" /> כניסה למערכת
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 pt-1">
              <span className={`w-2 h-2 rounded-full ${dbConnected ? 'bg-emerald-500' : 'bg-amber-400'}`} />
              <span>{dbConnected ? 'מחובר למסד הנתונים בענן' : 'מוכן לעבודה (מצב מקומי / ענן)'}</span>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================
  // תצוגה ראשית
  // ==========================================
  return (
    <div className={`erp-shell ${isLargeFontMode ? 'erp-large-font' : ''} min-h-screen flex flex-col font-sans antialiased transition-colors duration-300 ${darkMode ? 'erp-dark bg-[#0A0B0D] text-zinc-100' : 'bg-[#F6F5F2] text-[#141413]'}`} dir="rtl">
      <style>{themeStyles}</style>

      {/* Toast Notification */}
      {toast && (
        <div className={`animate-toast fixed bottom-24 lg:bottom-24 left-5 z-[100] px-4 py-3 rounded-2xl shadow-2xl backdrop-blur-xl text-white text-sm font-bold flex items-center gap-2.5 ring-1 ring-white/20 print:hidden ${
          toast.type === 'success' ? 'bg-emerald-600/95' :
          toast.type === 'error' ? 'bg-rose-600/95' :
          toast.type === 'warning' ? 'bg-amber-600/95' : 'bg-zinc-900/95'
        }`}>
          {toast.type === 'success' && <CheckCircle className="w-4 h-4 shrink-0" />}
          {toast.type === 'error' && <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="opacity-75 hover:opacity-100 mr-1"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Mobile Header */}
      {!isKioskMode && (
      <header className={`lg:hidden glass-panel px-4 py-3 flex items-center justify-between sticky top-0 z-30 border-b print:hidden ${darkMode ? 'bg-[#13151A]/90 border-white/[0.08] text-white' : 'bg-white/85 border-black/[0.08] text-[#141413]'}`}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#3D4A26] to-[#566636] flex items-center justify-center shadow-xs">
            <BookOpen className="w-4 h-4 text-amber-100" />
          </div>
          <div>
            <span className="font-editorial font-extrabold text-sm block leading-tight">הוצאת ספרי ישיבת ירוחם</span>
            <span className="text-[10px] opacity-65">{activeNavItem?.label}</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => { setIsCommandOpen(true); setCommandQuery(''); }}
            className="p-2 rounded-xl bg-black/5 hover:bg-black/10 transition-colors"
            title="חיפוש ופקודות (Ctrl+K)"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl bg-black/5 hover:bg-black/10 transition-colors"
            title={darkMode ? 'מצב יום' : 'מצב לילה'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#3D4A26]" />}
          </button>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-xl bg-[#3D4A26] text-white">
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>
      )}

      {/* Mobile Drawer */}
      {!isKioskMode && mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs print:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="bg-[#13151A] text-white w-72 h-full p-4 space-y-1.5 overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center pb-3.5 mb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-200" />
                <span className="font-editorial font-bold text-base">כל מסכי ההוצאה</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-xl bg-white/10"><X className="w-4 h-4" /></button>
            </div>
            {navItems.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    activeTab === item.id ? 'bg-[#3D4A26] text-amber-50 font-bold' : 'text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-3"><Icon className="w-4 h-4" />{item.label}</span>
                  {item.badge > 0 && <span className="bg-amber-500 text-slate-950 text-xs font-extrabold px-2 py-0.5 rounded-full">{item.badge}</span>}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => { setMobileMenuOpen(false); setIsBoxCalcOpen(true); }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold text-amber-200 bg-white/10 hover:bg-white/15"
            >
              <Boxes className="w-4 h-4 text-amber-300" /> מחשבון משקל ועמודים
            </button>
            <div className="pt-4 mt-4 border-t border-white/10 space-y-2.5">
              <div className="px-3 text-xs text-zinc-300 flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#3D4A26] text-amber-100 font-bold flex items-center justify-center">{userInitial}</div>
                <div>
                  <strong className="text-white block">{currentUserName}</strong>
                  <span className="text-[10px] text-zinc-400">{userRole === 'admin' ? 'מנהל מערכת' : 'צופה בלבד'}</span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full bg-rose-600/90 hover:bg-rose-700 text-white py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" /> התנתק מהמערכת
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Wrapper (Full Edge-to-Edge Canvas) */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {isTabTransitioning && (
          <div className="fixed top-0 inset-x-0 h-[3px] z-50 pointer-events-none print:hidden overflow-hidden">
            <div className="animate-tab-progress h-full w-full bg-gradient-to-l from-[#3D4A26] via-amber-500 to-emerald-500" />
          </div>
        )}

        {/* Desktop Floating Glass Top Island Header (Linear / Arc / VisionOS Style) */}
        {!isKioskMode && (
        <div className="hidden lg:block sticky top-3 z-30 px-6 print:hidden pointer-events-none">
          <div className={`pointer-events-auto max-w-[1680px] mx-auto glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 border transition-all ${
            darkMode
              ? 'bg-[#13151A]/85 border-white/[0.08] shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
              : 'bg-white/80 border-slate-200/75 shadow-[0_10px_36px_rgba(20,20,19,0.06)] ring-1 ring-white/60'
          }`}>
            {/* ימין: לוגו + ניווט טבלאות מרכזיות בצורת Pill */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center gap-2.5 pl-2 group shrink-0"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3D4A26] to-[#526334] text-amber-50 flex items-center justify-center shadow-sm ring-1 ring-black/10 group-hover:scale-105 transition-transform">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="text-right hidden xl:block">
                  <span className="font-editorial text-sm font-extrabold block leading-none">ספרי ישיבת ירוחם</span>
                  <span className="text-[10px] opacity-60 flex items-center gap-1 mt-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${dbConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    {dbConnected ? 'ענן מסונכרן' : 'מצב מקומי'}
                  </span>
                </div>
              </button>

              <div className={`flex items-center gap-1 p-1 rounded-xl border ${darkMode ? 'bg-white/[0.04] border-white/[0.06]' : 'bg-[#F6F5F2]/90 border-black/[0.06]'}`}>
                {[
                  { id: 'dashboard', label: 'דאשבורד' },
                  { id: 'pos', label: 'קופת דוכן' },
                  { id: 'inventory', label: 'מלאי' },
                  { id: 'orders', label: 'הזמנות', badge: pendingOrders.length },
                  { id: 'suppliers', label: 'ספקים' },
                  { id: 'production', label: 'הפקה' }
                ].map(tab => {
                  const isAct = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                        isAct
                          ? 'bg-[#3D4A26] text-amber-50 shadow-xs'
                          : darkMode ? 'text-zinc-300 hover:text-white hover:bg-white/[0.06]' : 'text-slate-600 hover:text-[#141413] hover:bg-white/80'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {tab.badge > 0 && (
                        <span className={`text-[10px] font-mono font-extrabold px-1.5 py-0.2 rounded-full ${isAct ? 'bg-amber-400 text-slate-950' : 'bg-rose-600 text-white'}`}>
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* תפריט כל המסכים המשניים */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsAllScreensMenuOpen(prev => !prev)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                      ['subscribers', 'internal_loans', 'community_boxes', 'print_quotes', 'marketing', 'notes', 'integrations', 'users'].includes(activeTab)
                        ? 'bg-[#3D4A26] text-amber-50'
                        : darkMode ? 'text-zinc-300 hover:bg-white/[0.06]' : 'text-slate-600 hover:bg-white/80'
                    }`}
                  >
                    <span>עוד מסכים</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  {isAllScreensMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden py-1.5" dir="rtl">
                      {navItems
                        .filter(i => !['dashboard', 'pos', 'inventory', 'orders', 'suppliers', 'production'].includes(i.id))
                        .map(item => {
                          const Icon = item.icon;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => { setActiveTab(item.id); setIsAllScreensMenuOpen(false); }}
                              className={`w-full text-right px-3.5 py-2 text-xs font-bold flex items-center justify-between hover:bg-slate-50 ${
                                activeTab === item.id ? 'text-[#3D4A26] bg-emerald-50/70' : 'text-slate-700'
                              }`}
                            >
                              <span className="flex items-center gap-2"><Icon className="w-3.5 h-3.5 text-slate-500" /> {item.label}</span>
                              {item.badge > 0 && <span className="bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded-md text-[10px] font-mono">{item.badge}</span>}
                            </button>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* מרכז: גלולת Raycast-Style Command Center & Voice AI */}
            <div className="flex items-center gap-1.5 flex-1 max-w-md justify-center">
              <div className={`flex items-center gap-1.5 w-full px-3 py-1.5 rounded-full border transition-all ${
                darkMode ? 'bg-white/[0.05] border-white/[0.08] hover:border-white/20' : 'bg-[#F6F5F2]/90 border-black/[0.08] hover:border-black/20 shadow-inner'
              }`}>
                <button
                  type="button"
                  onClick={() => { setIsCommandOpen(true); setCommandQuery(''); }}
                  className="flex items-center gap-2 flex-1 text-right text-xs opacity-75 hover:opacity-100 truncate"
                >
                  <Search className="w-3.5 h-3.5 shrink-0 text-[#3D4A26]" />
                  <span className="truncate font-medium">מרכז הפקודות (ספר, ספק, פעולה)...</span>
                  <kbd className="text-[10px] font-mono bg-white/80 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200 mr-auto shrink-0" dir="ltr">Ctrl+K</kbd>
                </button>
                <span className="h-4 w-px bg-slate-300/60" />
                <button
                  type="button"
                  onClick={() => { setIsAiAssistantOpen(true); handleStartVoiceRecognition(); }}
                  className="p-1.5 rounded-full bg-[#3D4A26] hover:bg-[#4E5E31] text-amber-50 shrink-0"
                  title="הקלטת פקודה קולית בעברית ל-AI"
                >
                  <Mic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsAiAssistantOpen(true)}
                  className="text-[11px] font-extrabold text-[#3D4A26] hover:underline px-1.5 shrink-0"
                >
                  AI
                </button>
              </div>
            </div>

            {/* שמאל: התראות, כלים מתקדמים, פונט, מצב כהה ויציאה */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsNotificationsOpen(prev => !prev)}
                  className={`relative p-2 rounded-xl border transition-all ${
                    smartNotifications.length > 0
                      ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                      : 'bg-transparent border-slate-200/80 text-slate-600 hover:bg-slate-100'
                  }`}
                  title="מרכז התראות"
                >
                  <Bell className="w-4 h-4" />
                  {smartNotifications.length > 0 && (
                    <span className="absolute -top-1.5 -left-1.5 bg-rose-600 text-white text-[10px] font-mono font-extrabold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                      {smartNotifications.length}
                    </span>
                  )}
                </button>

                {isNotificationsOpen && (
                  <div className="absolute left-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden" dir="rtl">
                    <div className="p-3.5 border-b bg-slate-50 flex justify-between items-center">
                      <span className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5 text-amber-600" /> התראות מערכת ({smartNotifications.length})
                      </span>
                      <button onClick={() => setIsNotificationsOpen(false)} className="text-slate-400 hover:text-slate-700"><X className="w-3.5 h-3.5" /></button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {smartNotifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-emerald-700 font-medium">הכל תקין! אין התראות דחופות כרגע.</div>
                      ) : (
                        smartNotifications.map(n => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => { setActiveTab(n.tab); setIsNotificationsOpen(false); }}
                            className="w-full text-right p-3 hover:bg-slate-50 transition-colors block"
                          >
                            <p className={`text-xs font-extrabold ${n.type === 'urgent' || n.type === 'debt' ? 'text-rose-700' : 'text-amber-800'}`}>{n.title}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{n.desc}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsLargeFontMode(prev => !prev)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-black border transition-all ${
                  isLargeFontMode ? 'bg-amber-500 text-white border-amber-500' : 'bg-transparent border-slate-200/80 text-slate-700 hover:bg-slate-100'
                }`}
                title="הגדל גופנים וכפתורים"
              >
                א+
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsMoreToolsOpen(prev => !prev)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200/80 hover:bg-slate-100 flex items-center gap-1.5"
                >
                  <Sliders className="w-3.5 h-3.5 text-[#3D4A26]" />
                  <span>כלים</span>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {isMoreToolsOpen && (
                  <div className="absolute left-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden py-1.5" dir="rtl">
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreToolsOpen(false);
                        setCalcItems([{ bookId: inventoryList[0]?.id || '', quantity: 10, customPrice: '' }]);
                        setCalcDiscountPct(0);
                        setIsPurchaseCalcOpen(true);
                      }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-amber-50 flex items-center gap-2.5"
                    >
                      <Calculator className="w-4 h-4 text-amber-600" /> מחשבון ספרים והצעות
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setIsBundleBuilderOpen(true); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-purple-50 flex items-center gap-2.5"
                    >
                      <Gift className="w-4 h-4 text-purple-600" /> מחולל חבילות מתנה וחתנים
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setIsStoreLocatorOpen(true); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-emerald-50 flex items-center gap-2.5"
                    >
                      <Compass className="w-4 h-4 text-emerald-600" /> מפת חנויות ארצית
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setIsGeoHeatmapOpen(true); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-rose-50 flex items-center gap-2.5"
                    >
                      <Globe className="w-4 h-4 text-[#B91C1C]" /> מפת חום גיאוגרפית (קוראים)
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setIsVouchersModalOpen(true); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-amber-50 flex items-center gap-2.5"
                    >
                      <Ticket className="w-4 h-4 text-amber-600" /> שוברי מתנה ({vouchersList.filter(v => Number(v.remainingBalance || 0) > 0).length})
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setIsDedicationsModalOpen(true); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-rose-50 flex items-center gap-2.5"
                    >
                      <Heart className="w-4 h-4 text-rose-600" /> הקדשות וגיוס מהדורות ({dedicationsList.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setActiveTab('community_boxes'); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-indigo-50 flex items-center gap-2.5"
                    >
                      <Store className="w-4 h-4 text-indigo-600" /> ארגזי קהילות ({communityBoxes.filter(c => c.status !== 'settled').length})
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setIsContinuousVoiceCountOpen(true); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-amber-50 flex items-center gap-2.5"
                    >
                      <Mic className="w-4 h-4 text-amber-700" /> ספירה קולית רציפה במחסן
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setIsBoxCalcOpen(true); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-indigo-50 flex items-center gap-2.5"
                    >
                      <Boxes className="w-4 h-4 text-indigo-600" /> מחשבון ארגזים ועמודים
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setIsBoardSummaryOpen(true); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-amber-50 flex items-center gap-2.5"
                    >
                      <Award className="w-4 h-4 text-amber-700" /> דוח שנתי מסכם להנהלה
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setIsCustomersModalOpen(true); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-sky-50 flex items-center gap-2.5"
                    >
                      <Users className="w-4 h-4 text-sky-600" /> לקוחות ובוגרים ({customersList.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setIsQuickPayLinkOpen(true); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-indigo-50 flex items-center gap-2.5"
                    >
                      <CreditCard className="w-4 h-4 text-indigo-600" /> קישור תשלום מהיר לבוגרים
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreToolsOpen(false);
                        setPrintPlannerBookId(prev => prev || inventoryList[0]?.id || '');
                        setIsPrintPlannerOpen(true);
                      }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-amber-50 flex items-center gap-2.5"
                    >
                      <Printer className="w-4 h-4 text-amber-600" /> סימולטור הדפסה מול מלאי
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setIsAuditModalOpen(true); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-2.5"
                    >
                      <Activity className="w-4 h-4 text-slate-600" /> יומן פעולות וביקורת
                    </button>
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      type="button"
                      onClick={() => { setIsMoreToolsOpen(false); setActiveTab('integrations'); }}
                      className="w-full text-right px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50 flex items-center gap-2.5"
                    >
                      <ShieldCheck className="w-4 h-4" /> {autoBackupSettings.enabled ? 'גיבוי אוטומטי פעיל' : 'הגדרות גיבוי'}
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-xl border border-slate-200/80 hover:bg-slate-100 transition-colors"
                title={darkMode ? 'מצב יום (בהיר)' : 'מצב לילה (כהה)'}
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-xl border border-rose-200/80 bg-rose-50/70 hover:bg-rose-600 text-rose-700 hover:text-white transition-colors"
                title={`התנתק (${currentUserName})`}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        )}

        {/* סרגל נעילת מצב דוכן */}
        {isKioskMode && (
          <div className="bg-gradient-to-l from-[#1C2414] via-slate-900 to-[#0F172A] text-white px-4 py-3 flex items-center justify-between gap-3 shadow-lg sticky top-0 z-30 print:hidden">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center ring-1 ring-amber-300/30">
                <Store className="w-4 h-4" />
              </div>
              <div>
                <span className="font-extrabold text-sm block leading-tight">מצב דוכן — הוצאת ספרי ישיבת ירוחם</span>
                <span className="text-[11px] text-slate-300">גישה מוגבלת לקופה המהירה בלבד (נתוני הנהלה ועלויות מוסתרים)</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => { setKioskUnlockPass(''); setIsKioskUnlockOpen(true); }}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-sm shrink-0"
            >
              <Unlock className="w-3.5 h-3.5" /> שחרר מצב דוכן
            </button>
          </div>
        )}

        {/* Main Content Area — Edge-to-Edge Container */}
        <main className={`flex-1 p-4 pb-28 md:p-6 lg:px-8 lg:pt-6 lg:pb-28 max-w-[1680px] w-full mx-auto overflow-x-hidden ${(printDoc || isPosterModalOpen || supplierStatementTarget) ? 'print:hidden' : ''}`}>
          <div key={activeTab} className="animate-page-enter">
        {/* ==================== 1. DASHBOARD ==================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* באנר עדכון אחרון חי מיומן הפעולות */}
            <div className="bg-white/95 ring-1 ring-slate-200/80 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  עדכון אחרון
                </span>
                {auditLogs[0] ? (
                  <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">{auditLogs[0].category}</span>
                    <span className="font-extrabold text-slate-900 truncate">{auditLogs[0].action}</span>
                    {auditLogs[0].details && <span className="text-slate-500 truncate max-w-md">— {auditLogs[0].details}</span>}
                    <span className="text-[11px] text-slate-400">({auditLogs[0].user} · {auditLogs[0].date})</span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-500">עדיין לא נרשמו פעולות אחרונות — כל עדכון מלאי, מכירה או הזמנה יופיע כאן בזמן אמת.</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsAuditModalOpen(true)}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-3 py-1.5 rounded-xl transition-colors shrink-0 flex items-center gap-1"
              >
                <Activity className="w-3.5 h-3.5" /> יומן פעולות מלא ({auditLogs.length})
              </button>
            </div>

            {/* Asymmetric Bento Grid — Hero Executive Card + Interactive SVG Area Sparkline + Interactive Channel Donut */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              <div className="xl:col-span-8 relative overflow-hidden rounded-3xl bg-gradient-to-bl from-[#1D2415] via-[#151A12] to-[#0D0F0E] p-6 md:p-7 text-white shadow-[0_18px_45px_rgba(20,20,19,0.18)] border border-white/[0.1] flex flex-col justify-between gap-6">
                <div className="pointer-events-none absolute -left-24 -top-24 w-72 h-72 rounded-full bg-[#4D5E30]/25 blur-3xl" />
                <div className="pointer-events-none absolute -right-16 -bottom-24 w-64 h-64 rounded-full bg-amber-500/12 blur-3xl" />

                <div className="relative flex flex-col md:flex-row md:items-start justify-between gap-5">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 text-[11px] font-bold text-amber-200/90 bg-white/[0.08] border border-white/[0.1] px-3 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>מרכז טלמטריה חי · {hebrewOpportunityWindow.hebrewDateText}</span>
                      {hasAnyDashboardAdjustment && <span className="text-amber-300 font-extrabold">· התאמות ידניות</span>}
                    </div>
                    <h2 className="font-editorial text-2xl md:text-3xl font-extrabold tracking-tight text-white">שלום {currentUserName}, תמונת ההוצאה</h2>
                    <p className="text-xs text-zinc-300/80">סנכרון מיידי של רווח נקי, שווי מלאי בקטלוג ותזרים ערוצי ההפצה</p>
                  </div>

                  {/* 4 כפתורי פעולה מהירים עגולים */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    {[
                      { label: 'מכירה בדוכן', icon: CreditCard, cls: 'bg-[#4D5E30] hover:bg-[#5E723C] text-amber-50 ring-amber-300/30', onClick: () => setActiveTab('pos') },
                      { label: 'סריקת דאנאקוד', icon: Camera, cls: 'bg-white/10 hover:bg-white/20 text-white ring-white/15', onClick: () => { setScannerError(''); setManualBarcodeInput(''); setUnmatchedScanCode(''); setScannerTarget('pos'); } },
                      { label: 'הזמנה מספק', icon: Truck, cls: 'bg-white/10 hover:bg-white/20 text-emerald-300 ring-white/15', onClick: () => setActiveTab('suppliers') },
                      { label: 'עוזר AI קולי', icon: Mic, cls: 'bg-amber-400 hover:bg-amber-300 text-slate-950 ring-amber-200', onClick: () => { setIsAiAssistantOpen(true); handleStartVoiceRecognition(); } },
                    ].map(qa => {
                      const QIcon = qa.icon;
                      return (
                        <button
                          key={qa.label}
                          type="button"
                          onClick={qa.onClick}
                          className="group flex flex-col items-center gap-1.5 text-center"
                          title={qa.label}
                        >
                          <span className={`w-11 h-11 rounded-full flex items-center justify-center ring-1 shadow-md group-hover:scale-105 transition-transform ${qa.cls}`}>
                            <QIcon className="w-4 h-4" />
                          </span>
                          <span className="text-[10px] font-bold text-zinc-300 group-hover:text-white transition-colors hidden sm:block">{qa.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* מדדי עומק + SVG Area Sparkline חי ל-14 הימים האחרונים */}
                <div className="relative grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-white/[0.06] border border-white/[0.1] rounded-2xl p-4 tabular-nums">
                  <div className="md:col-span-7 flex flex-wrap items-center gap-6">
                    <div>
                      <span className="text-[11px] font-semibold text-zinc-400 block">רווח נקי משוער</span>
                      <span className={`text-3xl md:text-4xl font-black tracking-tight ${salesAnalytics.netProfitEstimate >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        ₪{Math.round(salesAnalytics.netProfitEstimate).toLocaleString()}
                      </span>
                    </div>
                    <div className="h-10 w-px bg-white/10 hidden sm:block" />
                    <div>
                      <span className="text-[11px] font-semibold text-zinc-400 block">שווי מלאי כולל (צרכן)</span>
                      <span className="text-xl md:text-2xl font-extrabold text-white">₪{totalRetailValue.toLocaleString()}</span>
                    </div>
                    <div className="h-10 w-px bg-white/10 hidden sm:block" />
                    <div>
                      <span className="text-[11px] font-semibold text-zinc-400 block">יתרת חוב מספקים</span>
                      <span className={`text-xl md:text-2xl font-extrabold ${totalOpenSupplierDebt > 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
                        ₪{totalOpenSupplierDebt.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Animated Live SVG Area Sparkline */}
                  <div className="md:col-span-5 flex flex-col justify-end">
                    {(() => {
                      const dayMs = 24 * 60 * 60 * 1000;
                      const now = Date.now();
                      const pts = Array.from({ length: 12 }, (_, idx) => {
                        const start = now - (11 - idx) * dayMs;
                        const end = start + dayMs;
                        const revDay =
                          posSales.filter(s => Number(s.timestamp || 0) >= start && Number(s.timestamp || 0) < end).reduce((a, b) => a + Number(b.totalAmount || 0), 0) +
                          ordersList.filter(o => !o.isTest && Number(o.timestamp || 0) >= start && Number(o.timestamp || 0) < end).reduce((a, b) => a + Number(b.total || 0), 0);
                        return revDay;
                      });
                      const hasData = pts.some(v => v > 0);
                      const vals = hasData ? pts : [18, 26, 22, 34, 41, 38, 52, 47, 63, 58, 72, 84];
                      const maxV = Math.max(1, ...vals);
                      const coords = vals.map((v, i) => {
                        const x = Math.round((i / (vals.length - 1)) * 220);
                        const y = Math.round(46 - (v / maxV) * 38);
                        return `${x},${y}`;
                      });
                      const linePath = `M ${coords.join(' L ')}`;
                      const areaPath = `${linePath} L 220,52 L 0,52 Z`;
                      return (
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] text-zinc-400 font-semibold">
                            <span>מגמת מכירות (12 ימים אחרונים)</span>
                            <span className="text-emerald-400 font-mono">{hasData ? 'נתונים חיים' : 'קצב פעילות'}</span>
                          </div>
                          <svg viewBox="0 0 220 54" className="w-full h-14 overflow-visible">
                            <defs>
                              <linearGradient id="heroAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#10B981" stopOpacity="0.42" />
                                <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                              </linearGradient>
                            </defs>
                            <path d={areaPath} fill="url(#heroAreaGrad)" />
                            <path d={linePath} fill="none" stroke="#34D399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* כרטיס בנטו אינטראקטיבי — Donut התפלגות ערוצים ומלאי */}
              <div className="xl:col-span-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4 tabular-nums">
                {(() => {
                  const sumRev = Math.max(1, liveStoreRevenue + liveSupplierRevenue + livePosRevenue);
                  const webPct = Math.round((liveStoreRevenue / sumRev) * 100);
                  const supPct = Math.round((liveSupplierRevenue / sumRev) * 100);
                  const posPct = Math.max(0, 100 - webPct - supPct);
                  const r = 40;
                  const circ = 2 * Math.PI * r;
                  const webLen = (webPct / 100) * circ;
                  const supLen = (supPct / 100) * circ;
                  const posLen = (posPct / 100) * circ;

                  return (
                    <>
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">התפלגות הכנסות</span>
                          <h3 className="font-extrabold text-base text-slate-900">לפי ערוץ מכירה</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => { setKpiRevenueTab('summary'); setKpiDrilldownModal('revenue'); }}
                          className="text-xs font-bold text-[#3D4A26] hover:underline"
                        >
                          פירוט מלא ←
                        </button>
                      </div>

                      <div className="flex items-center gap-5">
                        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                          <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90">
                            <circle cx="50" cy="50" r={r} fill="none" stroke="#E2E8F0" strokeWidth="13" />
                            <circle
                              cx="50" cy="50" r={r} fill="none" stroke="#2563EB" strokeWidth="13"
                              strokeDasharray={`${webLen} ${circ}`} strokeDashoffset={0}
                              className="cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={() => { setKpiRevenueTab('web'); setKpiDrilldownModal('revenue'); }}
                            />
                            <circle
                              cx="50" cy="50" r={r} fill="none" stroke="#141413" strokeWidth="13"
                              strokeDasharray={`${supLen} ${circ}`} strokeDashoffset={-webLen}
                              className="cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={() => { setKpiRevenueTab('suppliers'); setKpiDrilldownModal('revenue'); }}
                            />
                            <circle
                              cx="50" cy="50" r={r} fill="none" stroke="#059669" strokeWidth="13"
                              strokeDasharray={`${posLen} ${circ}`} strokeDashoffset={-(webLen + supLen)}
                              className="cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={() => { setKpiRevenueTab('pos'); setKpiDrilldownModal('revenue'); }}
                            />
                          </svg>
                          <div className="absolute text-center pointer-events-none">
                            <span className="text-[10px] text-slate-400 block">סה"כ</span>
                            <strong className="text-xs font-black text-slate-900">₪{Math.round(liveStoreRevenue + liveSupplierRevenue + livePosRevenue).toLocaleString()}</strong>
                          </div>
                        </div>

                        <div className="flex-1 space-y-2 text-xs">
                          <button type="button" onClick={() => { setKpiRevenueTab('web'); setKpiDrilldownModal('revenue'); }} className="w-full flex items-center justify-between p-1.5 rounded-lg hover:bg-blue-50/70 transition-colors">
                            <span className="flex items-center gap-2 font-bold text-slate-700"><span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" /> אתר הישיבה</span>
                            <span className="font-mono font-extrabold text-[#2563EB]">{webPct}%</span>
                          </button>
                          <button type="button" onClick={() => { setKpiRevenueTab('suppliers'); setKpiDrilldownModal('revenue'); }} className="w-full flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                            <span className="flex items-center gap-2 font-bold text-slate-700"><span className="w-2.5 h-2.5 rounded-full bg-[#141413]" /> ספקים וחנויות</span>
                            <span className="font-mono font-extrabold text-slate-900">{supPct}%</span>
                          </button>
                          <button type="button" onClick={() => { setKpiRevenueTab('pos'); setKpiDrilldownModal('revenue'); }} className="w-full flex items-center justify-between p-1.5 rounded-lg hover:bg-emerald-50/70 transition-colors">
                            <span className="flex items-center gap-2 font-bold text-slate-700"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> דוכן / קופה</span>
                            <span className="font-mono font-extrabold text-emerald-700">{posPct}%</span>
                          </button>
                        </div>
                      </div>

                      {/* פס מלאי מחסן מול ספקים בתוך כרטיס הבנטו */}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setKpiDrilldownModal('copies')}
                        onKeyDown={e => { if (e.key === 'Enter') setKpiDrilldownModal('copies'); }}
                        className="pt-3 border-t border-slate-100 space-y-1.5 cursor-pointer"
                      >
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-slate-600">מחסן: <strong className="text-slate-900">{totalWarehouseCopies.toLocaleString()}</strong></span>
                          <span className="text-slate-600">ספקים: <strong className="text-emerald-700">{totalSuppliersCopies.toLocaleString()}</strong></span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                          <div className="bg-[#3D4A26] h-full" style={{ width: `${totalCopiesInSystem > 0 ? Math.min(100, (totalWarehouseCopies / totalCopiesInSystem) * 100) : 50}%` }} />
                          <div className="bg-emerald-500 h-full" style={{ width: `${totalCopiesInSystem > 0 ? Math.min(100, (totalSuppliersCopies / totalCopiesInSystem) * 100) : 50}%` }} />
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* סרגל כלים מקצועי נפרד — ללא עומס ויזואלי על הכרטיס הראשי */}
            <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center gap-2 shadow-2xs">
              <button
                type="button"
                onClick={() => handleAskAiAssistant('הפק סיכום מנהלים חכם')}
                className="bg-[#0F172A] hover:bg-slate-800 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" /> סיכום מנהלים חכם
              </button>
              <button onClick={() => setIsAiAssistantOpen(true)} className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5">
                <Bot className="w-3.5 h-3.5 text-[#B91C1C]" /> עוזר AI
              </button>
              <button onClick={() => setIsVouchersModalOpen(true)} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-amber-600" /> שוברי מתנה ({vouchersList.filter(v => Number(v.remainingBalance || 0) > 0).length})
              </button>
              <button onClick={() => setIsDedicationsModalOpen(true)} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-600" /> הקדשות וגיוס ({dedicationsList.length})
              </button>
              <button onClick={() => setActiveTab('community_boxes')} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-indigo-600" /> ארגזי קהילות ({communityBoxes.filter(c => c.status !== 'settled').length})
              </button>
              <button onClick={() => setIsGeoHeatmapOpen(true)} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-600" /> מפת קוראים ארצית
              </button>
              <button onClick={() => setIsStoreLocatorOpen(true)} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-slate-600" /> מפת חנויות
              </button>
              <button onClick={() => setIsWhatIfOpen(true)} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-slate-600" /> מה אם?
              </button>
              <button
                onClick={() => {
                  setPrintPlannerBookId(prev => prev || inventoryList[0]?.id || '');
                  setIsPrintPlannerOpen(true);
                }}
                className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" /> תכנון הדפסה
              </button>
              <button onClick={() => setIsPublicCardOpen(true)} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-slate-600" /> קטלוג QR
              </button>
              <button onClick={() => setIsBoardSummaryOpen(true)} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-slate-600" /> דוח הנהלה
              </button>
              <button onClick={() => setIsRoyaltiesModalOpen(true)} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                <Percent className="w-3.5 h-3.5 text-slate-600" /> תמלוגים
              </button>
              <button
                type="button"
                onClick={() => setPeakSeasonMode(prev => !prev)}
                className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 border ${
                  isPeakSeasonActive
                    ? 'bg-amber-50 text-amber-900 border-amber-300'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <Flame className={`w-3.5 h-3.5 ${isPeakSeasonActive ? 'text-amber-600' : 'text-slate-500'}`} />
                <span>{isPeakSeasonActive ? 'עונה בוערת: פעיל' : 'עונה בוערת'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportAccountingCSV}
                className="bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 mr-auto"
              >
                <Download className="w-3.5 h-3.5" /> ייצוא להנה"ח (CSV)
              </button>
              {userRole === 'admin' && (
                <button onClick={() => setIsDashboardEditOpen(true)} className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1">
                  <Edit className="w-3.5 h-3.5" /> התאמות
                </button>
              )}
            </div>

            {/* התראת "חלון הזדמנות" חכמה לפי לוח השנה העברי */}
            <div className="bg-white border border-slate-200 border-r-4 border-r-[#B91C1C] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="bg-rose-50 text-[#B91C1C] border border-rose-200 px-2 py-0.5 rounded-md font-bold">
                    {hebrewOpportunityWindow.hebrewDateText}
                  </span>
                  <span className="font-extrabold text-slate-900 text-sm">{hebrewOpportunityWindow.title}</span>
                </div>
                <p className="text-xs text-slate-600">{hebrewOpportunityWindow.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setFlashCampaignModal({ ...hebrewOpportunityWindow, draftText: hebrewOpportunityWindow.campaignTemplate })}
                  className="bg-[#B91C1C] hover:bg-[#991B1B] text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5"
                >
                  <Megaphone className="w-3.5 h-3.5" /> הפק קמפיין בזק למועד זה
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('community_boxes')}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-2 rounded-lg text-xs font-bold"
                >
                  שלח ארגזים לקהילות
                </button>
              </div>
            </div>

            {/* רצועת תובנות פיננסיות חכמות ("תובנות חכמות") */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D91A2A]" /> תובנות חכמות לניהול ההוצאה
                </h3>
                <span className="text-[11px] font-semibold text-slate-400">מבוסס נתונים חיים מהמחסן, הספקים והקופה</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className={`bg-white p-4 rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] border-r-4 ${totalOpenSupplierDebt > 0 ? 'border-r-[#D91A2A]' : 'border-r-emerald-500'} flex flex-col justify-between gap-3`}>
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-500">גבייה וחובות ספקים</span>
                    <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                      {totalOpenSupplierDebt > 0
                        ? `יש ₪${totalOpenSupplierDebt.toLocaleString()} פתוחים לגבייה`
                        : 'מצב גבייה מצוין — אין חובות ספקים פתוחים'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {totalOpenSupplierDebt > 0
                        ? 'שלח הצהרת חוב חודשית או דרישת תשלום בוואטסאפ בלחיצה.'
                        : 'כל החנויות והספקים מאוזנים נכון להיום.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => totalOpenSupplierDebt > 0 ? setKpiDrilldownModal('debt') : setActiveTab('suppliers')}
                    className="self-start text-xs font-extrabold text-[#D91A2A] hover:underline flex items-center gap-1"
                  >
                    {totalOpenSupplierDebt > 0 ? 'פירוט חייבים וגבייה ←' : 'מעבר לכרטסת ספקים ←'}
                  </button>
                </div>

                <div className={`bg-white p-4 rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] border-r-4 ${lowStockBooks.length > 0 ? 'border-r-amber-500' : 'border-r-emerald-500'} flex flex-col justify-between gap-3`}>
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-500">בריאות מלאי והדפסות</span>
                    <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                      {lowStockBooks.length > 0
                        ? `${lowStockBooks.length} כותרים מתחת לרף ההתראה`
                        : 'כל הקטלוג במלאי תקין'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {lowStockBooks.length > 0
                        ? `בראשם: ${lowStockBooks.slice(0, 2).map(b => b.title).join(', ')}`
                        : 'אין חוסרים דחופים להדפסה ברגע זה.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (lowStockBooks[0]) setPrintPlannerBookId(lowStockBooks[0].id);
                      setIsPrintPlannerOpen(true);
                    }}
                    className="self-start text-xs font-extrabold text-amber-700 hover:underline flex items-center gap-1"
                  >
                    פתח מתכנן הדפסה מהיר ←
                  </button>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] border-r-4 border-r-[#2563EB] flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-slate-500">מומנטום מכירות מוביל</span>
                    <p className="text-sm font-extrabold text-slate-900 tabular-nums truncate">
                      {salesAnalytics.topBooks[0]
                        ? `רב-המכר: ${salesAnalytics.topBooks[0].title}`
                        : 'מוכן למכירה הבאה בדוכן ובאתר'}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {salesAnalytics.topBooks[0]
                        ? `${salesAnalytics.topBooks[0].units} עותקים נמכרו (₪${Math.round(salesAnalytics.topBooks[0].revenue).toLocaleString()}) בטווח הנבחר.`
                        : 'הוסף עסקה בקופה או בהזמנות כדי לראות ניתוח מגמות.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setKpiRevenueTab('summary'); setKpiDrilldownModal('revenue'); }}
                    className="self-start text-xs font-extrabold text-[#2563EB] hover:underline flex items-center gap-1"
                  >
                    ניתוח הכנסות ורווחיות ←
                  </button>
                </div>
              </div>
            </div>

            {/* סרגל סינון דוחות לפי טווח תאריכים */}
            <div className="bg-white p-4 rounded-2xl shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700">
                <Calendar className="w-4 h-4 text-[#D91A2A]" />
                <span>טווח תאריכים לניתוח מכירות ורווחיות:</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'כל הזמן' },
                  { id: 'month', label: 'החודש הנוכחי' },
                  { id: '30d', label: '30 ימים אחרונים' },
                  { id: 'custom', label: 'טווח מותאם' }
                ].map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setDashboardDatePreset(p.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      dashboardDatePreset === p.id
                        ? 'bg-[#0F172A] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
                {dashboardDatePreset === 'custom' && (
                  <div className="flex items-center gap-1.5 mr-2">
                    <input type="date" value={dashboardDateFrom} onChange={e => setDashboardDateFrom(e.target.value)} className="p-1.5 border border-slate-200 rounded-xl text-xs" dir="ltr" />
                    <span className="text-xs text-slate-400">עד</span>
                    <input type="date" value={dashboardDateTo} onChange={e => setDashboardDateTo(e.target.value)} className="p-1.5 border border-slate-200 rounded-xl text-xs" dir="ltr" />
                  </div>
                )}
              </div>
            </div>

            {/* דוח רווחיות ורבי-מכר (Top 5) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-slate-200/80 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#D91A2A] flex items-center justify-center"><BarChart3 className="w-4 h-4" /></span>
                    רבי-מכר מובילים (Top 5)
                  </h3>
                  <span className="text-xs text-slate-500 font-semibold">לחץ על ספר לפירוט הכנסות ←</span>
                </div>
                {salesAnalytics.topBooks.length === 0 ? (
                  <div className="bg-[#F4F6F9] border border-dashed border-slate-300 rounded-2xl p-6 text-center space-y-2.5">
                    <BookOpen className="w-8 h-8 text-[#D91A2A]/70 mx-auto" />
                    <p className="text-xs font-bold text-slate-700">עדיין לא נרשמו מכירות בטווח הנבחר</p>
                    <p className="text-[11px] text-slate-500">ברגע שתיפתח הזמנה או מכירה בדוכן, דירוג רבי-המכר יופיע כאן בזמן אמת.</p>
                    <button type="button" onClick={() => setActiveTab('pos')} className="inline-flex items-center gap-1.5 bg-[#D91A2A] hover:bg-[#B91C1C] text-white px-3.5 py-2 rounded-xl text-xs font-bold">
                      <CreditCard className="w-3.5 h-3.5" /> פתח קופה מהירה
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 tabular-nums">
                    {salesAnalytics.topBooks.map((item, idx) => {
                      const maxUnits = salesAnalytics.topBooks[0]?.units || 1;
                      const barPct = Math.max(8, Math.round((item.units / maxUnits) * 100));
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => { setSearchQuery(item.title); setActiveTab('inventory'); }}
                          className="w-full text-right space-y-1 p-2 -mx-2 rounded-xl hover:bg-slate-50 transition-colors"
                          title="לחץ לאיתור הספר במלאי"
                        >
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-800 flex items-center gap-2">
                              <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-extrabold ${idx === 0 ? 'bg-[#D91A2A] text-white' : 'bg-slate-100 text-slate-700'}`}>
                                {idx + 1}
                              </span>
                              {item.title}
                            </span>
                            <span className="font-extrabold text-[#0F172A]">{item.units} עותקים · ₪{Math.round(item.revenue).toLocaleString()}</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-l from-[#D91A2A] to-[#0F172A] rounded-full" style={{ width: `${barPct}%` }} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => { setKpiRevenueTab('summary'); setKpiDrilldownModal('revenue'); }}
                onKeyDown={e => { if (e.key === 'Enter') { setKpiRevenueTab('summary'); setKpiDrilldownModal('revenue'); } }}
                className="bg-white p-6 rounded-2xl shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-slate-200/80 hover:border-[#0F172A]/40 cursor-pointer flex flex-col justify-between space-y-4 transition-all tabular-nums"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      אומדן רווחיות נקי
                    </h3>
                    <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><Award className="w-4 h-4" /></span>
                  </div>
                  <p className={`text-3xl font-extrabold tracking-tight ${salesAnalytics.netProfitEstimate >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                    ₪{Math.round(salesAnalytics.netProfitEstimate).toLocaleString()}
                  </p>
                  <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                    <div className="flex justify-between"><span>סה"כ הכנסות (אתר/ספקים/דוכן):</span><strong className="text-slate-900">₪{Math.round(salesAnalytics.totalGrossRevenue).toLocaleString()}</strong></div>
                    <div className="flex justify-between"><span>עלות הפקת ספרים שנמכרו:</span><strong className="text-rose-600">-₪{Math.round(salesAnalytics.totalBooksProductionCost).toLocaleString()}</strong></div>
                    {salesAnalytics.totalMarketingSpent > 0 && (
                      <div className="flex justify-between"><span>הוצאות שיווק וקמפיינים:</span><strong className="text-rose-600">-₪{Math.round(salesAnalytics.totalMarketingSpent).toLocaleString()}</strong></div>
                    )}
                    {salesAnalytics.totalRoyaltiesDue > 0 && (
                      <div className="flex justify-between"><span>תמלוגים צבורים למחברים:</span><strong className="text-purple-700">-₪{salesAnalytics.totalRoyaltiesDue.toLocaleString()}</strong></div>
                    )}
                  </div>
                  <p className="text-[11px] font-bold text-[#D91A2A]">לחץ לפירוט מלא ←</p>
                </div>
                <button
                  type="button"
                  onClick={e => { e.stopPropagation(); setIsDailyReportOpen(true); }}
                  className="w-full bg-[#0F172A] hover:bg-slate-800 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <FileText className="w-4 h-4" /> הפק דוח סיכום יומי לוואטסאפ
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setKpiDrilldownModal('copies')}
                onKeyDown={e => { if (e.key === 'Enter') setKpiDrilldownModal('copies'); }}
                className="premium-card bg-white p-6 rounded-2xl shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-slate-200/80 hover:border-[#0F172A]/40 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-pulse" />
                    סה"כ עותקים במערכת
                  </p>
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center"><BookOpen className="w-4 h-4" /></div>
                </div>
                <div className="flex items-end justify-between gap-2 mt-2">
                  <p className="text-3xl font-extrabold text-slate-900 tracking-tight">{totalCopiesInSystem.toLocaleString()}</p>
                  <svg className="w-20 h-8 text-[#2563EB] shrink-0" viewBox="0 0 80 30" fill="none">
                    <path d="M2 24 L16 19 L30 22 L46 12 L62 15 L78 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-3 flex">
                  <div className="bg-[#0F172A] h-full" style={{ width: `${totalCopiesInSystem > 0 ? Math.min(100, Math.round((totalWarehouseCopies / totalCopiesInSystem) * 100)) : 50}%` }} />
                </div>
                <div className="mt-2.5 pt-2 border-t border-slate-100 flex justify-between text-xs text-slate-500">
                  <span>במחסן: <strong className="text-[#0F172A]">{totalWarehouseCopies.toLocaleString()}</strong></span>
                  <span>אצל ספקים: <strong className="text-emerald-700">{totalSuppliersCopies.toLocaleString()}</strong></span>
                </div>
                <p className="text-[10px] font-bold text-[#2563EB] mt-1.5">לחץ לפירוט מלא ←</p>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => setKpiDrilldownModal('valuation')}
                onKeyDown={e => { if (e.key === 'Enter') setKpiDrilldownModal('valuation'); }}
                className="premium-card bg-white p-6 rounded-2xl shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-slate-200/80 hover:border-emerald-500/40 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    שווי מלאי & בריאות קטלוג
                  </p>
                  {(() => {
                    const healthyCount = Math.max(0, inventoryList.length - lowStockBooks.length);
                    const healthPct = inventoryList.length > 0 ? Math.round((healthyCount / inventoryList.length) * 100) : 100;
                    const dashOffset = 100 - healthPct;
                    return (
                      <div className="relative w-10 h-10 flex items-center justify-center" title={`${healthPct}% מהספרים במלאי תקין`}>
                        <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="14" fill="none" stroke="#E2E8F0" strokeWidth="3.5" />
                          <circle cx="18" cy="18" r="14" fill="none" stroke="#059669" strokeWidth="3.5" strokeDasharray="100" strokeDashoffset={dashOffset} strokeLinecap="round" />
                        </svg>
                        <span className="absolute text-[9px] font-black text-emerald-700">{healthPct}%</span>
                      </div>
                    );
                  })()}
                </div>
                <p className="text-3xl font-extrabold text-emerald-700 mt-1 tracking-tight">₪{totalRetailValue.toLocaleString()}</p>
                <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                  <span>הדפסה: <strong className="text-rose-700">₪{totalProductionValue.toLocaleString()}</strong></span>
                  <span className="text-emerald-700 font-bold">{inventoryList.length - lowStockBooks.length}/{inventoryList.length} תקינים</span>
                </div>
                <p className="text-[10px] font-bold text-emerald-700 mt-1.5">לחץ לפירוט מלא ←</p>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => { setKpiRevenueTab('summary'); setKpiDrilldownModal('revenue'); }}
                onKeyDown={e => { if (e.key === 'Enter') { setKpiRevenueTab('summary'); setKpiDrilldownModal('revenue'); } }}
                className="premium-card bg-white p-6 rounded-2xl shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-slate-200/80 hover:border-[#0F172A]/40 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#0F172A] animate-pulse" />
                    סה"כ הכנסות מתועדות
                  </p>
                  <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#0F172A] flex items-center justify-center"><TrendingUp className="w-4 h-4" /></div>
                </div>
                <div className="flex items-end justify-between gap-2 mt-2">
                  <p className="text-3xl font-extrabold text-[#0F172A] tracking-tight">₪{(liveStoreRevenue + liveSupplierRevenue + livePosRevenue).toLocaleString()}</p>
                  <svg className="w-20 h-8 text-emerald-600 shrink-0" viewBox="0 0 80 30" fill="none">
                    <path d="M2 26 L18 22 L34 16 L50 18 L64 9 L78 4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 flex flex-wrap gap-x-2">
                  <span>אתר ₪{liveStoreRevenue.toLocaleString()}</span>·
                  <span>ספקים ₪{liveSupplierRevenue.toLocaleString()}</span>·
                  <span>דוכן ₪{livePosRevenue.toLocaleString()}</span>
                </div>
                <p className="text-[10px] font-bold text-[#0F172A] mt-1.5">לחץ לפירוט מלא ←</p>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => setKpiDrilldownModal('debt')}
                onKeyDown={e => { if (e.key === 'Enter') setKpiDrilldownModal('debt'); }}
                className="premium-card bg-white p-6 rounded-2xl shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-slate-200/80 hover:border-[#D91A2A]/40 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${totalOpenSupplierDebt > 0 ? 'bg-[#D91A2A] animate-pulse' : 'bg-emerald-500'}`} />
                    יתרת חוב פתוחה מספקים
                  </p>
                  <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#D91A2A] flex items-center justify-center"><Wallet className="w-4 h-4" /></div>
                </div>
                <p className={`text-3xl font-extrabold mt-2 tracking-tight ${totalOpenSupplierDebt > 0 ? 'text-[#D91A2A]' : 'text-emerald-700'}`}>₪{totalOpenSupplierDebt.toLocaleString()}</p>
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#D91A2A]">לחץ לפירוט וגבייה ←</span>
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); setActiveTab('suppliers'); }}
                    className="text-xs text-[#2563EB] font-bold hover:underline"
                  >
                    לספקים
                  </button>
                </div>
              </div>
            </div>

            {/* פס ויזואלי להתפלגות המלאי + התפלגות הכנסות לפי ערוצים (לחיצים לפירוט) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 tabular-nums">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setKpiDrilldownModal('copies')}
                onKeyDown={e => { if (e.key === 'Enter') setKpiDrilldownModal('copies'); }}
                className="bg-white p-5 rounded-2xl shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-slate-200/80 hover:border-[#0F172A]/40 cursor-pointer space-y-3 transition-all"
              >
                <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
                  <span className="font-extrabold text-slate-900 text-sm">התפלגות המלאי: מחסן ראשי מול ספקים</span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5 font-bold text-[#0F172A]"><span className="w-2.5 h-2.5 rounded-full bg-[#0F172A]" /> מחסן: {totalWarehouseCopies.toLocaleString()} ({totalCopiesInSystem > 0 ? Math.round((totalWarehouseCopies / totalCopiesInSystem) * 100) : 0}%)</span>
                    <span className="flex items-center gap-1.5 font-bold text-emerald-600"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> ספקים: {totalSuppliersCopies.toLocaleString()} ({totalCopiesInSystem > 0 ? Math.round((totalSuppliersCopies / totalCopiesInSystem) * 100) : 0}%)</span>
                  </div>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                  <div
                    className="bg-[#0F172A] h-full transition-all duration-500"
                    style={{ width: `${totalCopiesInSystem > 0 ? Math.min(100, (totalWarehouseCopies / totalCopiesInSystem) * 100) : 0}%` }}
                  />
                  <div
                    className="bg-emerald-500 h-full transition-all duration-500"
                    style={{ width: `${totalCopiesInSystem > 0 ? Math.min(100, (totalSuppliersCopies / totalCopiesInSystem) * 100) : 0}%` }}
                  />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-slate-200/80 space-y-3">
                {(() => {
                  const sumRev = Math.max(1, liveStoreRevenue + liveSupplierRevenue + livePosRevenue);
                  const webPct = Math.round((liveStoreRevenue / sumRev) * 100);
                  const supPct = Math.round((liveSupplierRevenue / sumRev) * 100);
                  const posPct = Math.max(0, 100 - webPct - supPct);
                  return (
                    <>
                      <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
                        <span className="font-extrabold text-slate-900 text-sm">התפלגות הכנסות לפי ערוץ מכירה</span>
                        <div className="flex flex-wrap items-center gap-3">
                          <button type="button" onClick={() => { setKpiRevenueTab('web'); setKpiDrilldownModal('revenue'); }} className="font-bold text-[#2563EB] hover:underline">● אתר ({webPct}%)</button>
                          <button type="button" onClick={() => { setKpiRevenueTab('suppliers'); setKpiDrilldownModal('revenue'); }} className="font-bold text-[#0F172A] hover:underline">● ספקים ({supPct}%)</button>
                          <button type="button" onClick={() => { setKpiRevenueTab('pos'); setKpiDrilldownModal('revenue'); }} className="font-bold text-emerald-600 hover:underline">● דוכן ({posPct}%)</button>
                        </div>
                      </div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex cursor-pointer">
                        <button type="button" onClick={() => { setKpiRevenueTab('web'); setKpiDrilldownModal('revenue'); }} title="פירוט מכירות אתר" className="bg-[#2563EB] hover:opacity-85 h-full transition-all duration-500" style={{ width: `${webPct}%` }} />
                        <button type="button" onClick={() => { setKpiRevenueTab('suppliers'); setKpiDrilldownModal('revenue'); }} title="פירוט תנועות ספקים" className="bg-[#0F172A] hover:opacity-85 h-full transition-all duration-500" style={{ width: `${supPct}%` }} />
                        <button type="button" onClick={() => { setKpiRevenueTab('pos'); setKpiDrilldownModal('revenue'); }} title="פירוט מכירות דוכן" className="bg-emerald-500 hover:opacity-85 h-full transition-all duration-500" style={{ width: `${posPct}%` }} />
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* גרף עמודות חזותי: הכנסות מול הוצאות ורווח נקי */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => { setKpiRevenueTab('summary'); setKpiDrilldownModal('revenue'); }}
              onKeyDown={e => { if (e.key === 'Enter') { setKpiRevenueTab('summary'); setKpiDrilldownModal('revenue'); } }}
              className="bg-white p-5 rounded-2xl shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-slate-200/80 hover:border-[#0F172A]/40 cursor-pointer space-y-3 tabular-nums transition-all"
            >
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#D91A2A]" /> השוואה חזותית: הכנסות מול עלויות הפקה ורווח
                </h3>
                <span className="text-[11px] font-semibold text-slate-400">מעודכן לפי טווח התאריכים הנבחר · לחץ לפירוט</span>
              </div>
              {(() => {
                const maxVal = Math.max(1, salesAnalytics.totalGrossRevenue, salesAnalytics.totalAllExpenses, Math.max(0, salesAnalytics.netProfitEstimate));
                const bars = [
                  { label: 'הכנסות ברוטו', val: Math.round(salesAnalytics.totalGrossRevenue), color: 'bg-[#0F172A]', text: 'text-[#0F172A]' },
                  { label: 'עלויות הפקה ושיווק', val: Math.round(salesAnalytics.totalAllExpenses), color: 'bg-[#D91A2A]', text: 'text-[#D91A2A]' },
                  { label: 'רווח נקי משוער', val: Math.max(0, Math.round(salesAnalytics.netProfitEstimate)), color: 'bg-emerald-600', text: 'text-emerald-700' }
                ];
                return (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                    {bars.map(b => (
                      <div key={b.label} className="bg-[#F4F6F9] p-3.5 rounded-2xl border border-slate-200/70 space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-600">{b.label}</span>
                          <span className={`font-extrabold ${b.text}`}>₪{b.val.toLocaleString()}</span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-200/80 rounded-full overflow-hidden">
                          <div className={`h-full ${b.color} rounded-full transition-all duration-500`} style={{ width: `${Math.min(100, Math.round((b.val / maxVal) * 100))}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* זרם פעילות חי (Live Activity Pulse Stream) */}
            <div className="bg-white p-6 rounded-3xl shadow-xs border border-slate-200/80 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                  <span className="w-8 h-8 rounded-xl bg-[#3D4A26]/10 text-[#3D4A26] flex items-center justify-center"><Activity className="w-4 h-4" /></span>
                  זרם פעילות חי (מכירות, הזמנות, הדפסות והתראות)
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAuditModalOpen(true)}
                  className="text-xs font-bold text-[#3D4A26] hover:underline"
                >
                  יומן פעולות מלא ({auditLogs.length}) ←
                </button>
              </div>
              {(() => {
                const ledgerItems = [
                  ...posSales.map(s => ({
                    id: `pos_${s.id}`,
                    ts: Number(s.timestamp || 0),
                    date: s.date || '',
                    channel: 'מכירה בדוכן',
                    title: (s.items || []).map(i => `${i.title} ×${i.qty}`).join(', ') || 'מכירה בקופה',
                    meta: `${s.paymentMethod || 'תשלום'}${s.buyerNote ? ` · ${s.buyerNote}` : ''}`,
                    amountText: `+₪${Math.round(Number(s.totalAmount || 0)).toLocaleString()}`,
                    tone: 'emerald',
                    actionLabel: 'לקופה',
                    onAction: () => setActiveTab('pos')
                  })),
                  ...ordersList.filter(o => !o.isTest).map(o => ({
                    id: `ord_${o.id}`,
                    ts: Number(o.timestamp || 0),
                    date: o.date || '',
                    channel: o.status === 'shipped' ? 'נשלח מהאתר' : 'הזמנת אתר',
                    title: `#${String(o.orderId || '').replace(/^#/, '')} — ${o.customerName || 'לקוח'}`,
                    meta: `${(o.items || []).map(i => `${i.name} ×${i.quantity}`).join(', ')}`,
                    amountText: `+₪${Math.round(Number(o.total || 0)).toLocaleString()}`,
                    tone: 'blue',
                    actionLabel: 'טפל בהזמנה',
                    onAction: () => { setSelectedInspectorOrderId(o.id); setActiveTab('orders'); }
                  })),
                  ...supplierLogs.map(l => ({
                    id: `sup_${l.id}`,
                    ts: Number(l.timestamp || 0),
                    date: l.date || '',
                    channel: l.type === 'return' ? 'החזרת ספק' : 'ספק / גבייה',
                    title: `${l.supplierName || 'ספק'} — ${l.action || ''}`,
                    meta: l.type === 'payment' ? 'גביית תשלום' : l.type === 'return' ? 'החזרת מלאי' : 'חיוב / אספקה',
                    amountText: `${l.type === 'return' ? '-' : '+'}₪${Math.abs(Math.round(Number(l.totalAmount || 0))).toLocaleString()}`,
                    tone: l.type === 'return' ? 'rose' : 'slate',
                    actionLabel: 'לספקים',
                    onAction: () => setActiveTab('suppliers')
                  })),
                  ...auditLogs.filter(a => a.category === 'דפוס ומלאי').slice(0, 3).map(a => ({
                    id: `aud_${a.id}`,
                    ts: Number(a.timestamp || 0),
                    date: a.date || '',
                    channel: 'קליטת הדפסה',
                    title: a.action,
                    meta: a.details || '',
                    amountText: 'דפוס ✓',
                    tone: 'emerald',
                    actionLabel: 'למלאי',
                    onAction: () => setActiveTab('inventory')
                  })),
                  ...lowStockBooks.slice(0, 2).map((b, idx) => ({
                    id: `low_${b.id}`,
                    ts: Date.now() - (idx + 1) * 60000,
                    date: 'התראת מלאי',
                    channel: 'מלאי נמוך',
                    title: `${b.title} — נותרו ${calculateTotalStock(b)} עותקים`,
                    meta: `רף התראה: ${getEffectiveBookThreshold(b)} עותקים`,
                    amountText: `${calculateTotalStock(b)} יח׳`,
                    tone: 'amber',
                    actionLabel: 'תכנן הדפסה',
                    onAction: () => { setPrintPlannerBookId(b.id); setIsPrintPlannerOpen(true); }
                  }))
                ]
                  .sort((a, b) => b.ts - a.ts)
                  .slice(0, 8);

                if (ledgerItems.length === 0) {
                  return <div className="bg-[#F6F5F2] border border-slate-200/80 rounded-xl p-6 text-center text-xs text-slate-500">עדיין לא תועדו פעולות במערכת.</div>;
                }
                return (
                  <div className="divide-y divide-slate-100 tabular-nums">
                    {ledgerItems.map(tx => (
                      <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold shrink-0 ${
                            tx.tone === 'emerald' ? 'bg-emerald-50 text-emerald-700' :
                            tx.tone === 'blue' ? 'bg-blue-50 text-[#2563EB]' :
                            tx.tone === 'amber' ? 'bg-amber-50 text-amber-800' :
                            tx.tone === 'rose' ? 'bg-rose-50 text-rose-700' :
                            'bg-slate-100 text-slate-800'
                          }`}>
                            {tx.channel}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-slate-900 truncate">{tx.title}</p>
                            <p className="text-[11px] text-slate-500 truncate">{tx.date}{tx.meta ? ` · ${tx.meta}` : ''}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className={`text-sm font-mono font-black ${
                            tx.tone === 'rose' ? 'text-rose-700' : tx.tone === 'amber' ? 'text-amber-700' : 'text-emerald-700'
                          }`}>
                            {tx.amountText}
                          </span>
                          <button
                            type="button"
                            onClick={tx.onAction}
                            className="hidden sm:inline-flex text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg"
                          >
                            {tx.actionLabel} ←
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* מפת חום של פעילות ההוצאה (Heatmap) + טבלת מובילים ויעדים */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-500" /> מפת חום — פעילות מכירות והזמנות (35 הימים האחרונים)
                  </h3>
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <span>פחות</span>
                    <span className="w-3 h-3 rounded-xs bg-slate-100 inline-block" />
                    <span className="w-3 h-3 rounded-xs bg-emerald-200 inline-block" />
                    <span className="w-3 h-3 rounded-xs bg-emerald-400 inline-block" />
                    <span className="w-3 h-3 rounded-xs bg-emerald-600 inline-block" />
                    <span>שיא</span>
                  </div>
                </div>
                {(() => {
                  const days = [];
                  const dayMs = 24 * 60 * 60 * 1000;
                  const todayStart = new Date();
                  todayStart.setHours(0, 0, 0, 0);
                  for (let i = 34; i >= 0; i--) {
                    const start = todayStart.getTime() - i * dayMs;
                    const end = start + dayMs;
                    const count =
                      posSales.filter(s => Number(s.timestamp || 0) >= start && Number(s.timestamp || 0) < end).length +
                      ordersList.filter(o => !o.isTest && Number(o.timestamp || 0) >= start && Number(o.timestamp || 0) < end).length +
                      supplierLogs.filter(l => Number(l.timestamp || 0) >= start && Number(l.timestamp || 0) < end).length;
                    days.push({
                      label: new Date(start).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }),
                      count
                    });
                  }
                  return (
                    <div className="grid grid-cols-7 gap-2 pt-1">
                      {days.map((d, idx) => {
                        const cls =
                          d.count === 0 ? 'bg-slate-100 text-slate-400' :
                          d.count === 1 ? 'bg-emerald-200 text-emerald-900' :
                          d.count <= 3 ? 'bg-emerald-400 text-white' : 'bg-emerald-600 text-white shadow-xs';
                        return (
                          <div key={idx} title={`${d.label}: ${d.count} פעולות מכירה/הזמנה`} className={`p-2 rounded-xl text-center transition-transform hover:scale-105 ${cls}`}>
                            <span className="text-[10px] font-bold block">{d.label}</span>
                            <span className="text-xs font-black">{d.count > 0 ? d.count : '·'}</span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              <div className="lg:col-span-5 bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-3.5">
                <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-500" /> מובילי הפצה וחנויות מובילות
                </h3>
                {(() => {
                  const ranking = suppliersList
                    .map(s => {
                      const totalVol = supplierLogs
                        .filter(l => (l.supplierName || '').trim() === (s.name || '').trim() && l.type !== 'return')
                        .reduce((sum, l) => sum + Number(l.totalAmount || 0), 0);
                      const held = getSupplierInventoryItems(s.name).reduce((sum, x) => sum + x.amount, 0);
                      return { id: s.id, name: s.name, totalVol, held };
                    })
                    .sort((a, b) => b.totalVol - a.totalVol || b.held - a.held)
                    .slice(0, 4);
                  return ranking.length === 0 ? (
                    <p className="text-xs text-slate-400 bg-slate-50 p-5 rounded-xl text-center">הוסף ספקים והזמנות כדי לראות את דירוג המפיצים המובילים.</p>
                  ) : (
                    <div className="space-y-2">
                      {ranking.map((r, i) => (
                        <div key={r.id} className="flex items-center justify-between p-3 bg-slate-50/90 rounded-xl ring-1 ring-slate-200/60 text-xs">
                          <div className="flex items-center gap-2.5">
                            <span className={`w-6 h-6 rounded-lg font-black flex items-center justify-center ${i === 0 ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'}`}>
                              {i + 1}
                            </span>
                            <div>
                              <span className="font-extrabold text-slate-800 block">{r.name}</span>
                              <span className="text-[11px] text-slate-400">מלאי מוחזק: {r.held} עותקים</span>
                            </div>
                          </div>
                          <span className="font-extrabold text-indigo-700">₪{r.totalVol.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><AlertTriangle className="w-4 h-4" /></span>
                    התראות מלאי נמוך
                  </h3>
                  <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">{lowStockBooks.length} ספרים</span>
                </div>
                {lowStockBooks.length === 0 ? (
                  <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-4 text-sm text-emerald-700 font-medium flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" /> כל הספרים מעל רף ההתראה!
                  </div>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto pl-1">
                    {lowStockBooks.map(b => (
                      <div key={b.id} className="flex justify-between items-center p-3 bg-slate-50/80 hover:bg-amber-50/60 border border-slate-200/70 rounded-xl text-sm transition-colors">
                        <span className="font-semibold text-slate-800">
                          {b.title}
                          {isPeakSeasonActive && isSeasonalTitle(b.title) && (
                            <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full mr-1.5">🔥 עונתי</span>
                          )}
                        </span>
                        <span className="font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-lg text-xs shrink-0">
                          {calculateTotalStock(b)} / רף {getEffectiveBookThreshold(b)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><ShoppingCart className="w-4 h-4" /></span>
                    הזמנות פתוחות לטיפול
                  </h3>
                  <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full">{pendingOrders.length} פתוחות</span>
                </div>
                {pendingOrders.length === 0 ? (
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-6 text-center text-sm text-slate-400">אין הזמנות פתוחות כרגע.</div>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto pl-1">
                    {pendingOrders.slice(0, 6).map(o => (
                      <div key={o.id} className="flex justify-between items-center p-3 bg-slate-50/80 hover:bg-indigo-50/40 border border-slate-200/70 rounded-xl text-sm transition-colors">
                        <div>
                          <p className="font-bold text-slate-800">#{String(o.orderId || '').replace(/^#/, '')} — {o.customerName}</p>
                          <p className="text-xs text-slate-500">{o.date}</p>
                        </div>
                        <button onClick={() => setActiveTab('orders')} className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg font-bold shadow-xs transition-colors">טפל</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. POS (QUICK STALL SALES) ==================== */}
        {activeTab === 'pos' && (
          <div className="space-y-6">
            <div className="flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-4 bg-white p-5 rounded-2xl shadow-xs ring-1 ring-stone-200/80">
              <div className="min-w-0">
                <h2 className="font-editorial text-xl font-extrabold text-stone-900 flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-[#F3EFE6] text-[#3D4A26] flex items-center justify-center shrink-0"><CreditCard className="w-5 h-5" /></span>
                  קופה מהירה למכירות בישיבה / דוכן
                </h2>
                <p className="text-stone-500 text-xs mt-1">
                  {activeEventName
                    ? <span className="text-amber-700 font-extrabold">🎉 מצב אירוע פעיל: "{activeEventName}" — כל המכירות משויכות לאירוע זה</span>
                    : 'בחר ספרים להוספה לסל — המלאי יופחת אוטומטית מהמחסן הראשי'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsVouchersModalOpen(true)}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-900 ring-1 ring-amber-200 px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all"
                  title="הנפקת שוברי מתנה וזיכוי אישי"
                >
                  <Ticket className="w-3.5 h-3.5 text-amber-600" /> שוברי מתנה ({vouchersList.filter(v => Number(v.remainingBalance || 0) > 0).length})
                </button>
                <button
                  type="button"
                  onClick={() => setIsQuickPayLinkOpen(true)}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200 px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all"
                  title="מחולל קישור תשלום מהיר לבוגרים והזמנות טלפוניות"
                >
                  <Send className="w-3.5 h-3.5" /> קישור תשלום מהיר לבוגרים
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPosterSelectedBookIds(prev => prev.length > 0 ? prev : inventoryList.map(b => b.id));
                    setIsPosterModalOpen(true);
                  }}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 ring-1 ring-indigo-200 px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all"
                  title="הפקת פוסטר מחירון A4 להדפסה ותלייה בדוכן עם QR לתשלום"
                >
                  <Printer className="w-3.5 h-3.5" /> פוסטר מחירים לדוכן
                </button>
                <button
                  type="button"
                  onClick={() => { setEventInputDraft(activeEventName); setIsEventModalOpen(true); }}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 ring-1 transition-all ${
                    activeEventName
                      ? 'bg-amber-500 text-white ring-amber-500 shadow-xs'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-900 ring-amber-200'
                  }`}
                >
                  <PartyPopper className="w-3.5 h-3.5" />
                  <span>{activeEventName ? `אירוע: ${activeEventName}` : 'מצב יריד / שבת בוגרים'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPosSoundEnabled(prev => !prev)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ring-1 transition-all ${
                    posSoundEnabled ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-slate-100 text-slate-500 ring-slate-200'
                  }`}
                  title="צלילי משוב בקופה"
                >
                  {posSoundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{posSoundEnabled ? 'צלילים פעילים' : 'מושתק'}</span>
                </button>
                {!isKioskMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsKioskMode(true);
                      showToast('המערכת ננעלה למצב דוכן!', 'info');
                    }}
                    className="bg-[#1C2414] hover:bg-[#2D381E] text-amber-200 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
                    title="נעל את המסך לקופה בלבד עבור תורן בדוכן"
                  >
                    <Store className="w-3.5 h-3.5" /> מצב דוכן
                  </button>
                )}
                <div className="bg-slate-100 p-1.5 rounded-xl grid grid-cols-3 gap-1 ring-1 ring-slate-200/80 w-full sm:w-auto overflow-hidden">
                  <button onClick={() => setPosPriceMode('yeshiva')} className={`px-2.5 sm:px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap text-center transition-all ${posPriceMode === 'yeshiva' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}>תלמיד ראשון</button>
                  <button onClick={() => setPosPriceMode('yeshivaGuest')} className={`px-2.5 sm:px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap text-center transition-all ${posPriceMode === 'yeshivaGuest' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}>שני / אורח</button>
                  <button onClick={() => setPosPriceMode('general')} className={`px-2.5 sm:px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap text-center transition-all ${posPriceMode === 'general' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}>צרכן (אתר)</button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* עמודת בחירת ספרים (7 עמודות) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={posSearch}
                      onChange={e => setPosSearch(e.target.value)}
                      placeholder="חפש ספר בדוכן..."
                      className="w-full pr-10 pl-3 py-3 border border-slate-200 rounded-2xl bg-white text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 shadow-2xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => { setScannerError(''); setManualBarcodeInput(''); setScannerTarget('pos'); }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-xs shrink-0"
                  >
                    <Camera className="w-4 h-4" /> סרוק ברקוד
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                  {inventoryList
                    .filter(b => (b.title || '').includes(posSearch))
                    .sort((a, b) => a.title.localeCompare(b.title, 'he'))
                    .map(book => {
                      const price = getPosBookPrice(book, posPriceMode);
                      const inCart = posCart.find(c => c.bookId === book.id)?.qty || 0;
                      const cover3D = getBook3DCoverStyle(book.title);
                      const seriesBadge = getBookSeriesBadge(book.title);
                      return (
                        <button
                          key={book.id}
                          type="button"
                          onClick={() => handleAddToPosCart(book)}
                          className={`book-3d-card text-right p-4 pr-5 rounded-2xl rounded-r-lg transition-all duration-150 active:scale-[0.98] flex flex-col justify-between min-h-[136px] relative overflow-hidden ${cover3D.accent} ${
                            inCart > 0
                              ? 'bg-indigo-50/90 ring-2 ring-indigo-500'
                              : 'bg-white ring-1 ring-slate-200/80 hover:ring-indigo-300'
                          }`}
                        >
                          <span className={`pointer-events-none absolute inset-y-0 right-0 w-2.5 bg-gradient-to-b ${cover3D.spine}`} />
                          {inCart > 0 && <span className="absolute top-2 left-2 bg-indigo-600 text-white text-xs font-extrabold w-7 h-7 rounded-full flex items-center justify-center shadow-md ring-2 ring-white">{inCart}</span>}
                          <div>
                            {seriesBadge && (
                              <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md mb-1 ${cover3D.badge}`}>
                                {seriesBadge.label}
                              </span>
                            )}
                            <h4 className="font-extrabold text-slate-800 text-sm leading-snug line-clamp-2">{book.title}</h4>
                            <span className="inline-block text-[11px] text-slate-500 bg-slate-100/90 px-2 py-0.5 rounded-md mt-1.5">במחסן: {book.publisherStock}</span>
                          </div>
                          <div className="mt-3 pt-2.5 border-t border-slate-100 flex justify-between items-center">
                            <span className="text-lg font-extrabold text-emerald-600">₪{price}</span>
                            <span className="text-[11px] bg-indigo-100/80 text-indigo-700 font-bold px-2.5 py-1 rounded-lg">+ הוסף</span>
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* עמודת סל הקופה ועסקאות אחרונות (5 עמודות) */}
              <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
                {(() => {
                  const subtotal = posCart.reduce((s, item) => s + getPosCartItemPrice(item, posPriceMode) * item.qty, 0);
                  const rawDisc = Math.max(0, Number(posDiscountValue || 0));
                  const discountAmt = posDiscountType === 'pct'
                    ? Math.round((subtotal * Math.min(100, rawDisc)) / 100)
                    : Math.min(subtotal, rawDisc);
                  const afterDiscount = Math.max(0, subtotal - discountAmt);
                  const voucherCredit = appliedPosVoucher ? Math.min(afterDiscount, Number(appliedPosVoucher.remainingBalance || 0)) : 0;
                  const finalPosTotal = Math.max(0, afterDiscount - voucherCredit);

                  return (
                    <div className="bg-white rounded-3xl shadow-lg ring-1 ring-slate-200/80 overflow-hidden">
                      <div className="p-5 border-b bg-gradient-to-l from-slate-900 to-indigo-950 text-white flex justify-between items-center">
                        <div>
                          <h3 className="font-extrabold text-base flex items-center gap-2"><ShoppingCart className="w-4 h-4 text-emerald-400" /> סל קנייה נוכחי</h3>
                          <p className="text-[11px] text-slate-300 mt-0.5">{posCart.reduce((s, i) => s + i.qty, 0)} פריטים בסל</p>
                        </div>
                        {posCart.length > 0 && (
                          <button type="button" onClick={() => { setPosCart([]); setPosDiscountValue(0); }} className="text-xs bg-white/10 hover:bg-rose-500/80 px-3 py-1.5 rounded-xl font-bold transition-colors">
                            רוקן סל
                          </button>
                        )}
                      </div>

                      <div className="p-5 space-y-4">
                        {posCart.length === 0 ? (
                          <div className="py-10 text-center space-y-2 border-2 border-dashed border-slate-200 rounded-2xl">
                            <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
                            <p className="text-xs font-bold text-slate-400">הסל ריק — לחץ על ספרים מימין להוספה</p>
                          </div>
                        ) : (
                          <div className="space-y-2.5 max-h-72 overflow-y-auto pl-1">
                            {posCart.map(item => {
                              const book = inventoryList.find(b => b.id === item.bookId);
                              const defaultPrice = book ? getPosBookPrice(book, posPriceMode) : 0;
                              const unitPrice = getPosCartItemPrice(item, posPriceMode);
                              const isCustom = item.customPrice !== undefined && item.customPrice !== '';
                              return (
                                <div key={item.bookId} className="p-3 bg-slate-50/90 rounded-2xl ring-1 ring-slate-200/70 space-y-2">
                                  <div className="flex justify-between items-start gap-2">
                                    <span className="font-bold text-slate-800 text-xs leading-snug">{item.title}</span>
                                    <span className="font-extrabold text-emerald-700 text-sm shrink-0">₪{(unitPrice * item.qty).toLocaleString()}</span>
                                  </div>
                                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/60">
                                    <div className="flex items-center gap-1.5">
                                      <button type="button" onClick={() => handleUpdatePosCartQty(item.bookId, -1)} className="w-7 h-7 rounded-lg bg-white ring-1 ring-slate-200 flex items-center justify-center font-bold text-slate-700 hover:bg-rose-50"><Minus className="w-3.5 h-3.5" /></button>
                                      <span className="w-7 text-center font-extrabold text-xs">{item.qty}</span>
                                      <button type="button" onClick={() => handleUpdatePosCartQty(item.bookId, 1)} className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold hover:bg-indigo-700"><Plus className="w-3.5 h-3.5" /></button>
                                    </div>
                                    <div className="flex items-center gap-1 text-[11px]" title="עריכת מחיר ליחידה למכירה זו בלבד">
                                      <span className="text-slate-400">מחיר ליח' ₪:</span>
                                      <input
                                        type="number"
                                        min="0"
                                        step="0.5"
                                        value={isCustom ? item.customPrice : defaultPrice}
                                        onChange={e => handleUpdatePosCartPrice(item.bookId, e.target.value)}
                                        className={`w-16 p-1 border rounded-lg text-center font-bold bg-white ${isCustom ? 'border-amber-400 text-amber-800' : 'border-slate-200 text-indigo-700'}`}
                                        dir="ltr"
                                      />
                                      {isCustom && (
                                        <button type="button" onClick={() => handleUpdatePosCartPrice(item.bookId, '')} className="text-[10px] text-slate-400 hover:text-indigo-600 underline">איפוס</button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* הנחה / מבצע מהיר */}
                        <div className="bg-amber-50/70 border border-amber-200/80 p-3 rounded-2xl flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-amber-900">הנחה / מבצע:</span>
                          <div className="flex items-center gap-1.5">
                            <select
                              value={posDiscountType}
                              onChange={e => setPosDiscountType(e.target.value)}
                              className="p-1.5 border border-amber-200 rounded-xl bg-white font-bold text-xs"
                            >
                              <option value="pct">אחוזים (%)</option>
                              <option value="fixed">סכום (₪)</option>
                            </select>
                            <input
                              type="number"
                              min="0"
                              value={posDiscountValue}
                              onChange={e => setPosDiscountValue(e.target.value)}
                              className="w-16 p-1.5 border border-amber-200 rounded-xl text-center font-bold bg-white"
                              dir="ltr"
                            />
                          </div>
                        </div>

                        {/* אמצעי תשלום + בחירת לקוח / הערה */}
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-4 gap-1.5">
                            {['מזומן', 'ביט', 'פייבוקס', 'אשראי'].map(method => (
                              <button
                                key={method}
                                type="button"
                                onClick={() => setPosPaymentMethod(method)}
                                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                                  posPaymentMethod === method
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {method}
                              </button>
                            ))}
                          </div>
                          {customersList.length > 0 && (
                            <select
                              value={selectedPosCustomerId}
                              onChange={e => {
                                setSelectedPosCustomerId(e.target.value);
                                const c = customersList.find(x => x.id === e.target.value);
                                if (c) setPosBuyerNote(`${c.name}${c.phone ? ` (${c.phone})` : ''}`);
                              }}
                              className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-slate-50 font-medium"
                            >
                              <option value="">בחר מרשימת לקוחות / בוגרים שמורים (אופציונלי)...</option>
                              {customersList.map(c => <option key={c.id} value={c.id}>{c.name} — {c.category}</option>)}
                            </select>
                          )}
                          <input
                            type="text"
                            value={posBuyerNote}
                            onChange={e => setPosBuyerNote(e.target.value)}
                            placeholder="שם קונה / הערה לעסקה (אופציונלי)..."
                            className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:bg-white outline-none"
                          />
                        </div>

                        {/* מימוש שובר מתנה / זיכוי אישי בקופה */}
                        <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-700 flex items-center gap-1.5">
                              <Ticket className="w-3.5 h-3.5 text-amber-600" /> שובר מתנה / קוד זיכוי:
                            </span>
                            <button type="button" onClick={() => setIsVouchersModalOpen(true)} className="text-[11px] font-bold text-indigo-700 hover:underline">
                              ניהול והנפקת שוברים
                            </button>
                          </div>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={posVoucherCodeInput}
                              onChange={e => setPosVoucherCodeInput(e.target.value)}
                              placeholder="הזן קוד שובר (לדוג׳ YHY-1234)..."
                              className="flex-1 p-2 border border-slate-200 rounded-lg bg-white font-mono text-xs uppercase"
                              dir="ltr"
                            />
                            <button
                              type="button"
                              onClick={() => handleApplyPosVoucher(posVoucherCodeInput)}
                              className="bg-[#0F172A] hover:bg-slate-800 text-white px-3 py-2 rounded-lg font-bold shrink-0"
                            >
                              ממש
                            </button>
                          </div>
                          {appliedPosVoucher && (
                            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg text-[11px] text-emerald-900">
                              <span>
                                מופעל: <strong>{appliedPosVoucher.code}</strong> ({appliedPosVoucher.recipientName}) · יתרה: ₪{Number(appliedPosVoucher.remainingBalance || 0).toLocaleString()}
                              </span>
                              <button type="button" onClick={() => { setAppliedPosVoucher(null); setPosVoucherCodeInput(''); }} className="font-bold text-rose-700 hover:underline">הסר</button>
                            </div>
                          )}
                        </div>

                        {/* סיכום סכום וכפתורי ביצוע */}
                        <div className="bg-emerald-50 ring-1 ring-emerald-200 p-4 rounded-2xl space-y-1">
                          {discountAmt > 0 && (
                            <div className="flex justify-between text-xs text-emerald-800">
                              <span>סכום ביניים: ₪{subtotal.toLocaleString()}</span>
                              <span>הנחה: -₪{discountAmt.toLocaleString()}</span>
                            </div>
                          )}
                          {voucherCredit > 0 && (
                            <div className="flex justify-between text-xs text-amber-800 font-bold">
                              <span>קיזוז שובר ({appliedPosVoucher?.code}):</span>
                              <span>-₪{voucherCredit.toLocaleString()}</span>
                            </div>
                          )}
                          <div className="flex justify-between items-center">
                            <span className="font-extrabold text-emerald-950 text-sm">סה"כ לתשלום:</span>
                            <span className="text-3xl font-black text-emerald-700">₪{finalPosTotal.toLocaleString()}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={posCart.length === 0}
                            onClick={() => {
                              const itemsSummary = posCart.map(item => `${item.title} (×${item.qty}) — ₪${(getPosCartItemPrice(item, posPriceMode) * item.qty).toLocaleString()}`);
                              setPaymentModalData({ title: 'תשלום בדוכן הספרים', total: finalPosTotal, items: itemsSummary, buyer: posBuyerNote });
                            }}
                            className="bg-indigo-50 hover:bg-indigo-100 disabled:opacity-40 text-indigo-700 ring-1 ring-indigo-200 py-3 rounded-2xl font-extrabold text-xs flex items-center justify-center gap-1.5"
                          >
                            <QrCode className="w-4 h-4" /> קישור / QR לתשלום
                          </button>
                          <button
                            type="button"
                            disabled={posCart.length === 0}
                            onClick={handleCompletePosSale}
                            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white py-3 rounded-2xl font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20"
                          >
                            <CheckCircle className="w-4 h-4" /> אשר מכירה והפחת מלאי
                          </button>
                        </div>

                        {/* כפתור שליחת אישור רכישה + הפקת תעודה ממותגת כתמונה בלחיצה */}
                        {lastPosSaleReceipt && (
                          <div className="bg-sky-50 border border-sky-200 p-3.5 rounded-2xl space-y-2.5 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <span className="font-extrabold text-sky-900 block">העסקה האחרונה (₪{Number(lastPosSaleReceipt.totalAmount || 0).toLocaleString()}) נרשמה!</span>
                                <span className="text-[11px] text-sky-700">שלח אישור רכישה או תמונה ממותגת לוואטסאפ:</span>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <a
                                href={`https://wa.me/${formatWhatsAppPhone(lastPosSaleReceipt.buyerPhone) || ''}?text=${encodeURIComponent(
                                  `אישור רכישה — הוצאת ספרי ישיבת ירוחם\n` +
                                  `${lastPosSaleReceipt.buyerNote ? `לכבוד: ${lastPosSaleReceipt.buyerNote}\n` : ''}` +
                                  `תאריך: ${lastPosSaleReceipt.date}\n\n` +
                                  `${(lastPosSaleReceipt.items || []).map(i => `• ${i.title} (×${i.qty}) — ₪${Number(i.lineTotal || 0).toLocaleString()}`).join('\n')}\n\n` +
                                  `${lastPosSaleReceipt.voucherUsedAmount > 0 ? `נוכה שובר ${lastPosSaleReceipt.voucherCode}: -₪${lastPosSaleReceipt.voucherUsedAmount}\n` : ''}` +
                                  `סה"כ שולם (${lastPosSaleReceipt.paymentMethod}): ₪${Number(lastPosSaleReceipt.totalAmount || 0).toLocaleString()}\n` +
                                  `תודה רבה ולימוד פורה!`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl font-bold flex items-center gap-1.5 shadow-xs"
                              >
                                <MessageCircle className="w-3.5 h-3.5" /> שלח קבלה בטקסט
                              </a>
                              <button
                                type="button"
                                onClick={() => handleShareBrandedDocWhatsApp({
                                  type: 'supplier_delivery',
                                  docTitle: 'חשבונית עסקה / אישור רכישה',
                                  orderId: String(lastPosSaleReceipt.id || '').slice(-6).toUpperCase(),
                                  date: lastPosSaleReceipt.date,
                                  recipient: lastPosSaleReceipt.buyerNote || 'רוכש בדוכן הספרים',
                                  phone: lastPosSaleReceipt.buyerPhone || '',
                                  items: (lastPosSaleReceipt.items || []).map(i => ({ name: i.title, quantity: i.qty, price: i.unitPrice, lineTotal: i.lineTotal })),
                                  notes: lastPosSaleReceipt.voucherUsedAmount > 0 ? `מומש שובר ${lastPosSaleReceipt.voucherCode} (-₪${lastPosSaleReceipt.voucherUsedAmount})` : `שולם ב-${lastPosSaleReceipt.paymentMethod}`,
                                  totalAmount: lastPosSaleReceipt.totalAmount
                                })}
                                className="bg-[#0F172A] hover:bg-slate-800 text-white px-3 py-2 rounded-xl font-bold flex items-center gap-1.5"
                              >
                                <ImageIcon className="w-3.5 h-3.5" /> תמונה ממותגת לוואטסאפ
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* עסקאות אחרונות בקופה + ביטול/זיכוי */}
                {!isKioskMode && posSales.length > 0 && (
                  <div className="bg-white rounded-3xl shadow-xs ring-1 ring-slate-200/70 p-5 space-y-3">
                    <h4 className="font-extrabold text-slate-800 text-xs flex items-center justify-between">
                      <span>עסקאות אחרונות בקופה ({posSales.length})</span>
                      <span className="text-slate-400 font-normal">ניתן לבטל ולהחזיר למלאי</span>
                    </h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {[...posSales].sort((a, b) => Number(b.timestamp || 0) - Number(a.timestamp || 0)).slice(0, 8).map(sale => (
                        <div key={sale.id} className="p-3 bg-slate-50/90 rounded-xl ring-1 ring-slate-200/70 flex justify-between items-center gap-2 text-xs">
                          <div className="min-w-0">
                            <p className="font-bold text-slate-800 truncate">
                              ₪{Number(sale.totalAmount || 0).toLocaleString()} · <span className="text-indigo-700">{sale.paymentMethod}</span>
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">{(sale.items || []).map(i => `${i.title} ×${i.qty}`).join(', ')}</p>
                            <p className="text-[10px] text-slate-400">{sale.date} {sale.buyerNote ? `· ${sale.buyerNote}` : ''}</p>
                          </div>
                          {userRole === 'admin' && (
                            <button
                              type="button"
                              onClick={() => handleRefundPosSale(sale)}
                              className="bg-rose-50 hover:bg-rose-100 text-rose-700 px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 shrink-0"
                              title="בטל עסקה והחזר ספרים למלאי"
                            >
                              <Undo2 className="w-3 h-3" /> זיכוי
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 3. STORE ORDERS ==================== */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="bg-white p-5 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><ShoppingCart className="w-5 h-5" /></span>
                    הזמנות מהחנות (אתר הישיבה)
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">הזמנות שנכנסות מהאתר וממתינות לאריזה ומשלוח</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setIsBoxCalcOpen(true)}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 ring-1 ring-indigo-200 px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5"
                  >
                    <Boxes className="w-4 h-4 text-indigo-600" /> מחשבון משקל וארגזים
                  </button>
                  {pendingOrders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsPickingListOpen(true)}
                      className="bg-amber-50 hover:bg-amber-100 text-amber-900 ring-1 ring-amber-200 px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5"
                    >
                      <ClipboardCheck className="w-4 h-4 text-amber-600" /> רשימת ליקוט מרוכזת ({aggregatedPickingItems.length})
                    </button>
                  )}
                  <div className="bg-slate-100 p-1 rounded-xl flex gap-1 ring-1 ring-slate-200/80 flex-1 sm:flex-none">
                    <button onClick={() => setOrdersSubTab('pending')} className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-bold transition-all ${ordersSubTab === 'pending' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}>הזמנות פתוחות ({pendingOrders.length})</button>
                    <button onClick={() => setOrdersSubTab('shipped')} className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-bold transition-all ${ordersSubTab === 'shipped' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'}`}>הזמנות שנשלחו ({shippedOrders.length})</button>
                  </div>
                </div>
              </div>

              {userRole === 'admin' && (
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={webhookCheckState.loading}
                      onClick={handlePingWebhook}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ring-1 ring-slate-200"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${webhookCheckState.loading ? 'animate-spin' : ''}`} /> בדוק חיבור שרת
                    </button>
                    <button
                      type="button"
                      disabled={sendingTestOrder}
                      onClick={handleSendTestOrder}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <Send className="w-3.5 h-3.5" /> {sendingTestOrder ? 'שולח...' : 'שלח הזמנת ניסיון'}
                    </button>
                  </div>
                  {webhookCheckState.message && (
                    <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                      webhookCheckState.status === 'ok'
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : webhookCheckState.status === 'error'
                          ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                          : 'bg-slate-50 text-slate-600 ring-1 ring-slate-200'
                    }`}>
                      {webhookCheckState.status === 'ok' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                      <span>{webhookCheckState.message}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Master-Detail Split Workspace for Orders */}
            {(() => {
              const displayedOrders = ordersSubTab === 'pending' ? pendingOrders : shippedOrders;
              const inspectedOrder = displayedOrders.find(o => o.id === selectedInspectorOrderId) || null;
              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <div className={`${inspectedOrder ? 'lg:col-span-7' : 'lg:col-span-12'} grid grid-cols-1 ${inspectedOrder ? 'md:grid-cols-1 xl:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
                    {displayedOrders.map(order => {
                      const isInspected = inspectedOrder?.id === order.id;
                      return (
                        <div
                          key={order.id}
                          onClick={() => setSelectedInspectorOrderId(isInspected ? null : order.id)}
                          className={`bg-white p-5 rounded-2xl border-r-4 cursor-pointer transition-all space-y-3.5 ${
                            isInspected
                              ? 'ring-2 ring-[#3D4A26] shadow-md border-r-[#3D4A26]'
                              : `ring-1 ring-slate-200/70 hover:shadow-md ${ordersSubTab === 'pending' ? 'border-r-amber-500' : 'border-r-emerald-500'}`
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              <div className="flex items-center gap-1.5 mb-1">
                                <span className="inline-block text-[11px] font-mono font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md">#{String(order.orderId || '').replace(/^#/, '')}</span>
                                {order.isTest && <span className="inline-block text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">בדיקה</span>}
                              </div>
                              <h4 className="font-extrabold text-slate-900 text-base">{order.customerName}</h4>
                              <p className="text-xs text-slate-500 mt-0.5">{order.address} · {order.shippingMethod}</p>
                            </div>
                            <div className="text-left">
                              <span className="text-lg font-extrabold text-slate-900 tabular-nums">₪{Number(order.total || 0).toLocaleString()}</span>
                              <p className="text-[11px] text-slate-400">{order.date}</p>
                            </div>
                          </div>
                          <div className="bg-slate-50/90 p-3 rounded-xl ring-1 ring-slate-200/60 text-xs space-y-1">
                            {(order.items || []).map((item, i) => (
                              <div key={i} className="flex justify-between items-center">
                                <span className="text-slate-700">{item.name}</span>
                                <span className="font-mono font-extrabold bg-white px-2 py-0.5 rounded-md ring-1 ring-slate-200">×{item.quantity}</span>
                              </div>
                            ))}
                          </div>
                          <div className="flex flex-wrap gap-2 pt-1" onClick={e => e.stopPropagation()}>
                            <button
                              onClick={() => setPrintDoc({
                                type: 'packing_slip',
                                docTitle: 'דף אריזה למשלוח',
                                orderId: String(order.orderId || '').replace(/^#/, ''),
                                date: order.date,
                                recipient: `${order.customerName} — ${order.address}`,
                                items: order.items || []
                              })}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1"
                            >
                              <Printer className="w-3.5 h-3.5" /> דף אריזה
                            </button>
                            <button
                              type="button"
                              onClick={() => handleShareBrandedDocWhatsApp({
                                type: 'supplier_delivery',
                                docTitle: 'תעודת משלוח וחשבונית רשמית',
                                orderId: String(order.orderId || '').replace(/^#/, ''),
                                date: order.date,
                                recipient: `${order.customerName} — ${order.address}`,
                                phone: order.phone || '',
                                items: (order.items || []).map(it => ({ name: it.name, quantity: it.quantity, price: Number(it.price || 0), lineTotal: Number(it.price || 0) * Number(it.quantity || 1) })),
                                notes: order.notes || '',
                                totalAmount: Number(order.total || 0)
                              })}
                              className="bg-[#0F172A] hover:bg-slate-800 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1"
                            >
                              <ImageIcon className="w-3.5 h-3.5" /> תמונה ממותגת
                            </button>
                            {ordersSubTab === 'pending' && userRole === 'admin' && (
                              <button
                                onClick={() => handleMarkOrderShipped(order)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 mr-auto"
                              >
                                <CheckCircle className="w-3.5 h-3.5" /> סמן כנארז ונשלח
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {displayedOrders.length === 0 && (
                      <div className="col-span-full bg-white p-14 rounded-2xl border border-dashed border-slate-300 text-center space-y-2">
                        <ShoppingCart className="w-10 h-10 text-slate-200 mx-auto" />
                        <p className="text-slate-400 font-medium">{ordersSubTab === 'pending' ? 'אין הזמנות פתוחות כרגע.' : 'עדיין אין הזמנות שנשלחו.'}</p>
                      </div>
                    )}
                  </div>

                  {/* Frosted Glass Order Packing Inspector Panel */}
                  {inspectedOrder && (
                    <div className="lg:col-span-5 glass-panel bg-white/90 border border-slate-200/80 rounded-3xl p-5 shadow-xl sticky top-24 space-y-4">
                      <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[11px] font-mono font-extrabold text-[#3D4A26] uppercase">Order Inspector #{String(inspectedOrder.orderId || '').replace(/^#/, '')}</span>
                          <h3 className="font-editorial text-xl font-extrabold text-slate-900">{inspectedOrder.customerName}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">{inspectedOrder.address} · {inspectedOrder.shippingMethod}</p>
                        </div>
                        <button type="button" onClick={() => setSelectedInspectorOrderId(null)} className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500">
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 text-xs tabular-nums">
                        <div className="bg-[#F6F5F2] p-3 rounded-xl">
                          <span className="text-slate-500 block">סכום הזמנה</span>
                          <strong className="text-lg font-black text-slate-900">₪{Number(inspectedOrder.total || 0).toLocaleString()}</strong>
                        </div>
                        <div className="bg-[#F6F5F2] p-3 rounded-xl">
                          <span className="text-slate-500 block">טלפון / תקשורת</span>
                          <strong className="text-xs font-mono font-bold text-slate-800" dir="ltr">{inspectedOrder.phone || inspectedOrder.email || '—'}</strong>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold text-slate-700">רשימת פריטים לליקוט ואריזה:</h4>
                        <div className="space-y-1.5 max-h-52 overflow-y-auto">
                          {(inspectedOrder.items || []).map((it, idx) => (
                            <label key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs cursor-pointer hover:bg-slate-100">
                              <span className="flex items-center gap-2 font-bold text-slate-800">
                                <input type="checkbox" className="w-4 h-4 rounded accent-[#3D4A26]" />
                                {it.name}
                              </span>
                              <span className="font-mono font-black bg-white px-2 py-0.5 rounded border border-slate-200">×{it.quantity}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {inspectedOrder.customerNote && (
                        <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs text-amber-900">
                          <strong>הערת לקוח:</strong> {inspectedOrder.customerNote}
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                        {inspectedOrder.phone && formatWhatsAppPhone(inspectedOrder.phone) && (
                          <a
                            href={`https://wa.me/${formatWhatsAppPhone(inspectedOrder.phone)}?text=${encodeURIComponent(`שלום ${inspectedOrder.customerName}, הזמנתך #${String(inspectedOrder.orderId || '').replace(/^#/, '')} מהוצאת ספרי ישיבת ירוחם בטיפול!`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> וואטסאפ ללקוח
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleShareBrandedDocWhatsApp({
                            type: 'supplier_delivery',
                            docTitle: 'תעודת משלוח וחשבונית רשמית',
                            orderId: String(inspectedOrder.orderId || '').replace(/^#/, ''),
                            date: inspectedOrder.date,
                            recipient: `${inspectedOrder.customerName} — ${inspectedOrder.address}`,
                            phone: inspectedOrder.phone || '',
                            items: (inspectedOrder.items || []).map(it => ({ name: it.name, quantity: it.quantity, price: Number(it.price || 0), lineTotal: Number(it.price || 0) * Number(it.quantity || 1) })),
                            notes: inspectedOrder.notes || '',
                            totalAmount: Number(inspectedOrder.total || 0)
                          })}
                          className="bg-[#0F172A] hover:bg-slate-800 text-white py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
                        >
                          <ImageIcon className="w-3.5 h-3.5" /> הפק תמונה ממותגת
                        </button>
                        {userRole === 'admin' && (
                          <button
                            type="button"
                            onClick={() => { handleDeleteOrder(inspectedOrder); setSelectedInspectorOrderId(null); }}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-700 py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> מחק הזמנה
                          </button>
                        )}
                        {ordersSubTab === 'pending' && userRole === 'admin' && (
                          <button
                            type="button"
                            onClick={() => { handleMarkOrderShipped(inspectedOrder); setSelectedInspectorOrderId(null); }}
                            className="bg-[#3D4A26] hover:bg-[#4E5E31] text-white py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> סמן כנשלח
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* ==================== 4. INVENTORY MANAGEMENT ==================== */}
        {activeTab === 'inventory' && (
          <div className={`${isZenFocusMode ? 'fixed inset-0 z-[85] overflow-y-auto p-4 md:p-8 rounded-none' : 'rounded-2xl shadow-xs ring-1 ring-slate-200/70 overflow-hidden'} bg-white`}>
            <div className="p-4 md:p-6 border-b border-slate-100 space-y-4">
              <div className="flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3.5">
                <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="חיפוש לפי שם ספר, מחבר או דאנאק..."
                      className="w-full pr-10 pl-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50/80 focus:bg-white focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 text-sm outline-none transition-all"
                    />
                  </div>
                  <select
                    value={inventorySort}
                    onChange={(e) => setInventorySort(e.target.value)}
                    className="p-2.5 border border-slate-200 rounded-xl bg-slate-50/80 focus:bg-white text-sm outline-none font-medium text-slate-700"
                  >
                    <option value="alphabetical">מיון: אלף-בית</option>
                    <option value="date">מיון: עודכן לאחרונה</option>
                  </select>
                </div>

                {userRole === 'admin' && (
                  <div className="flex flex-wrap gap-2 print:hidden">
                    <button
                      type="button"
                      onClick={() => {
                        setBlindCounts({});
                        setBlindAuditSubmitted(false);
                        setIsBlindAuditOpen(true);
                      }}
                      className="bg-amber-50 hover:bg-amber-100 text-amber-900 ring-1 ring-amber-200/80 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <EyeOff className="w-4 h-4 text-amber-600" /> ספירה עיוורת
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsContinuousVoiceCountOpen(true)}
                      className="bg-[#0F172A] hover:bg-slate-800 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                      title="הקראה רציפה של שם ספר + כמות לעדכון מדפים בבת אחת"
                    >
                      <Mic className="w-4 h-4 text-rose-400" /> ספירה קולית רציפה
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPrintReceiptForm({ bookId: inventoryList[0]?.id || '', quantity: 500, totalCost: '', editionName: '', notes: '' });
                        setIsPrintReceiptModalOpen(true);
                      }}
                      className="bg-teal-50 hover:bg-teal-100 text-teal-800 ring-1 ring-teal-200/80 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <PackagePlus className="w-4 h-4" /> קליטת משלוח מדפוס
                    </button>
                    <button onClick={() => setIsGiftModalOpen(true)} className="bg-purple-50 hover:bg-purple-100 text-purple-700 ring-1 ring-purple-200/80 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"><Gift className="w-4 h-4" /> חלוקה לתורמים</button>
                    <button onClick={handleImportYhyCatalog} className="bg-pink-50 hover:bg-pink-100 text-pink-700 ring-1 ring-pink-200/80 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"><RefreshCw className="w-4 h-4" /> סנכרן מחירון</button>
                    <button onClick={() => { setNewBookForm(emptyBookForm); setIsAddBookModalOpen(true); }} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-indigo-600/20 transition-all"><Plus className="w-4 h-4" /> הוסף ספר</button>
                  </div>
                )}
              </div>

              {/* כרטיסיות סינון מהיר לפי קטגוריה / סדרה */}
              <div className="flex flex-wrap items-center gap-1.5 print:hidden">
                {[
                  { id: 'all', label: `הכל (${inventoryList.length})` },
                  { id: 'low', label: `מלאי נמוך (${lowStockBooks.length})` },
                  { id: 'sets', label: 'סטים' },
                  { id: 'nahar', label: 'ונהר יוצא מעדן' },
                  { id: 'gan', label: 'להשקות את הגן' },
                  { id: 'etza', label: 'כעץ שתול' },
                  { id: 'booklets', label: 'חוברות' }
                ].map(chip => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setInventoryFilterChip(chip.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                      inventoryFilterChip === chip.id
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100 print:hidden">
                <button
                  type="button"
                  onClick={() => setPeakSeasonMode(prev => !prev)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                    isPeakSeasonActive ? 'bg-amber-500 text-white shadow-sm' : 'bg-amber-50 hover:bg-amber-100 text-amber-900 ring-1 ring-amber-200/80'
                  }`}
                  title="העלה את רף ההתראה ל-150 עותקים לספרי חגים ומועדים"
                >
                  <Flame className="w-3.5 h-3.5" /> {isPeakSeasonActive ? 'עונה בוערת / חגים: פעיל (רף 150)' : 'מצב עונה בוערת / חגים'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('internal_loans')}
                  className="bg-sky-50 hover:bg-sky-100 text-sky-800 ring-1 ring-sky-200/80 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" /> השאלות בישיבה ({internalLoans.filter(l => l.status !== 'returned').length})
                </button>
                <button
                  onClick={() => setIsWarehouseMode(!isWarehouseMode)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${isWarehouseMode ? 'bg-amber-500 text-white shadow-sm' : 'bg-amber-50 hover:bg-amber-100 text-amber-800 ring-1 ring-amber-200/80'}`}
                >
                  <ClipboardList className="w-3.5 h-3.5" /> {isWarehouseMode ? 'חזרה לטבלה רגילה' : 'מצב ספירת מלאי'}
                </button>
                <button
                  type="button"
                  onClick={() => handleAskAiAssistant('המלץ אילו ספרים להדפיס עכשיו')}
                  className="bg-rose-50 hover:bg-rose-100 text-[#D91A2A] ring-1 ring-rose-200/80 px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" /> המלץ אילו ספרים להדפיס עכשיו
                </button>
                <button
                  type="button"
                  onClick={() => { setScannerError(''); setManualBarcodeInput(''); setScannerTarget('inventory'); }}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200/80 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Camera className="w-3.5 h-3.5" /> סרוק דאנאק
                </button>
                <button
                  type="button"
                  onClick={() => setAutoDecomposeSets(!autoDecomposeSets)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${autoDecomposeSets ? 'bg-teal-50 text-teal-800 ring-1 ring-teal-200' : 'bg-slate-100 text-slate-500 ring-1 ring-slate-200'}`}
                  title="כאשר מופעל, מכירת סט מורידה אוטומטית 1 מכל כרך בודד שמרכיב אותו"
                >
                  <Layers className="w-3.5 h-3.5" /> פירוק סטים אוטומטי: {autoDecomposeSets ? 'פעיל' : 'כבוי'}
                </button>
                <button onClick={() => setIsCatalogModalOpen(true)} className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200/80 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"><BookMarked className="w-3.5 h-3.5" /> קטלוג לשליחה</button>
                <button
                  type="button"
                  onClick={() => {
                    setPrintDoc({
                      type: 'price_tags',
                      docTitle: 'תגיות מחיר לדוכן ולמדפי המחסן',
                      orderId: new Date().toLocaleDateString('he-IL'),
                      date: new Date().toLocaleDateString('he-IL'),
                      recipient: 'דוכן ומחסן הוצאת ישיבת ירוחם',
                      items: [...inventoryList].sort((a, b) => a.title.localeCompare(b.title, 'he')).map(b => {
                        const eff = getEffectiveBookPrices(b);
                        return { name: b.title, yeshivaPrice: eff.yeshiva, generalPrice: eff.general, supplierPrice: eff.supplier };
                      })
                    });
                  }}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-900 ring-1 ring-amber-200/80 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Tag className="w-3.5 h-3.5 text-amber-600" /> מדפסת תגיות מחיר
                </button>
                <button onClick={() => setIsGiftHistoryOpen(true)} className="bg-slate-50 hover:bg-slate-100 text-slate-700 ring-1 ring-slate-200/80 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"><History className="w-3.5 h-3.5" /> מעקב מתנות ({giftLogs.length})</button>
                <button
                  type="button"
                  onClick={() => setIsBoxCalcOpen(true)}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 ring-1 ring-indigo-200/80 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Boxes className="w-3.5 h-3.5 text-indigo-600" /> מחשבון משקל וארגזים
                </button>
                <div className="mr-auto flex items-center gap-2">
                  <div className="hidden md:flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setInventoryViewMode('table')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${inventoryViewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'}`}
                    >
                      טבלה
                    </button>
                    <button
                      type="button"
                      onClick={() => setInventoryViewMode('bookshelf')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${inventoryViewMode === 'bookshelf' ? 'bg-white text-[#3D4A26] shadow-2xs' : 'text-slate-500'}`}
                    >
                      מדף ספרים 3D
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsZenFocusMode(prev => !prev)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ring-1 transition-colors ${
                      isZenFocusMode ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white ring-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                    title="מצב מיקוד (מסך מלא נקי לטבלה)"
                  >
                    {isZenFocusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    <span>{isZenFocusMode ? 'צא ממצב מיקוד' : 'מצב מיקוד'}</span>
                  </button>
                  <button onClick={() => window.print()} className="bg-white ring-1 ring-slate-200 hover:bg-slate-50 text-slate-600 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"><Printer className="w-3.5 h-3.5" /> הדפס</button>
                  <button onClick={handleExportCSV} className="bg-white ring-1 ring-slate-200 hover:bg-slate-50 text-slate-600 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"><Download className="w-3.5 h-3.5" /> ייצוא CSV</button>
                </div>
              </div>
            </div>

            {isWarehouseMode ? (
              <div className="p-4 md:p-6 bg-amber-50/30 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white ring-1 ring-amber-200/80 p-4 rounded-2xl shadow-xs">
                  <div>
                    <h4 className="font-extrabold text-amber-900 text-sm md:text-base flex items-center gap-2"><ClipboardList className="w-4 h-4 text-amber-600" /> מצב ספירת מלאי מהירה במחסן</h4>
                    <p className="text-xs text-slate-500 mt-0.5">כל לחיצה מעדכנת מיד את כמות המלאי במחסן הראשי</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-bold text-slate-600 ml-1">גודל ארגז:</span>
                    {[10, 20, 25, 30].map(size => (
                      <button key={size} onClick={() => setWarehouseBoxSize(size)} className={`px-3 py-1.5 rounded-xl font-bold border transition-all ${warehouseBoxSize === size ? 'bg-amber-600 text-white border-amber-600 shadow-xs' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50'}`}>{size}</button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {sortedInventory.map(book => (
                    <div key={book.id} className="bg-white p-4 rounded-2xl ring-1 ring-slate-200/80 shadow-xs flex flex-col gap-3">
                      <div className="flex justify-between items-center gap-2">
                        <h5 className="font-bold text-slate-800 text-sm">{book.title}</h5>
                        <span className="text-xl font-extrabold text-indigo-700 bg-indigo-50 ring-1 ring-indigo-100 px-3.5 py-1 rounded-xl">{Number(book.publisherStock || 0).toLocaleString()}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        <button onClick={() => handleQuickWarehouseAdjust(book, -warehouseBoxSize)} className="py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl font-bold text-xs transition-colors">-{warehouseBoxSize} ארגז</button>
                        <button onClick={() => handleQuickWarehouseAdjust(book, -1)} className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition-colors">-1</button>
                        <button onClick={() => handleQuickWarehouseAdjust(book, 1)} className="py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl font-bold text-sm transition-colors">+1</button>
                        <button onClick={() => handleQuickWarehouseAdjust(book, warehouseBoxSize)} className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-xs transition-colors">+{warehouseBoxSize} ארגז</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* תצוגת כרטיסים מותאמת למובייל (md:hidden) */}
                <div className="md:hidden p-3.5 space-y-3 bg-slate-50/50">
                  {sortedInventory.map(book => {
                    const totalStock = calculateTotalStock(book);
                    const effThreshold = getEffectiveBookThreshold(book);
                    const isLow = totalStock < effThreshold;
                    const isSeasonal = isSeasonalTitle(book.title);
                    const effPrices = getEffectiveBookPrices(book);
                    const seriesBadge = getBookSeriesBadge(book.title);
                    const bookWaiters = waitlist.filter(w => w.bookId === book.id && !w.notified);
                    const showWaitlistBtn = totalStock === 0 || bookWaiters.length > 0;
                    return (
                      <div key={book.id} className={`bg-white p-4 rounded-2xl ring-1 shadow-2xs space-y-3 ${isPeakSeasonActive && isSeasonal ? 'ring-amber-300 bg-amber-50/20' : 'ring-slate-200/80'} ${seriesBadge?.strip || ''}`}>
                        <div className="flex justify-between items-start gap-2">
                          <div onClick={() => setDrawerBook360(book)} className="cursor-pointer">
                            <h4 className="font-extrabold text-slate-900 text-sm leading-snug hover:text-indigo-600">{book.title}</h4>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {seriesBadge && <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${seriesBadge.cls}`}>{seriesBadge.label}</span>}
                              {isPeakSeasonActive && isSeasonal && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">🔥 כותר עונתי (רף {effThreshold})</span>
                              )}
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isLow ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>
                                סה"כ: {totalStock}
                              </span>
                            </div>
                          </div>
                          {userRole === 'admin' && (
                            <div className="flex gap-1 shrink-0">
                              <button
                                onClick={() => setEditingBook({
                                  ...book,
                                  prices: { catalog: 0, general: 0, supplier: 0, yeshiva: 0, yeshivaGuest: book.prices?.yeshiva || 0, ...(book.prices || {}) },
                                  editions: book.editions?.length ? book.editions : [{ name: 'מהדורה 1', printRun: 0 }],
                                  breakdown: book.breakdown || []
                                })}
                                className="p-2 text-indigo-600 bg-indigo-50 rounded-xl"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button onClick={() => handleDeleteBook(book)} className="p-2 text-rose-500 bg-rose-50 rounded-xl">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                          <div className="bg-slate-50 p-2 rounded-xl">
                            <span className="text-slate-400 block">אתר</span>
                            <strong className="text-slate-800">₪{effPrices.general}</strong>
                          </div>
                          <div className="bg-indigo-50/70 p-2 rounded-xl">
                            <span className="text-indigo-500 block">ספק</span>
                            <strong className="text-indigo-800">₪{effPrices.supplier}</strong>
                          </div>
                          <div className="bg-emerald-50/70 p-2 rounded-xl">
                            <span className="text-emerald-600 block">ישיבה</span>
                            <strong className="text-emerald-800">₪{effPrices.yeshiva}</strong>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <span className="text-xs font-bold text-slate-600">מלאי במחסן הראשי:</span>
                          {userRole === 'admin' ? (
                            <input
                              type="number"
                              min="0"
                              value={book.publisherStock}
                              onChange={e => handleInlineStockChange(book, e.target.value)}
                              className="w-24 font-extrabold text-indigo-700 text-sm text-center bg-indigo-50/50 border border-indigo-200 rounded-xl py-1.5"
                              dir="ltr"
                            />
                          ) : (
                            <span className="font-extrabold text-indigo-700">{book.publisherStock}</span>
                          )}
                        </div>
                        {showWaitlistBtn && (
                          <button
                            type="button"
                            onClick={() => {
                              setWaitlistForm({ customerName: '', phone: '', quantity: 1, notes: '' });
                              setWaitlistModalBook(book);
                            }}
                            className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 ring-1 ring-amber-200/80 flex items-center justify-center gap-1.5"
                          >
                            <Bell className="w-3.5 h-3.5 text-amber-600" />
                            <span>רשימת המתנה{bookWaiters.length > 0 ? ` (${bookWaiters.length})` : ''}</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* תצוגת דסקטופ — Master-Detail Split Workspace + מדף ספרים 3D או טבלה */}
                {(() => {
                  const inspectedBook = inventoryList.find(b => b.id === selectedInspectorBookId) || null;
                  const normInsp = inspectedBook ? normalizeBookTitle(inspectedBook.title) : '';
                  const inspSoldPos = inspectedBook ? posSales.reduce((s, sale) => s + (sale.items || []).filter(it => it.bookId === inspectedBook.id || normalizeBookTitle(it.title) === normInsp).reduce((a, b) => a + Number(b.qty || 0), 0), 0) : 0;
                  const inspSoldWeb = inspectedBook ? ordersList.filter(o => !o.isTest).reduce((s, o) => s + (o.items || []).filter(it => normalizeBookTitle(it.name) === normInsp).reduce((a, b) => a + Number(b.quantity || 0), 0), 0) : 0;

                  return (
                    <div className="hidden md:grid md:grid-cols-12 gap-5 items-start p-4">
                      <div className={`${inspectedBook ? 'md:col-span-8' : 'md:col-span-12'}`}>
                        {inventoryViewMode === 'bookshelf' ? (
                          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {sortedInventory.map(book => {
                              const totalStock = calculateTotalStock(book);
                              const cover3D = getBook3DCoverStyle(book.title);
                              const effPrices = getEffectiveBookPrices(book);
                              const seriesBadge = getBookSeriesBadge(book.title);
                              const isSel = inspectedBook?.id === book.id;
                              return (
                                <div
                                  key={book.id}
                                  onClick={() => setSelectedInspectorBookId(isSel ? null : book.id)}
                                  className={`book-3d-card p-4 pr-5 rounded-2xl rounded-r-md cursor-pointer flex flex-col justify-between min-h-[170px] relative overflow-hidden bg-white ${cover3D.accent} ${isSel ? 'ring-2 ring-[#3D4A26]' : 'ring-1 ring-slate-200/80'}`}
                                >
                                  <span className={`pointer-events-none absolute inset-y-0 right-0 w-3 bg-gradient-to-b ${cover3D.spine}`} />
                                  <div>
                                    {seriesBadge && <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md mb-1.5 ${cover3D.badge}`}>{seriesBadge.label}</span>}
                                    <h4 className="font-editorial font-extrabold text-slate-900 text-base leading-snug">{book.title}</h4>
                                    {book.isbn && <p className="text-[10px] font-mono text-slate-400 mt-1" dir="ltr">#{book.isbn}</p>}
                                  </div>
                                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs tabular-nums">
                                    <span className="font-extrabold text-emerald-700">₪{effPrices.general}</span>
                                    <span className={`px-2 py-0.5 rounded-md font-bold ${totalStock < getEffectiveBookThreshold(book) ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-800'}`}>
                                      מלאי: {totalStock}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white">
                            <table className="w-full text-right text-sm min-w-[760px]">
                              <thead className="bg-slate-50/90 text-slate-500 border-b border-slate-200/80 text-xs uppercase tracking-wider">
                                <tr>
                                  <th className="py-3.5 px-4 font-bold">שם הספר / סדרה</th>
                                  <th className="py-3.5 px-4 font-bold text-center">מחירון (אתר / ספק / ישיבה)</th>
                                  <th className="py-3.5 px-4 font-bold text-center">במחסן הראשי</th>
                                  <th className="py-3.5 px-4 font-bold">אצל ספקים וחנויות</th>
                                  <th className="py-3.5 px-4 font-bold text-center">סה"כ מלאי</th>
                                  {userRole === 'admin' && <th className="py-3.5 px-4 font-bold text-center print:hidden">פעולות</th>}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {sortedInventory.map(book => {
                                  const totalStock = calculateTotalStock(book);
                                  const effThreshold = getEffectiveBookThreshold(book);
                                  const isLow = totalStock < effThreshold;
                                  const effPrices = getEffectiveBookPrices(book);
                                  const seriesBadge = getBookSeriesBadge(book.title);
                                  const isSel = inspectedBook?.id === book.id;
                                  const bookWaiters = waitlist.filter(w => w.bookId === book.id && !w.notified);
                                  const showWaitlistBtn = totalStock === 0 || bookWaiters.length > 0;

                                  return (
                                    <tr
                                      key={book.id}
                                      onClick={() => setSelectedInspectorBookId(isSel ? null : book.id)}
                                      className={`cursor-pointer transition-colors ${isSel ? 'bg-emerald-50/70' : 'hover:bg-slate-50/80'} ${seriesBadge?.strip || ''}`}
                                    >
                                      <td className="py-3.5 px-4">
                                        <span className="font-extrabold text-slate-900 block">{book.title}</span>
                                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                          {seriesBadge && <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${seriesBadge.cls}`}>{seriesBadge.label}</span>}
                                          {book.isbn && <span className="text-[10px] font-mono text-slate-400" dir="ltr">#{book.isbn}</span>}
                                          {showWaitlistBtn && (
                                            <button
                                              type="button"
                                              onClick={e => { e.stopPropagation(); setWaitlistForm({ customerName: '', phone: '', quantity: 1, notes: '' }); setWaitlistModalBook(book); }}
                                              className="text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1"
                                            >
                                              <Bell className="w-3 h-3 text-amber-600" /> המתנה{bookWaiters.length > 0 ? ` (${bookWaiters.length})` : ''}
                                            </button>
                                          )}
                                        </div>
                                      </td>
                                      <td className="py-3.5 px-4 text-center text-xs tabular-nums">
                                        <span className="font-bold text-slate-700">₪{effPrices.general}</span> · <span className="text-indigo-700 font-bold">₪{effPrices.supplier}</span> · <span className="text-emerald-700 font-bold">₪{effPrices.yeshiva}</span>
                                      </td>
                                      <td className="py-3.5 px-4 text-center" onClick={e => e.stopPropagation()}>
                                        {userRole === 'admin' ? (
                                          <input
                                            type="number"
                                            min="0"
                                            value={book.publisherStock}
                                            onChange={(e) => handleInlineStockChange(book, e.target.value)}
                                            className="w-20 font-mono font-extrabold text-indigo-700 text-sm text-center bg-white border border-indigo-200 rounded-xl py-1"
                                            dir="ltr"
                                          />
                                        ) : (
                                          <span className="font-mono font-extrabold text-indigo-700">{Number(book.publisherStock || 0).toLocaleString()}</span>
                                        )}
                                      </td>
                                      <td className="py-3.5 px-4">
                                        {(book.breakdown || []).filter(r => Number(r.amount) > 0).length > 0 ? (
                                          <div className="flex flex-wrap gap-1">
                                            {(book.breakdown || []).filter(r => Number(r.amount) > 0).slice(0, 3).map((row, i) => (
                                              <span key={i} className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-medium">{row.location}: {row.amount}</span>
                                            ))}
                                          </div>
                                        ) : <span className="text-xs text-slate-400">—</span>}
                                      </td>
                                      <td className="py-3.5 px-4 text-center tabular-nums">
                                        <span className="font-mono font-extrabold text-slate-900 block">{totalStock.toLocaleString()}</span>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isLow ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>
                                          {isLow ? 'נמוך' : 'תקין'}
                                        </span>
                                      </td>
                                      {userRole === 'admin' && (
                                        <td className="py-3.5 px-4 text-center print:hidden" onClick={e => e.stopPropagation()}>
                                          <div className="flex items-center justify-center gap-1">
                                            <button
                                              onClick={() => setEditingBook({ ...book, prices: { catalog: 0, general: 0, supplier: 0, yeshiva: 0, yeshivaGuest: book.prices?.yeshiva || 0, ...(book.prices || {}) }, editions: book.editions?.length ? book.editions : [{ name: 'מהדורה 1', printRun: 0 }], breakdown: book.breakdown || [] })}
                                              className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                                            >
                                              <Edit className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDeleteBook(book)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg">
                                              <Trash2 className="w-4 h-4" />
                                            </button>
                                          </div>
                                        </td>
                                      )}
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Sticky Glass Book Telemetry Inspector Panel (Master-Detail Split View) */}
                      {inspectedBook && (
                        <div className="md:col-span-4 glass-panel bg-white/92 border border-slate-200/80 rounded-3xl p-5 shadow-xl sticky top-24 space-y-4 tabular-nums">
                          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                            <div>
                              <span className="text-[10px] font-mono font-bold text-[#3D4A26] uppercase">Book 360° Inspector</span>
                              <h3 className="font-editorial text-xl font-extrabold text-slate-900 leading-snug">{inspectedBook.title}</h3>
                              <p className="text-xs text-slate-500 mt-0.5">{inspectedBook.author || 'הוצאת ישיבת ירוחם'} {inspectedBook.pages ? `· ${inspectedBook.pages} עמ׳` : ''} · {getBookEstimatedWeightGr(inspectedBook, inventoryList)} גר׳</p>
                            </div>
                            <button type="button" onClick={() => setSelectedInspectorBookId(null)} className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500"><X className="w-4 h-4" /></button>
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-center text-xs">
                            <div className="bg-[#F6F5F2] p-2.5 rounded-xl">
                              <span className="text-slate-500 block">במחסן</span>
                              <strong className="text-lg font-mono font-black text-slate-900">{Number(inspectedBook.publisherStock || 0)}</strong>
                            </div>
                            <div className="bg-[#F6F5F2] p-2.5 rounded-xl">
                              <span className="text-slate-500 block">אצל ספקים</span>
                              <strong className="text-lg font-mono font-black text-emerald-700">{calculateSuppliersStock(inspectedBook)}</strong>
                            </div>
                            <div className="bg-[#F6F5F2] p-2.5 rounded-xl">
                              <span className="text-slate-500 block">מכירות מתועדות</span>
                              <strong className="text-lg font-mono font-black text-indigo-700">{inspSoldPos + inspSoldWeb}</strong>
                            </div>
                          </div>

                          {userRole === 'admin' && (
                            <div className="flex items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                              <span className="font-bold text-slate-700">עדכון מהיר למדף:</span>
                              <div className="flex items-center gap-1.5">
                                <button type="button" onClick={() => handleQuickWarehouseAdjust(inspectedBook, -1)} className="px-2.5 py-1 bg-rose-50 text-rose-700 rounded-lg font-bold">-1</button>
                                <button type="button" onClick={() => handleQuickWarehouseAdjust(inspectedBook, 1)} className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-bold">+1</button>
                                <button type="button" onClick={() => handleQuickWarehouseAdjust(inspectedBook, 20)} className="px-2.5 py-1 bg-[#3D4A26] text-white rounded-lg font-bold">+ארגז</button>
                              </div>
                            </div>
                          )}

                          <div className="space-y-1.5 text-xs">
                            <span className="font-bold text-slate-700 block">פריסת מלאי אצל ספקים:</span>
                            {(inspectedBook.breakdown || []).filter(r => Number(r.amount) > 0).length === 0 ? (
                              <p className="text-slate-400">אין מלאי מוחזק אצל ספקים.</p>
                            ) : (
                              <div className="flex flex-wrap gap-1.5">
                                {(inspectedBook.breakdown || []).filter(r => Number(r.amount) > 0).map((r, i) => (
                                  <span key={i} className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-semibold">{r.location}: {r.amount}</span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                            <button type="button" onClick={() => setDrawerBook360(inspectedBook)} className="bg-slate-100 hover:bg-slate-200 text-slate-800 py-2 rounded-xl font-bold flex items-center justify-center gap-1">
                              <Eye className="w-3.5 h-3.5" /> כרטסת 360° מלאה
                            </button>
                            {userRole === 'admin' && (
                              <button
                                type="button"
                                onClick={() => setEditingBook({ ...inspectedBook, prices: { catalog: 0, general: 0, supplier: 0, yeshiva: 0, yeshivaGuest: inspectedBook.prices?.yeshiva || 0, ...(inspectedBook.prices || {}) }, editions: inspectedBook.editions?.length ? inspectedBook.editions : [{ name: 'מהדורה 1', printRun: 0 }], breakdown: inspectedBook.breakdown || [] })}
                                className="bg-[#3D4A26] hover:bg-[#4E5E31] text-white py-2 rounded-xl font-bold flex items-center justify-center gap-1"
                              >
                                <Edit className="w-3.5 h-3.5" /> ערוך כותר
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </>
            )}
          </div>
        )}

        {/* ==================== 4B. INTERNAL YESHIVA LOANS & RETURNS ==================== */}
        {activeTab === 'internal_loans' && (() => {
          const activeLoans = internalLoans.filter(l => l.status !== 'returned');
          const returnedLoans = internalLoans.filter(l => l.status === 'returned');
          const totalOutCopies = activeLoans.reduce((s, l) => s + Number(l.quantity || 0), 0);
          const visibleLoans = internalLoans
            .filter(l => internalLoanFilter === 'all' ? true : internalLoanFilter === 'returned' ? l.status === 'returned' : l.status !== 'returned')
            .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

          return (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl shadow-xs ring-1 ring-slate-200/70 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-500">השאלות פעילות כעת</p>
                    <p className="text-3xl font-black text-amber-700 mt-1">{activeLoans.length}</p>
                  </div>
                  <span className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center"><ArrowLeftRight className="w-6 h-6" /></span>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-xs ring-1 ring-slate-200/70 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-500">עותקים מושאלים בישיבה</p>
                    <p className="text-3xl font-black text-indigo-700 mt-1">{totalOutCopies}</p>
                  </div>
                  <span className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><BookOpen className="w-6 h-6" /></span>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-xs ring-1 ring-slate-200/70 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-500">ספרים שהוחזרו למלאי</p>
                    <p className="text-3xl font-black text-emerald-700 mt-1">{returnedLoans.length}</p>
                  </div>
                  <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><CheckCircle className="w-6 h-6" /></span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                      <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><ArrowLeftRight className="w-4 h-4" /></span>
                      השאלה פנימית בישיבה
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">רישום השאלת ספרים לר"מים, אברכים, ספריית הישיבה ומכוני מחקר — מופרד ממתנות תורמים ומוחזר אוטומטית למלאי בעת החזרה</p>
                  </div>

                  {userRole === 'admin' ? (
                    <form onSubmit={handleAddInternalLoan} className="space-y-3 bg-slate-50/90 p-4 rounded-2xl ring-1 ring-slate-200/70">
                      <input
                        required
                        placeholder="שם השואל (למשל הרב פלוני / ספריית הישיבה) *"
                        value={internalLoanForm.borrowerName}
                        onChange={e => setInternalLoanForm({ ...internalLoanForm, borrowerName: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-white"
                      />
                      <div className="grid grid-cols-2 gap-2.5">
                        <select
                          value={internalLoanForm.roleOrDept}
                          onChange={e => setInternalLoanForm({ ...internalLoanForm, roleOrDept: e.target.value })}
                          className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold"
                        >
                          <option value='ר"מ בישיבה'>ר"מ בישיבה</option>
                          <option value="אברך כולל">אברך כולל</option>
                          <option value="ספריית הישיבה">ספריית הישיבה</option>
                          <option value="מכון מחקר חיצוני">מכון מחקר חיצוני</option>
                          <option value="תלמיד / אחר">תלמיד / אחר</option>
                        </select>
                        <input
                          required
                          type="number"
                          min="1"
                          placeholder="כמות"
                          value={internalLoanForm.quantity}
                          onChange={e => setInternalLoanForm({ ...internalLoanForm, quantity: e.target.value })}
                          className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold text-center"
                          dir="ltr"
                        />
                      </div>
                      <select
                        required
                        value={internalLoanForm.bookId || inventoryList[0]?.id || ''}
                        onChange={e => setInternalLoanForm({ ...internalLoanForm, bookId: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold"
                      >
                        {inventoryList.map(b => (
                          <option key={b.id} value={b.id}>{b.title} (במחסן: {b.publisherStock})</option>
                        ))}
                      </select>
                      <div className="grid grid-cols-2 gap-2.5 text-xs">
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">תאריך השאלה</label>
                          <input type="date" value={internalLoanForm.loanDate} onChange={e => setInternalLoanForm({ ...internalLoanForm, loanDate: e.target.value })} className="w-full p-2 border border-slate-200 rounded-xl bg-white" dir="ltr" />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">תאריך יעד להחזרה</label>
                          <input type="date" value={internalLoanForm.returnDueDate} onChange={e => setInternalLoanForm({ ...internalLoanForm, returnDueDate: e.target.value })} className="w-full p-2 border border-slate-200 rounded-xl bg-white" dir="ltr" />
                        </div>
                      </div>
                      <input
                        placeholder="הערה (למשל: לצורך שיעור כללי / הגהה)"
                        value={internalLoanForm.notes}
                        onChange={e => setInternalLoanForm({ ...internalLoanForm, notes: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-white"
                      />
                      <button type="submit" className="w-full bg-[#3D4A26] hover:bg-[#526334] text-amber-50 py-2.5 rounded-xl text-xs font-extrabold shadow-xs">
                        + תעד השאלה והפחת ממלאי המחסן
                      </button>
                    </form>
                  ) : (
                    <p className="text-xs text-slate-400">רק מנהל מערכת יכול להוסיף השאלות חדשות.</p>
                  )}
                </div>

                <div className="lg:col-span-7 bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-extrabold text-slate-900 text-base">מעקב השאלות והחזרות ({visibleLoans.length})</h3>
                    <div className="bg-slate-100 p-1 rounded-xl flex gap-1 text-xs">
                      {[
                        { id: 'loaned', label: `מושאל (${activeLoans.length})` },
                        { id: 'returned', label: `הוחזר (${returnedLoans.length})` },
                        { id: 'all', label: `הכל (${internalLoans.length})` }
                      ].map(tab => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setInternalLoanFilter(tab.id)}
                          className={`px-3 py-1.5 rounded-lg font-bold transition-all ${internalLoanFilter === tab.id ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'}`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {visibleLoans.length === 0 ? (
                    <div className="bg-[#FAF7F2] border border-dashed border-[#EAE3D5] rounded-2xl p-10 text-center space-y-2">
                      <BookOpen className="w-9 h-9 text-amber-600/60 mx-auto" />
                      <p className="text-xs font-bold text-slate-700">אין רשומות בסינון זה</p>
                      <p className="text-[11px] text-slate-500">כאשר ר"מ, אברך או הספרייה ישאילו ספרים מהמחסן, תוכלו לעקוב ולהחזיר אותם למלאי בלחיצה אחת.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[540px] overflow-y-auto pl-1">
                      {visibleLoans.map(loan => {
                        const isReturned = loan.status === 'returned';
                        const isOverdue = !isReturned && loan.returnDueDate && new Date(loan.returnDueDate + 'T23:59:59').getTime() < Date.now();
                        return (
                          <div key={loan.id} className={`p-4 rounded-2xl ring-1 text-xs flex flex-wrap justify-between items-center gap-3 ${isReturned ? 'bg-emerald-50/50 ring-emerald-200/80' : isOverdue ? 'bg-rose-50/70 ring-rose-200' : 'bg-slate-50/90 ring-slate-200/70'}`}>
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-extrabold text-slate-900 text-sm">{loan.borrowerName}</span>
                                <span className="bg-indigo-50 text-indigo-800 px-2 py-0.5 rounded-full text-[10px] font-bold">{loan.roleOrDept}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${isReturned ? 'bg-emerald-100 text-emerald-800' : isOverdue ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                                  {isReturned ? `הוחזר (${loan.returnedAt || ''})` : isOverdue ? 'מושאל · עבר מועד ההחזרה' : 'מושאל'}
                                </span>
                              </div>
                              <p className="font-bold text-slate-700">{loan.bookTitle} · <span className="text-indigo-700">×{loan.quantity} עותקים</span></p>
                              <p className="text-slate-500">
                                הושאל: {loan.loanDate}
                                {loan.returnDueDate ? ` · יעד להחזרה: ${loan.returnDueDate}` : ''}
                                {loan.notes ? ` · ${loan.notes}` : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {!isReturned && userRole === 'admin' && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkInternalLoanReturned(loan)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 shadow-xs"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" /> סמן כהוחזר למלאי
                                </button>
                              )}
                              {userRole === 'admin' && (
                                <button type="button" onClick={() => handleDeleteInternalLoan(loan)} className="p-2 text-slate-400 hover:text-rose-600 rounded-xl">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* ==================== 4C. COMMUNITY BOOK-BOX (ארגזי קהילות ושגרירים) ==================== */}
        {activeTab === 'community_boxes' && (() => {
          const openBoxes = communityBoxes.filter(c => c.status !== 'settled');
          const settledBoxes = communityBoxes.filter(c => c.status === 'settled');
          const totalOutCopies = openBoxes.reduce((s, c) => s + Number(c.totalSentCopies || 0), 0);
          const totalSettledRevenue = settledBoxes.reduce((s, c) => s + Number(c.totalDueAmount || 0), 0);

          return (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-slate-100 text-[#0F172A] flex items-center justify-center"><Store className="w-5 h-5" /></span>
                    ארגזי ספרים לבתי כנסת וקהילות בוגרים
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">ניהול שגרירי הפצה בקהילות לקראת חגים ושבתות בוגרים — שליחה, מעקב חזרות וסגירת חשבון</p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs tabular-nums">
                  <span className="bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1.5 rounded-lg font-bold">
                    ארגזים פתוחים: {openBoxes.length} ({totalOutCopies} ספרים בשטח)
                  </span>
                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg font-bold">
                    נגבה מארגזים שנסגרו: ₪{totalSettledRevenue.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* טופס שיגור ארגז קהילתי חדש */}
                {userRole === 'admin' && (
                  <form onSubmit={handleCreateCommunityBox} className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                    <h3 className="font-extrabold text-sm text-slate-900 border-b border-slate-100 pb-2.5">שיגור ארגז חדש לשגריר / בית כנסת</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input required placeholder="שם השגריר / איש הקשר *" value={communityBoxForm.ambassadorName} onChange={e => setCommunityBoxForm({ ...communityBoxForm, ambassadorName: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs" />
                      <input placeholder="טלפון השגריר" value={communityBoxForm.phone} onChange={e => setCommunityBoxForm({ ...communityBoxForm, phone: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs" dir="ltr" />
                      <input required placeholder="שם בית הכנסת / הקהילה *" value={communityBoxForm.communityName} onChange={e => setCommunityBoxForm({ ...communityBoxForm, communityName: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs" />
                      <input placeholder="עיר / יישוב" value={communityBoxForm.city} onChange={e => setCommunityBoxForm({ ...communityBoxForm, city: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs" />
                    </div>
                    <input placeholder="מועד / תקופה (לדוג׳ פסח תשפ״ז / שבת בוגרים)" value={communityBoxForm.seasonLabel} onChange={e => setCommunityBoxForm({ ...communityBoxForm, seasonLabel: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-xs" />

                    <div className="space-y-2 pt-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-700">ספרים בארגז:</span>
                        <button type="button" onClick={() => setCommunityBoxForm(prev => ({ ...prev, items: [...prev.items, { bookId: inventoryList[0]?.id || '', qty: 5 }] }))} className="font-bold text-indigo-700 hover:underline flex items-center gap-1">
                          <Plus className="w-3.5 h-3.5" /> הוסף ספר
                        </button>
                      </div>
                      <div className="space-y-1.5 max-h-44 overflow-y-auto">
                        {(communityBoxForm.items || []).map((row, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs">
                            <select
                              value={row.bookId || inventoryList[0]?.id || ''}
                              onChange={e => setCommunityBoxForm(prev => ({ ...prev, items: prev.items.map((it, i) => i === idx ? { ...it, bookId: e.target.value } : it) }))}
                              className="flex-1 p-2 border border-slate-200 rounded-lg bg-slate-50 font-medium"
                            >
                              {inventoryList.map(b => <option key={b.id} value={b.id}>{b.title} (במחסן: {b.publisherStock})</option>)}
                            </select>
                            <input
                              type="number"
                              min="1"
                              value={row.qty}
                              onChange={e => setCommunityBoxForm(prev => ({ ...prev, items: prev.items.map((it, i) => i === idx ? { ...it, qty: Number(e.target.value) } : it) }))}
                              className="w-16 p-2 border border-slate-200 rounded-lg text-center font-bold"
                              dir="ltr"
                            />
                            {communityBoxForm.items.length > 1 && (
                              <button type="button" onClick={() => setCommunityBoxForm(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }))} className="p-1 text-slate-400 hover:text-rose-600">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pt-1">
                      <input type="checkbox" checked={communityBoxForm.deductFromWarehouse} onChange={e => setCommunityBoxForm({ ...communityBoxForm, deductFromWarehouse: e.target.checked })} className="w-4 h-4 rounded" />
                      הפחת את הספרים ממלאי המחסן הראשי בעת השיגור
                    </label>
                    <button type="submit" className="w-full bg-[#0F172A] hover:bg-slate-800 text-white py-2.5 rounded-xl font-bold text-xs">
                      רשום ארגז קהילתי והוצא לדרך
                    </button>
                  </form>
                )}

                {/* רשימת ארגזי קהילות פעילים והיסטוריה */}
                <div className={`${userRole === 'admin' ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-3`}>
                  {communityBoxes.length === 0 ? (
                    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-xs text-slate-500">
                      עדיין לא שוגרו ארגזי קהילות. ניתן לשלוח ארגז ראשון לשגריר בוגרים לקראת החג או השבת הקרובה.
                    </div>
                  ) : (
                    communityBoxes.map(box => (
                      <div key={box.id} className={`bg-white p-5 rounded-2xl border shadow-2xs space-y-3 ${box.status === 'settled' ? 'border-slate-200 opacity-90' : 'border-slate-200 border-r-4 border-r-amber-500'}`}>
                        <div className="flex flex-wrap justify-between items-start gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-extrabold text-sm text-slate-900">{box.communityName}</h4>
                              {box.city && <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">{box.city}</span>}
                              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${box.status === 'settled' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                                {box.status === 'settled' ? 'נסגר ושולם' : 'פתוח אצל שגריר'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">שגריר: <strong className="text-slate-700">{box.ambassadorName}</strong> {box.phone ? `· ${box.phone}` : ''} · {box.seasonLabel} ({box.date})</p>
                          </div>
                          {box.status === 'settled' ? (
                            <div className="text-left tabular-nums">
                              <span className="text-sm font-black text-emerald-700 block">₪{Number(box.totalDueAmount || 0).toLocaleString()}</span>
                              <span className="text-[11px] text-slate-500">נמכרו {box.totalSoldCopies} · הוחזרו {box.totalReturnedCopies}</span>
                            </div>
                          ) : (
                            <div className="text-left tabular-nums">
                              <span className="text-sm font-black text-[#0F172A] block">{box.totalSentCopies} ספרים בארגז</span>
                              <span className="text-[11px] text-slate-500">שווי מכירה משוער: ₪{(box.items || []).reduce((s, it) => s + it.sentQty * Number(it.unitPrice || 0), 0).toLocaleString()}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {(box.items || []).map((it, idx) => (
                            <span key={idx} className="text-[11px] bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg text-slate-700 font-medium">
                              {it.title}: {it.sentQty} {box.status === 'settled' ? `(נמכרו ${it.soldQty}, הוחזרו ${it.returnedQty})` : `· ₪${it.unitPrice}`}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                          <a
                            href={`https://wa.me/${formatWhatsAppPhone(box.phone) || ''}?text=${encodeURIComponent(
                              `שלום ${box.ambassadorName}, תיאום ארגז ספרי ישיבת ירוחם עבור ${box.communityName}:\n` +
                              (box.items || []).map(it => `• ${it.title}: ${it.sentQty} עותקים (₪${it.unitPrice} לעותק)`).join('\n') +
                              `\n\nבסיום החלוקה ניתן לדווח כמה עותקים נותרו ונזכה את המלאי בהתאם.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> תיאום עם השגריר בוואטסאפ
                          </a>
                          {box.status !== 'settled' && userRole === 'admin' && (
                            <button
                              type="button"
                              onClick={() => {
                                const initReturns = {};
                                (box.items || []).forEach(it => { initReturns[it.bookId] = 0; });
                                setClosingBoxReturns(initReturns);
                                setClosingBoxTarget(box);
                              }}
                              className="bg-[#0F172A] hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 mr-auto"
                            >
                              <CheckCircle className="w-3.5 h-3.5" /> סגור חשבון והחזר יתרה למחסן
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* ==================== 5. SUPPLIERS & DISTRIBUTION ==================== */}
        {activeTab === 'suppliers' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl shadow-xs ring-1 ring-slate-200/70 flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3.5">
              <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={supplierSearch}
                    onChange={e => setSupplierSearch(e.target.value)}
                    placeholder="חפש ספק, חנות או איש קשר..."
                    className="w-full pr-10 pl-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50/80 focus:bg-white focus:ring-2 focus:ring-indigo-500/30 text-sm outline-none transition-all"
                  />
                </div>
                <select
                  value={supplierSort}
                  onChange={e => setSupplierSort(e.target.value)}
                  className="p-2.5 border border-slate-200 rounded-xl bg-slate-50/80 text-sm outline-none font-medium text-slate-700"
                >
                  <option value="alphabetical">מיון: אלף-בית</option>
                  <option value="date">מיון: עודכן לאחרונה</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleAskAiAssistant('נתח חובות וגבייה מספקים')}
                  className="bg-rose-50 hover:bg-rose-100 text-[#D91A2A] ring-1 ring-rose-200/80 px-3.5 py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <Sparkles className="w-4 h-4" /> נתח חובות וגבייה מספקים
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCalcItems([{ bookId: inventoryList[0]?.id || '', quantity: 10, customPrice: '' }]);
                    setCalcDiscountPct(0);
                    setIsPurchaseCalcOpen(true);
                  }}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-900 ring-1 ring-amber-200/80 px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <Calculator className="w-4 h-4 text-amber-600" /> מחשבון קניית ספרים
                </button>
                {userRole === 'admin' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setRawOrderMessage('');
                        setParsedSupplierName(suppliersList[0]?.name || '');
                        setParsedItems([]);
                        setParsedDeductWarehouse(true);
                        setParsedMarkAsPaid(true);
                        setIsParseOrderModalOpen(true);
                      }}
                      className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/80 px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                    >
                      <FileCheck className="w-4 h-4 text-emerald-600" /> הזמנה מהודעת ספק
                    </button>
                    <button
                      onClick={() => { setEditingSupplier(null); setSupplierForm(emptySupplierForm); setIsSupplierModalOpen(true); }}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-600/20 transition-all"
                    >
                      <Plus className="w-4 h-4" /> הוסף ספק / חנות
                    </button>
                  </>
                )}
              </div>
            </div>

            {sortedSuppliers.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-14 text-center space-y-3">
                <Truck className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-700">עדיין לא הוגדרו ספקים או חנויות</h4>
                <p className="text-sm text-slate-500">לחץ על "הוסף ספק / חנות" כדי להתחיל לנהל הזמנות, מלאי בקונסיגנציה וגבייה.</p>
              </div>
            ) : (() => {
              const inspectedSupplier = sortedSuppliers.find(s => s.id === selectedInspectorSupplierId) || null;
              const inspHeld = inspectedSupplier ? getSupplierInventoryItems(inspectedSupplier.name) : [];
              const inspDebt = inspectedSupplier ? getSupplierOpenDebt(inspectedSupplier.name) : 0;
              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <div className={`${inspectedSupplier ? 'lg:col-span-7 grid grid-cols-1 md:grid-cols-2' : 'lg:col-span-12 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3'} gap-5`}>
                    {sortedSuppliers.map(supplier => {
                      const heldItems = getSupplierInventoryItems(supplier.name);
                      const totalHeld = heldItems.reduce((s, i) => s + i.amount, 0);
                      const openDebt = getSupplierOpenDebt(supplier.name);
                      const lastSupplierOrder = supplierLogs
                        .filter(l => (l.supplierName || '').trim() === (supplier.name || '').trim() && l.type === 'order')
                        .sort((a, b) => Number(b.timestamp || 0) - Number(a.timestamp || 0))[0];
                      const daysSinceLastOrder = lastSupplierOrder
                        ? Math.floor((Date.now() - Number(lastSupplierOrder.timestamp || Date.now())) / (24 * 60 * 60 * 1000))
                        : null;
                      const isSel = inspectedSupplier?.id === supplier.id;

                      return (
                        <div
                          key={supplier.id}
                          onClick={() => setSelectedInspectorSupplierId(isSel ? null : supplier.id)}
                          className={`bg-white rounded-2xl cursor-pointer transition-all p-5 flex flex-col justify-between gap-4 ${
                            isSel ? 'ring-2 ring-[#3D4A26] shadow-md' : 'shadow-xs ring-1 ring-slate-200/70 hover:shadow-md'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 font-extrabold text-sm flex items-center justify-center shrink-0 ring-1 ring-slate-200/80">
                                  {(supplier.name || 'ס').charAt(0)}
                                </div>
                                <div>
                                  <h3 className="font-extrabold text-slate-900 text-base leading-tight">{supplier.name}</h3>
                                  {supplier.contact && <p className="text-xs text-slate-500 mt-0.5">איש קשר: {supplier.contact}</p>}
                                  {daysSinceLastOrder !== null && daysSinceLastOrder >= 45 && (
                                    <span className="inline-block mt-1 text-[10px] font-extrabold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                                      הזמנה לפני {daysSinceLastOrder} יום
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 pt-1 tabular-nums">
                              <div className="bg-indigo-50/70 ring-1 ring-indigo-100 p-2.5 rounded-xl text-center">
                                <p className="text-[11px] text-indigo-700 font-semibold">מלאי אצל הספק</p>
                                <p className="text-base font-extrabold text-indigo-900 mt-0.5">{totalHeld.toLocaleString()}</p>
                              </div>
                              <div className={`p-2.5 rounded-xl text-center ring-1 ${openDebt > 0 ? 'bg-rose-50/80 ring-rose-200/80' : 'bg-emerald-50/80 ring-emerald-200/80'}`}>
                                <p className={`text-[11px] font-semibold ${openDebt > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>חוב פתוח</p>
                                <p className={`text-base font-extrabold mt-0.5 ${openDebt > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>₪{openDebt.toLocaleString()}</p>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100" onClick={e => e.stopPropagation()}>
                            <button onClick={() => openEditSupplierStockModal(supplier)} className="bg-slate-100 hover:bg-slate-200/80 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1">
                              <Package className="w-3.5 h-3.5" /> מלאי
                            </button>
                            <button onClick={() => { setSelectedSupplierForHistory(supplier); setIsSupplierHistoryModalOpen(true); }} className="bg-slate-100 hover:bg-slate-200/80 text-slate-700 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1">
                              <History className="w-3.5 h-3.5" /> גבייה
                            </button>
                            {userRole === 'admin' && (
                              <>
                                <button onClick={() => openSupplierOrderModal(supplier)} className="bg-[#3D4A26] hover:bg-[#4E5E31] text-white py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1">
                                  <Send className="w-3.5 h-3.5" /> הזמנה
                                </button>
                                <button onClick={() => openConsignmentModal(supplier)} className="bg-amber-50 hover:bg-amber-100 text-amber-900 ring-1 ring-amber-200/80 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1">
                                  <ArrowLeftRight className="w-3.5 h-3.5" /> קונסיגנציה
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Sticky Glass Supplier Ledger Inspector Panel */}
                  {inspectedSupplier && (
                    <div className="lg:col-span-5 glass-panel bg-white/92 border border-slate-200/80 rounded-3xl p-5 shadow-xl sticky top-24 space-y-4 tabular-nums">
                      <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[10px] font-mono font-bold text-[#3D4A26] uppercase">Supplier Inspector</span>
                          <h3 className="font-editorial text-xl font-extrabold text-slate-900">{inspectedSupplier.name}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">{[inspectedSupplier.contact, inspectedSupplier.phone, inspectedSupplier.address].filter(Boolean).join(' · ') || 'כרטיס ספק / חנות'}</p>
                        </div>
                        <button type="button" onClick={() => setSelectedInspectorSupplierId(null)} className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500"><X className="w-4 h-4" /></button>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 text-center text-xs">
                        <div className="bg-[#F6F5F2] p-3 rounded-xl">
                          <span className="text-slate-500 block">ספרים בקונסיגנציה</span>
                          <strong className="text-xl font-mono font-black text-slate-900">{inspHeld.reduce((s, i) => s + i.amount, 0).toLocaleString()}</strong>
                        </div>
                        <div className={`p-3 rounded-xl ${inspDebt > 0 ? 'bg-rose-50' : 'bg-emerald-50'}`}>
                          <span className="text-slate-600 block">יתרת חוב פתוחה</span>
                          <strong className={`text-xl font-mono font-black ${inspDebt > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>₪{inspDebt.toLocaleString()}</strong>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <span className="font-extrabold text-slate-700 block">פירוט מלאי מוחזק בחנות:</span>
                        {inspHeld.length === 0 ? (
                          <p className="text-slate-400">אין ספרים רשומים אצל ספק זה.</p>
                        ) : (
                          <div className="max-h-44 overflow-y-auto space-y-1">
                            {inspHeld.map(it => (
                              <div key={it.bookId} className="flex justify-between p-2 bg-slate-50 rounded-xl">
                                <span className="font-bold text-slate-800">{it.title}</span>
                                <span className="font-mono font-bold text-[#3D4A26]">{it.amount} יח׳</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                        <button
                          type="button"
                          onClick={() => { setSupplierStatementMonth('ALL'); setSupplierStatementTarget(inspectedSupplier); }}
                          className="bg-[#0F172A] hover:bg-slate-800 text-white py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
                        >
                          <FileText className="w-3.5 h-3.5" /> דף חשבון חודשי
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSendSupplierQuickOrderTemplate(inspectedSupplier)}
                          className="bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" /> טופס הזמנה בוואטסאפ
                        </button>
                        {inspDebt > 0 && inspectedSupplier.phone && (
                          <button
                            type="button"
                            onClick={() => handleSendDebtWhatsAppReminder(inspectedSupplier)}
                            className="col-span-2 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> שלח תזכורת גבייה בוואטסאפ
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* ==================== 6. PRODUCTION KANBAN ==================== */}
        {activeTab === 'production' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl shadow-xs ring-1 ring-slate-200/70 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><KanbanSquare className="w-5 h-5" /></span>
                  מעקב הפקת ספרים
                </h2>
                <p className="text-xs text-slate-500 mt-1">לחץ על כל ספר לניהול שלבים, הוצאות הפקה, מחיקה או העברה למלאי</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setIsDedicationsModalOpen(true)}
                  className="bg-rose-50 hover:bg-rose-100 text-[#B91C1C] ring-1 ring-rose-200 px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-colors"
                >
                  <Heart className="w-4 h-4" /> יעדי גיוס והקדשות ({dedicationsList.length})
                </button>
                <button
                  onClick={() => { setBreakEvenForm({ bookTitle: '', totalCost: 15000, printRun: 1000, sellPrice: 60 }); setIsBreakEvenModalOpen(true); }}
                  className="bg-amber-50 hover:bg-amber-100 text-amber-900 ring-1 ring-amber-200/80 px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-colors"
                >
                  <Calculator className="w-4 h-4" /> מחשבון נקודת איזון
                </button>
                {userRole === 'admin' && (
                  <button onClick={() => setIsAddTaskModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-1.5 shadow-sm shadow-indigo-600/20 transition-all">
                    <Plus className="w-4 h-4" /> פרויקט ספר חדש
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
              {KANBAN_COLUMNS.map(col => {
                const colTasks = tasksList.filter(t => (t.status || 'planned') === col.id);
                return (
                  <div key={col.id} className={`rounded-2xl p-3.5 border min-h-[340px] ${col.color}`}>
                    <div className="flex justify-between items-center mb-3.5 px-1">
                      <h3 className="font-extrabold text-slate-800 text-sm">{col.title}</h3>
                      <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${col.badge}`}>{colTasks.length}</span>
                    </div>
                    <div className="space-y-2.5">
                      {colTasks.map(task => {
                        const totalExp = (task.invoices || []).reduce((s, i) => s + Number(i.amount || 0), 0);
                        return (
                          <div
                            key={task.id}
                            onClick={() => setSelectedTask(task)}
                            className="bg-white p-3.5 rounded-xl shadow-xs ring-1 ring-slate-200/80 hover:ring-indigo-400 hover:shadow-md cursor-pointer transition-all space-y-2"
                          >
                            <div className="flex justify-between items-start gap-2">
                              <h4 className="font-bold text-slate-900 text-sm leading-snug">{task.title}</h4>
                              {userRole === 'admin' && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleDeleteTask(task); }}
                                  className="text-slate-300 hover:text-rose-500 p-0.5 transition-colors"
                                  title="מחק פרויקט"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            {task.author && <p className="text-xs text-slate-500">{task.author}</p>}
                            <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-[11px]">
                              <span className="bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded-md">₪{totalExp.toLocaleString()}</span>
                              {task.addedToInventory && <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold">במלאי ✓</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 7. PRINT QUOTES COMPARISON ==================== */}
        {activeTab === 'print_quotes' && (() => {
          const uniqueProjects = Array.from(new Set(printQuotes.map(q => q.projectTitle))).sort((a, b) => a.localeCompare(b, 'he'));
          const filteredQuotes = (selectedQuoteProject === 'ALL'
            ? printQuotes
            : printQuotes.filter(q => q.projectTitle === selectedQuoteProject)
          ).slice().sort((a, b) => (a.effectivePrice || a.totalPrice) - (b.effectivePrice || b.totalPrice));

          const cheapestQuote = filteredQuotes[0] || null;
          const mostExpensiveQuote = filteredQuotes.length > 0 ? filteredQuotes[filteredQuotes.length - 1] : null;
          const cheapestPerCopyQuote = filteredQuotes.length > 0
            ? filteredQuotes.reduce((min, q) => ((q.costPerCopy || 999999) < (min.costPerCopy || 999999) ? q : min), filteredQuotes[0])
            : null;
          const fastestQuote = filteredQuotes.filter(q => Number(q.deliveryDays) > 0).length > 0
            ? filteredQuotes.filter(q => Number(q.deliveryDays) > 0).reduce((min, q) => (Number(q.deliveryDays) < Number(min.deliveryDays) ? q : min))
            : null;

          const minEffectivePrice = cheapestQuote ? Number(cheapestQuote.effectivePrice || cheapestQuote.totalPrice) : 0;
          const maxEffectivePrice = mostExpensiveQuote ? Number(mostExpensiveQuote.effectivePrice || mostExpensiveQuote.totalPrice) : 0;
          const potentialSavings = Math.max(0, maxEffectivePrice - minEffectivePrice);
          const savingsPct = maxEffectivePrice > 0 ? Math.round((potentialSavings / maxEffectivePrice) * 100) : 0;

          return (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl shadow-xs ring-1 ring-slate-200/70 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><Scale className="w-5 h-5" /></span>
                    השוואת הצעות מחיר מבתי דפוס
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">שמור מסמכי הצעות מחיר והשווה בקלות עלות כוללת, עלות לעותק וזמני אספקה</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <select value={selectedQuoteProject} onChange={e => setSelectedQuoteProject(e.target.value)} className="p-2.5 border border-slate-200 rounded-xl bg-slate-50/80 text-sm outline-none min-w-[200px] font-medium">
                    <option value="ALL">כל הפרויקטים ({printQuotes.length})</option>
                    {uniqueProjects.map(p => <option key={p} value={p}>{p} ({printQuotes.filter(q => q.projectTitle === p).length})</option>)}
                  </select>
                  {userRole === 'admin' && (
                    <button onClick={() => setIsAddQuoteModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm shadow-indigo-600/20 transition-all">
                      <Plus className="w-4 h-4" /> העלה הצעת דפוס חדשה
                    </button>
                  )}
                </div>
              </div>

              {filteredQuotes.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-4 rounded-2xl shadow-xs ring-1 ring-emerald-200/80">
                    <div className="flex justify-between items-center text-emerald-700 text-xs font-bold"><span>ההצעה הזולה ביותר</span><div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center"><Award className="w-4 h-4" /></div></div>
                    <p className="text-2xl font-extrabold text-emerald-900 mt-1">₪{minEffectivePrice.toLocaleString()}</p>
                    <p className="text-xs text-emerald-700 mt-1 truncate">{cheapestQuote?.printerName}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl shadow-xs ring-1 ring-indigo-200/80">
                    <div className="flex justify-between items-center text-indigo-700 text-xs font-bold"><span>עלות נמוכה לעותק</span><div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center"><DollarSign className="w-4 h-4" /></div></div>
                    <p className="text-2xl font-extrabold text-indigo-900 mt-1">₪{Number(cheapestPerCopyQuote?.costPerCopy || 0).toFixed(2)}</p>
                    <p className="text-xs text-indigo-700 mt-1 truncate">{cheapestPerCopyQuote?.printerName}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl shadow-xs ring-1 ring-amber-200/80">
                    <div className="flex justify-between items-center text-amber-800 text-xs font-bold"><span>פער מחירים (חיסכון)</span><div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center"><TrendingUp className="w-4 h-4" /></div></div>
                    <p className="text-2xl font-extrabold text-amber-900 mt-1">₪{potentialSavings.toLocaleString()}</p>
                    <p className="text-xs text-amber-700 mt-1">{filteredQuotes.length > 1 ? `חיסכון של ${savingsPct}%` : 'הוסף הצעה נוספת'}</p>
                  </div>
                  <div className="bg-white p-4 rounded-2xl shadow-xs ring-1 ring-slate-200/80">
                    <div className="flex justify-between items-center text-slate-600 text-xs font-bold"><span>אספקה מהירה</span><div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center"><Clock className="w-4 h-4" /></div></div>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">{fastestQuote ? `${fastestQuote.deliveryDays} ימים` : 'לא הוזן'}</p>
                    <p className="text-xs text-slate-500 mt-1 truncate">{fastestQuote?.printerName || ''}</p>
                  </div>
                </div>
              )}

              {filteredQuotes.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-14 text-center space-y-2">
                  <Scale className="w-12 h-12 text-slate-300 mx-auto" />
                  <p className="font-bold text-slate-700">עדיין לא הועלו הצעות מחיר מדפוסים</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-xs ring-1 ring-slate-200/70 overflow-x-auto">
                  <table className="w-full text-right text-sm min-w-[900px]">
                    <thead className="bg-slate-50/90 text-slate-500 border-b border-slate-200/80 text-xs uppercase">
                      <tr>
                        <th className="p-4 font-bold">בית הדפוס / ספר</th>
                        <th className="p-4 font-bold text-center">כמות</th>
                        <th className="p-4 font-bold text-center">מחיר כולל מע"מ</th>
                        <th className="p-4 font-bold text-center">עלות לעותק</th>
                        <th className="p-4 font-bold text-center">פער מהזול</th>
                        <th className="p-4 font-bold">מפרט</th>
                        <th className="p-4 font-bold text-center">מסמך</th>
                        <th className="p-4 font-bold text-center">פעולות</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredQuotes.map(quote => {
                        const effPrice = Number(quote.effectivePrice || quote.totalPrice);
                        const diff = effPrice - minEffectivePrice;
                        const diffPct = minEffectivePrice > 0 ? Math.round((diff / minEffectivePrice) * 100) : 0;
                        const isBest = filteredQuotes.length > 1 && diff === 0;
                        return (
                          <tr key={quote.id} className={isBest ? 'bg-emerald-50/35' : 'hover:bg-slate-50/70'}>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900">{quote.printerName}</span>
                                {isBest && <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full">הכי משתלם</span>}
                              </div>
                              <div className="text-xs text-indigo-600 mt-0.5">{quote.projectTitle}</div>
                            </td>
                            <td className="p-4 text-center font-bold">{Number(quote.copies).toLocaleString()}</td>
                            <td className="p-4 text-center font-extrabold text-slate-900">₪{effPrice.toLocaleString()}</td>
                            <td className="p-4 text-center"><span className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-lg">₪{Number(quote.costPerCopy || 0).toFixed(2)}</span></td>
                            <td className="p-4 text-center">
                              {diff === 0 ? <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg">הזול ביותר</span> : <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg">+₪{diff.toLocaleString()} (+{diffPct}%)</span>}
                            </td>
                            <td className="p-4 text-xs text-slate-600">
                              {[quote.coverType, quote.paperType, quote.pages ? `${quote.pages} עמ'` : '', quote.deliveryDays ? `${quote.deliveryDays} ימים` : ''].filter(Boolean).join(' · ')}
                              {quote.notes && <p className="text-slate-400 mt-0.5">{quote.notes}</p>}
                            </td>
                            <td className="p-4 text-center">
                              {quote.fileData ? (
                                <button onClick={() => setPreviewQuoteDoc(quote)} className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 transition-colors"><Eye className="w-3.5 h-3.5" /> צפה</button>
                              ) : <span className="text-xs text-slate-400">—</span>}
                            </td>
                            <td className="p-4 text-center">
                              <div className="flex justify-center gap-1">
                                <button onClick={() => { setBreakEvenForm({ bookTitle: `${quote.projectTitle} (${quote.printerName})`, totalCost: effPrice, printRun: Number(quote.copies || 1000), sellPrice: 60 }); setIsBreakEvenModalOpen(true); }} className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl transition-colors" title="נקודת איזון"><Calculator className="w-4 h-4" /></button>
                                {userRole === 'admin' && <button onClick={() => handleDeletePrintQuote(quote)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"><Trash2 className="w-4 h-4" /></button>}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })()}

        {/* ==================== 8. MARKETING & PR ==================== */}
        {activeTab === 'marketing' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="lg:col-span-2 bg-gradient-to-l from-[#1C2414] via-[#2D381E] to-[#3F4E29] text-white p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-editorial text-lg font-extrabold text-amber-50 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-amber-300" /> מחולל קישור תשלום מהיר להזמנה טלפונית / בוגרים
                </h3>
                <p className="text-xs text-stone-200/85 mt-0.5">הרכב סל ספרים, החל הנחת בוגר מותאמת אישית ושלח הודעת וואטסאפ עם פירוט וקישורי סליקה ישירים</p>
              </div>
              <button
                type="button"
                onClick={() => setIsQuickPayLinkOpen(true)}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shrink-0"
              >
                <Send className="w-4 h-4" /> פתח מחולל קישור תשלום מהיר
              </button>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><Megaphone className="w-4 h-4" /></span>
                  קמפיינים ופרסום
                </h3>
                {userRole === 'admin' && campaignsList.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetAllCampaigns}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 ring-1 ring-rose-200 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> אפס קמפיינים
                  </button>
                )}
              </div>
              {userRole === 'admin' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newCampaignForm.name.trim()) return;
                    const obj = { ...newCampaignForm, budget: Number(newCampaignForm.budget || 0), spent: Number(newCampaignForm.spent || 0), id: Date.now().toString() };
                    setCampaignsList(prev => [obj, ...prev]);
                    if (db && dbConnected) { try { await addDoc(getCollRef('campaigns'), obj); } catch {} }
                    setNewCampaignForm({ name: '', budget: '', spent: '', channel: 'וואטסאפ / בוגרים' });
                    showToast('הקמפיין נוסף בהצלחה!', 'success');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50/90 p-3.5 rounded-2xl ring-1 ring-slate-200/70"
                >
                  <input required placeholder="שם הקמפיין *" value={newCampaignForm.name} onChange={e => setNewCampaignForm({ ...newCampaignForm, name: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white sm:col-span-2" />
                  <input type="number" min="0" placeholder="תקציב (₪)" value={newCampaignForm.budget} onChange={e => setNewCampaignForm({ ...newCampaignForm, budget: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" dir="ltr" />
                  <input type="number" min="0" placeholder="הוצאה בפועל (₪)" value={newCampaignForm.spent} onChange={e => setNewCampaignForm({ ...newCampaignForm, spent: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" dir="ltr" />
                  <input placeholder="ערוץ פרסום" value={newCampaignForm.channel} onChange={e => setNewCampaignForm({ ...newCampaignForm, channel: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" />
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-xl text-xs font-bold">+ הוסף קמפיין</button>
                </form>
              )}
              <div className="space-y-2.5">
                {campaignsList.length === 0 ? (
                  <p className="text-center text-slate-400 text-xs py-6">עדיין לא הוגדרו קמפיינים.</p>
                ) : campaignsList.map(c => {
                  const pct = Number(c.budget) > 0 ? Math.min(100, Math.round((Number(c.spent || 0) / Number(c.budget)) * 100)) : 0;
                  return (
                    <div key={c.id} className="p-3.5 bg-slate-50/90 rounded-xl ring-1 ring-slate-200/70 space-y-2">
                      <div className="flex justify-between items-center text-sm gap-2">
                        <span className="font-bold text-slate-800">{c.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500">{c.channel}</span>
                          {userRole === 'admin' && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCampaign(c)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded-lg"
                              title="מחק קמפיין"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>נוצל: ₪{Number(c.spent || 0).toLocaleString()}</span>
                        <span>תקציב: ₪{Number(c.budget || 0).toLocaleString()} ({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center"><FileText className="w-4 h-4" /></span>
                  עותקי ביקורת ויח"צ
                </h3>
                {userRole === 'admin' && prCopies.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetAllPrCopies}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 ring-1 ring-rose-200 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> אפס יח"צ
                  </button>
                )}
              </div>
              {userRole === 'admin' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newPrForm.bookTitle.trim() || !newPrForm.recipient.trim()) return;
                    const obj = { ...newPrForm, date: new Date().toLocaleDateString('he-IL'), id: Date.now().toString() };
                    setPrCopies(prev => [obj, ...prev]);
                    if (db && dbConnected) { try { await addDoc(getCollRef('pr_copies'), obj); } catch {} }
                    setNewPrForm({ bookTitle: '', recipient: '', role: 'מבקר / עיתונאי' });
                    showToast('עותק ביקורת תועד בהצלחה!', 'success');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50/90 p-3.5 rounded-2xl ring-1 ring-slate-200/70"
                >
                  <input required placeholder="שם הספר *" value={newPrForm.bookTitle} onChange={e => setNewPrForm({ ...newPrForm, bookTitle: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white sm:col-span-2" />
                  <input required placeholder="שם המקבל *" value={newPrForm.recipient} onChange={e => setNewPrForm({ ...newPrForm, recipient: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" />
                  <input placeholder="תפקיד / גוף תקשורת" value={newPrForm.role} onChange={e => setNewPrForm({ ...newPrForm, role: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" />
                  <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white py-2.5 px-4 rounded-xl text-xs font-bold sm:col-span-2">+ תעד שליחת עותק יח"צ</button>
                </form>
              )}
              <div className="space-y-2">
                {prCopies.length === 0 ? (
                  <p className="text-center text-slate-400 text-xs py-6">עדיין לא תועדו עותקי ביקורת.</p>
                ) : prCopies.map(pr => (
                  <div key={pr.id} className="p-3.5 bg-slate-50/90 rounded-xl ring-1 ring-slate-200/70 flex justify-between items-center text-xs gap-2">
                    <div>
                      <p className="font-bold text-slate-800">{pr.bookTitle}</p>
                      <p className="text-slate-500 mt-0.5">{pr.recipient} · {pr.role}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-slate-400">{pr.date}</span>
                      {userRole === 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleDeletePrCopy(pr)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded-lg"
                          title="מחק רשומה"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* מחולל הודעת השקה מותאמת אישית לבוגרים ותורמים */}
            <div className="bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4 lg:col-span-2">
              {(() => {
                const selectedLaunchBook = inventoryList.find(b => b.id === launchBookId) || inventoryList[0];
                const launchBookPrice = selectedLaunchBook ? (getEffectiveBookPrices(selectedLaunchBook).yeshiva || getEffectiveBookPrices(selectedLaunchBook).general) : 0;
                const allTags = Array.from(new Set([
                  ...CUSTOMER_INTEREST_TAGS,
                  ...customersList.flatMap(c => Array.isArray(c.interestTags) ? c.interestTags : [])
                ]));
                const filteredAudience = customersList.filter(c => {
                  const catOk = launchCatFilter === 'ALL' || c.category === launchCatFilter;
                  const tags = Array.isArray(c.interestTags) ? c.interestTags : [];
                  const tagOk = launchTagFilter === 'ALL' || tags.includes(launchTagFilter);
                  return catOk && tagOk;
                });

                const buildPersonalLaunchMsg = (cust) => {
                  const firstName = (cust.name || '').trim().split(/\s+/)[0] || 'חבר יקר';
                  const bookTitle = selectedLaunchBook?.title || 'ספר חדש מבית המדרש';
                  const extra = launchCustomNote.trim() ? `\n${launchCustomNote.trim()}\n` : '';
                  return (
                    `שלום ${firstName} היקר! 📚\n` +
                    `שמחים לעדכן אותך בהוצאת ספר חדש מבית מדרשנו — הוצאת ישיבת ירוחם:\n` +
                    `*"${bookTitle}"*${launchBookPrice > 0 ? ` (מחיר מיוחד לבוגרים ותלמידים: ₪${launchBookPrice})` : ''}\n` +
                    `${extra}\n` +
                    `נשמח לשמור לך עותק או לשלוח עד הבית!\n` +
                    `לרכישה מהירה באשראי/ביט: ${paymentLinks.creditBit || DEFAULT_CREDIT_BIT_LINK}`
                  );
                };

                return (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><Sparkles className="w-4 h-4" /></span>
                          מחולל הודעת השקה מותאמת אישית
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">סנן בוגרים ותורמים לפי תגיות תחומי עניין ושלח הזמנה אישית בשמם הפרטי בוואטסאפ</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsCustomersModalOpen(true)}
                        className="bg-sky-50 hover:bg-sky-100 text-sky-800 ring-1 ring-sky-200 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 self-start"
                      >
                        <Users className="w-3.5 h-3.5" /> ניהול אנשי קשר ותגיות ({customersList.length})
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50/90 p-4 rounded-2xl ring-1 ring-slate-200/70">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">בחר ספר להשקה</label>
                        <select
                          value={selectedLaunchBook?.id || ''}
                          onChange={e => setLaunchBookId(e.target.value)}
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold"
                        >
                          {inventoryList.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">סינון לפי תגית עניין</label>
                        <select
                          value={launchTagFilter}
                          onChange={e => setLaunchTagFilter(e.target.value)}
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold"
                        >
                          <option value="ALL">כל תגיות העניין</option>
                          {allTags.map(t => <option key={t} value={t}>#{t}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">סינון לפי קטגוריה</label>
                        <select
                          value={launchCatFilter}
                          onChange={e => setLaunchCatFilter(e.target.value)}
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold"
                        >
                          <option value="ALL">כל הקטגוריות</option>
                          <option value="בוגר ישיבה">בוגר ישיבה</option>
                          <option value="תלמיד">תלמיד</option>
                          <option value="ידיד / תורם">ידיד / תורם</option>
                          <option value="מוסד / ישיבה">מוסד / ישיבה</option>
                        </select>
                      </div>
                      <div className="md:col-span-3">
                        <label className="block text-xs font-bold text-slate-600 mb-1">שורת מבצע / פתיח אישי נוסף (אופציונלי)</label>
                        <input
                          type="text"
                          value={launchCustomNote}
                          onChange={e => setLaunchCustomNote(e.target.value)}
                          placeholder="למשל: משלוח חינם בהזמנה עד מוצ״ש הקרוב..."
                          className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-white"
                        />
                      </div>
                    </div>

                    {filteredAudience.length === 0 ? (
                      <div className="text-center py-8 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200 space-y-2">
                        <p className="text-xs font-bold text-slate-500">לא נמצאו אנשי קשר התואמים לסינון הנבחר.</p>
                        <p className="text-[11px] text-slate-400">הוסף בוגרים ותורמים עם תגיות עניין דרך כפתור "ניהול אנשי קשר ותגיות" למעלה.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pl-1">
                        {filteredAudience.map(cust => {
                          const phone = formatWhatsAppPhone(cust.phone);
                          const msg = buildPersonalLaunchMsg(cust);
                          const waHref = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;
                          return (
                            <div key={cust.id} className="p-3.5 bg-slate-50/90 rounded-2xl ring-1 ring-slate-200/70 flex flex-col justify-between gap-2.5 text-xs">
                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-extrabold text-slate-900 text-sm">{cust.name}</span>
                                  <span className="bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full text-[10px] font-bold">{cust.category}</span>
                                </div>
                                {cust.phone && <p className="text-slate-500 mt-0.5" dir="ltr">{cust.phone}</p>}
                                {(cust.interestTags || []).length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1.5">
                                    {cust.interestTags.map(tag => (
                                      <span key={tag} className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full text-[10px] font-bold">#{tag}</span>
                                    ))}
                                  </div>
                                )}
                                <p className="text-[11px] text-slate-500 bg-white p-2 rounded-xl border border-slate-100 mt-2 line-clamp-2 whitespace-pre-line">{msg}</p>
                              </div>
                              <a
                                href={waHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-xs"
                              >
                                <MessageCircle className="w-3.5 h-3.5" /> שלח הודעת השקה ל{(cust.name || '').trim().split(/\s+/)[0]}
                              </a>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* ==================== 8B. ANNUAL BOOK CLUB SUBSCRIBERS ==================== */}
        {activeTab === 'subscribers' && (() => {
          const activeSubs = subscribersList.filter(s => s.status === 'active');
          const pausedSubs = subscribersList.filter(s => s.status !== 'active');
          const monthlyRecurring = activeSubs.reduce((sum, s) => sum + Number(s.monthlyAmount || 0), 0);
          const selectedDispatchBook = inventoryList.find(b => b.id === dispatchBookId) || inventoryList[0];

          return (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl shadow-xs ring-1 ring-slate-200/70 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-500">מנויים פעילים</p>
                    <p className="text-3xl font-black text-emerald-700 mt-1">{activeSubs.length}</p>
                  </div>
                  <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><CheckCircle className="w-6 h-6" /></span>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-xs ring-1 ring-slate-200/70 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-500">מנויים מושהים</p>
                    <p className="text-3xl font-black text-amber-700 mt-1">{pausedSubs.length}</p>
                  </div>
                  <span className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center"><Clock className="w-6 h-6" /></span>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-xs ring-1 ring-slate-200/70 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-500">הכנסה חודשית קבועה משוערת</p>
                    <p className="text-3xl font-black text-indigo-700 mt-1">₪{monthlyRecurring.toLocaleString()}</p>
                  </div>
                  <span className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><Wallet className="w-6 h-6" /></span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
                  <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><BookMarked className="w-4 h-4" /></span>
                    מועדון המנויים השנתי לבוגרים ({subscribersList.length})
                  </h3>

                  {userRole === 'admin' && (
                    <form onSubmit={handleSaveSubscriber} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50/90 p-4 rounded-2xl ring-1 ring-slate-200/70">
                      <input required placeholder="שם המנוי *" value={subscriberForm.name} onChange={e => setSubscriberForm({ ...subscriberForm, name: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" />
                      <input placeholder="טלפון לוואטסאפ" value={subscriberForm.phone} onChange={e => setSubscriberForm({ ...subscriberForm, phone: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" dir="ltr" />
                      <input placeholder="כתובת למשלוח ספרים *" value={subscriberForm.address} onChange={e => setSubscriberForm({ ...subscriberForm, address: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white sm:col-span-2" />
                      <select value={subscriberForm.planType} onChange={e => setSubscriberForm({ ...subscriberForm, planType: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold">
                        <option value="מנוי שנתי — כל ספר חדש">מנוי שנתי — כל ספר חדש</option>
                        <option value="מנוי חודשי — תומך הוצאה">מנוי חודשי — תומך הוצאה</option>
                        <option value="מנוי סטים והוצאות מיוחדות">מנוי סטים והוצאות מיוחדות</option>
                      </select>
                      <div className="flex gap-2">
                        <input type="number" min="0" placeholder="סכום חודשי (₪)" value={subscriberForm.monthlyAmount} onChange={e => setSubscriberForm({ ...subscriberForm, monthlyAmount: e.target.value })} className="w-1/2 p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold" dir="ltr" />
                        <select value={subscriberForm.status} onChange={e => setSubscriberForm({ ...subscriberForm, status: e.target.value })} className="w-1/2 p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold">
                          <option value="active">פעיל</option>
                          <option value="paused">מושהה</option>
                        </select>
                      </div>
                      <input placeholder="הערות (אופציונלי)" value={subscriberForm.notes} onChange={e => setSubscriberForm({ ...subscriberForm, notes: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white sm:col-span-2" />
                      <div className="sm:col-span-2 flex gap-2">
                        <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-xl text-xs font-bold">
                          {editingSubscriber ? 'שמור עדכון מנוי' : '+ הוסף מנוי למועדון'}
                        </button>
                        {editingSubscriber && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSubscriber(null);
                              setSubscriberForm({ name: '', phone: '', address: '', planType: 'מנוי שנתי — כל ספר חדש', monthlyAmount: 50, status: 'active', notes: '' });
                            }}
                            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-200 text-slate-700"
                          >
                            ביטול
                          </button>
                        )}
                      </div>
                    </form>
                  )}

                  <div className="space-y-2.5">
                    {subscribersList.length === 0 ? (
                      <p className="text-center text-slate-400 text-xs py-8">עדיין לא נרשמו מנויים במועדון.</p>
                    ) : subscribersList.map(sub => (
                      <div key={sub.id} className="p-4 bg-slate-50/90 rounded-2xl ring-1 ring-slate-200/70 flex flex-wrap justify-between items-center gap-3 text-xs">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-extrabold text-slate-900 text-sm">{sub.name}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${sub.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                              {sub.status === 'active' ? 'פעיל' : 'מושהה'}
                            </span>
                            <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full text-[10px] font-bold">{sub.planType}</span>
                            <span className="font-bold text-slate-700">₪{Number(sub.monthlyAmount || 0).toLocaleString()}/חודש</span>
                          </div>
                          <p className="text-slate-600">{[sub.phone, sub.address].filter(Boolean).join(' · ') || 'ללא טלפון או כתובת'}</p>
                          {sub.notes && <p className="text-slate-400">{sub.notes}</p>}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPrintDoc({
                              type: 'packing_slip',
                              docTitle: 'מדבקת משלוח למנוי',
                              orderId: new Date().toLocaleDateString('he-IL'),
                              date: new Date().toLocaleDateString('he-IL'),
                              recipient: `${sub.name}${sub.phone ? ` | טל׳: ${sub.phone}` : ''}${sub.address ? ` | כתובת: ${sub.address}` : ''}`,
                              items: selectedDispatchBook ? [{ name: selectedDispatchBook.title, quantity: 1 }] : []
                            })}
                            className="bg-white ring-1 ring-slate-200 hover:bg-slate-100 px-2.5 py-1.5 rounded-xl font-bold text-slate-700 flex items-center gap-1"
                          >
                            <MapPin className="w-3.5 h-3.5 text-sky-600" /> מדבקה
                          </button>
                          {userRole === 'admin' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleSubscriberStatus(sub)}
                                className={`px-2.5 py-1.5 rounded-xl font-bold border ${sub.status === 'active' ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'}`}
                              >
                                {sub.status === 'active' ? 'השהה' : 'הפעל'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingSubscriber(sub);
                                  setSubscriberForm({
                                    name: sub.name || '',
                                    phone: sub.phone || '',
                                    address: sub.address || '',
                                    planType: sub.planType || 'מנוי שנתי — כל ספר חדש',
                                    monthlyAmount: sub.monthlyAmount ?? 50,
                                    status: sub.status || 'active',
                                    notes: sub.notes || ''
                                  });
                                }}
                                className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button type="button" onClick={() => handleDeleteSubscriber(sub)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* שיגור ספר חדש למנויים — אימות כתובת בוואטסאפ */}
                <div className="lg:col-span-5 bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                      <Send className="w-4 h-4 text-emerald-600" /> שיגור ספר חדש למנויים (New Book Dispatch)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">בחר ספר חדש שיצא לאור והכן הודעת אימות כתובת מהירה לכל מנוי פעיל לפני המשלוח</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">בחר ספר לשיגור</label>
                    <select
                      value={selectedDispatchBook?.id || ''}
                      onChange={e => { setDispatchBookId(e.target.value); setDispatchSentIds({}); }}
                      className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-slate-50 font-bold"
                    >
                      {inventoryList.map(b => <option key={b.id} value={b.id}>{b.title} (במלאי: {b.publisherStock})</option>)}
                    </select>
                  </div>

                  {activeSubs.length === 0 ? (
                    <p className="text-center text-slate-400 text-xs py-6 bg-slate-50 rounded-2xl">אין מנויים פעילים כרגע.</p>
                  ) : (
                    <div className="space-y-2.5 max-h-[440px] overflow-y-auto pl-1">
                      {activeSubs.map(sub => {
                        const firstName = (sub.name || '').trim().split(/\s+/)[0] || 'חבר יקר';
                        const bookTitle = selectedDispatchBook?.title || 'ספר חדש';
                        const msg =
                          `שלום ${firstName} היקר! 📚\n` +
                          `כחבר במועדון המנויים של הוצאת ישיבת ירוחם, אנו מתכוננים לשלוח אליך את הספר החדש שיצא לאור:\n` +
                          `*"${bookTitle}"*\n\n` +
                          `הכתובת הרשומה אצלנו למשלוח היא:\n` +
                          `📍 ${sub.address || '(לא הוזנה כתובת עדיין)'}\n\n` +
                          `נשמח לאישורך שהכתובת עדכנית כדי שנוכל להוציא את המשלוח!`;
                        const phone = formatWhatsAppPhone(sub.phone);
                        const waHref = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;
                        const isSent = Boolean(dispatchSentIds[sub.id]);

                        return (
                          <div key={sub.id} className={`p-3 rounded-2xl ring-1 text-xs space-y-2 ${isSent ? 'bg-emerald-50/70 ring-emerald-200' : 'bg-slate-50/90 ring-slate-200/70'}`}>
                            <div className="flex justify-between items-center gap-2">
                              <div>
                                <p className="font-extrabold text-slate-900">{sub.name}</p>
                                <p className="text-[11px] text-slate-500">{sub.address || 'ללא כתובת רשומה'}</p>
                              </div>
                              {isSent && <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">✓ נשלח אימות</span>}
                            </div>
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setDispatchSentIds(prev => ({ ...prev, [sub.id]: true }))}
                              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-xs"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> שלח אימות כתובת בוואטסאפ
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* ==================== 9. NOTES ==================== */}
        {activeTab === 'notes' && (
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><StickyNote className="w-5 h-5" /></span>
                לוח פתקים ותזכורות לצוות
              </h2>
              {userRole === 'admin' && (
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    required
                    value={newNoteText}
                    onChange={e => setNewNoteText(e.target.value)}
                    placeholder="כתוב פתק או משימה מהירה לצוות..."
                    className="flex-1 p-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:bg-white outline-none"
                  />
                  <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-xs shrink-0">+ הוסף</button>
                </form>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {notesList.length === 0 ? (
                  <p className="col-span-full text-center text-slate-400 text-sm py-8">אין פתקים שמורים כרגע.</p>
                ) : (
                  [...notesList].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)).map(note => (
                    <div key={note.id} className="bg-amber-50/70 border border-amber-200/80 p-4 rounded-2xl flex flex-col justify-between gap-3">
                      <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">{note.text}</p>
                      <div className="flex justify-between items-center text-[11px] text-slate-500 pt-2 border-t border-amber-200/50">
                        <span>{note.user} · {note.date}</span>
                        {userRole === 'admin' && (
                          <button type="button" onClick={() => handleDeleteNote(note)} className="text-slate-400 hover:text-rose-600 p-1"><Trash2 className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 10. INTEGRATIONS & AUTO-BACKUP ==================== */}
        {activeTab === 'integrations' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
                <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><RefreshCw className="w-5 h-5" /></span>
                  חיבור לחנות WooCommerce (Webhook)
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  כתובת ה-Webhook של המערכת לקבלת הזמנות אוטומטיות מאתר הישיבה והפחתת מלאי בזמן אמת:
                </p>
                <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl ring-1 ring-slate-200">
                  <code className="text-xs font-mono text-indigo-700 flex-1 truncate" dir="ltr">{getWebhookUrl()}</code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(getWebhookUrl());
                      showToast('כתובת ה-Webhook הועתקה!', 'success');
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold shrink-0"
                  >
                    העתק
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handlePingWebhook} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold">בדוק תקינות שרת</button>
                  <button type="button" onClick={handleSendTestOrder} className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-xl text-xs font-bold">צור הזמנת ניסיון</button>
                </div>
                {webhookCheckState.message && (
                  <p className="text-xs font-bold text-slate-700 bg-slate-50 p-3 rounded-xl">{webhookCheckState.message}</p>
                )}
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
                <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><Database className="w-5 h-5" /></span>
                  גיבוי מלא ושחזור נתונים (JSON)
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  הורד קובץ גיבוי מלא של כל הספרים, הספקים, ההזמנות וההיסטוריה למחשב או שחזר מקובץ קיים.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button type="button" onClick={handleExportFullBackup} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs">
                    <Download className="w-4 h-4" /> הורד קובץ גיבוי מלא
                  </button>
                  <button type="button" onClick={handleExportAccountingCSV} className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs">
                    <FileText className="w-4 h-4" /> ייצוא דוח חודשי להנהלת חשבונות (CSV)
                  </button>
                  {userRole === 'admin' && (
                    <label className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-4 h-4" /> שחזר מקובץ גיבוי
                      <input type="file" accept=".json" onChange={handleImportBackupFile} className="hidden" />
                    </label>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><ShieldCheck className="w-5 h-5" /></span>
                    מכונת זמן — גיבוי אוטומטי ונקודות שחזור
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">המערכת שומרת אוטומטית נקודות שחזור מקומיות בדפדפן</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 px-3 py-2 rounded-xl ring-1 ring-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoBackupSettings.enabled}
                      onChange={e => setAutoBackupSettings({ ...autoBackupSettings, enabled: e.target.checked })}
                      className="rounded"
                    />
                    גיבוי אוטומטי פעיל
                  </label>
                  <button type="button" onClick={() => createAutoSnapshot('נקודת שחזור ידנית', false)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold">
                    + צור נקודת שחזור עכשיו
                  </button>
                </div>
              </div>

              {autoSnapshots.length === 0 ? (
                <p className="text-center text-slate-400 text-xs py-6">עדיין לא נוצרו נקודות שחזור.</p>
              ) : (
                <div className="space-y-2">
                  {autoSnapshots.map(snap => (
                    <div key={snap.id} className="p-3.5 bg-slate-50/90 rounded-2xl ring-1 ring-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-bold text-slate-800">{snap.reason} — {snap.dateLabel}</p>
                        <p className="text-slate-500 mt-0.5">{snap.summary?.books || 0} ספרים · {snap.summary?.suppliers || 0} ספקים · {snap.sizeKB}KB</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => handleDownloadSnapshot(snap)} className="bg-white ring-1 ring-slate-200 px-3 py-1.5 rounded-xl font-bold text-slate-700 hover:bg-slate-100">הורד</button>
                        {userRole === 'admin' && (
                          <>
                            <button type="button" onClick={() => handleRestoreSnapshot(snap)} className="bg-indigo-600 text-white px-3 py-1.5 rounded-xl font-bold hover:bg-indigo-700">שחזר</button>
                            <button type="button" onClick={() => handleDeleteSnapshot(snap.id)} className="p-1.5 text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== 11. USERS MANAGEMENT (ADMIN ONLY) ==================== */}
        {activeTab === 'users' && userRole === 'admin' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-xs ring-1 ring-slate-200/70 space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><UserCog className="w-5 h-5" /></span>
                ניהול משתמשים והרשאות צוות
              </h2>
              <form onSubmit={handleAddUser} className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 bg-slate-50/90 p-4 rounded-2xl ring-1 ring-slate-200/70">
                <input required placeholder="שם מלא *" value={newUserForm.name} onChange={e => setNewUserForm({ ...newUserForm, name: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" />
                <input required placeholder="שם משתמש *" value={newUserForm.username} onChange={e => setNewUserForm({ ...newUserForm, username: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" dir="ltr" />
                <input required type="password" placeholder="סיסמה *" value={newUserForm.password} onChange={e => setNewUserForm({ ...newUserForm, password: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" dir="ltr" />
                <input placeholder="טלפון לוואטסאפ" value={newUserForm.phone} onChange={e => setNewUserForm({ ...newUserForm, phone: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" dir="ltr" />
                <select value={newUserForm.role} onChange={e => setNewUserForm({ ...newUserForm, role: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold">
                  <option value="viewer">צופה בלבד</option>
                  <option value="admin">מנהל מערכת</option>
                </select>
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-xl text-xs font-bold">+ הוסף משתמש</button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {usersList.map(u => (
                  <div key={u.id} className="p-4 bg-slate-50/90 rounded-2xl ring-1 ring-slate-200/70 flex flex-col justify-between gap-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-sm">{u.name}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">משתמש: <strong dir="ltr">{u.username}</strong></p>
                        <span className={`inline-block mt-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-200 text-slate-700'}`}>
                          {u.role === 'admin' ? 'מנהל מערכת' : 'צופה בלבד'}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <button type="button" onClick={() => setEditingUser({ ...u, newPassword: '' })} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-xl"><Edit className="w-4 h-4" /></button>
                        {u.id !== currentUser?.id && (
                          <button type="button" onClick={() => handleDeleteUser(u)} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-xl"><Trash2 className="w-4 h-4" /></button>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 pt-2 border-t border-slate-200/70">
                      <button type="button" onClick={() => handleSendCredentialsWhatsApp(u)} className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1"><MessageCircle className="w-3.5 h-3.5" /> שלח בוואטסאפ</button>
                      <button type="button" onClick={() => handleSendCredentialsEmail(u)} className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1"><Mail className="w-3.5 h-3.5" /> שלח במייל</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
          </div>
        </main>

        {/* Desktop Floating Bottom Quick-Action Dock */}
        {!isKioskMode && (
          <div className="hidden lg:flex fixed bottom-5 left-1/2 -translate-x-1/2 z-30 print:hidden">
            <div className={`glass-panel px-2.5 py-2 rounded-full border flex items-center gap-1.5 shadow-2xl ${
              darkMode ? 'bg-[#13151A]/90 border-white/[0.1]' : 'bg-white/88 border-black/[0.08] ring-1 ring-white/80'
            }`}>
              {[
                { id: 'dashboard', label: 'דאשבורד', icon: LayoutDashboard },
                { id: 'pos', label: 'קופת דוכן', icon: CreditCard },
                { id: 'inventory', label: 'מלאי', icon: Package },
                { id: 'orders', label: 'הזמנות', icon: ShoppingCart, badge: pendingOrders.length },
                { id: 'suppliers', label: 'ספקים', icon: Truck },
                { id: 'production', label: 'הפקה ודפוס', icon: KanbanSquare },
              ].map(item => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
                      active
                        ? 'bg-[#3D4A26] text-amber-50 shadow-md -translate-y-0.5'
                        : darkMode ? 'text-zinc-300 hover:text-white hover:bg-white/[0.06]' : 'text-slate-600 hover:text-[#141413] hover:bg-slate-100/80'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                    {item.badge > 0 && (
                      <span className={`font-mono text-[10px] font-extrabold px-1.5 rounded-full ${active ? 'bg-amber-400 text-slate-950' : 'bg-rose-600 text-white'}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
              <span className="h-5 w-px bg-slate-300/60 mx-0.5" />
              <button
                type="button"
                onClick={() => { setScannerError(''); setManualBarcodeInput(''); setUnmatchedScanCode(''); setScannerTarget(activeTab === 'inventory' ? 'inventory' : 'pos'); }}
                className="p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white"
                title="סריקת ברקוד / דאנאקוד"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => { setIsAiAssistantOpen(true); handleStartVoiceRecognition(); }}
                className="p-2 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950"
                title="עוזר AI קולי"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Mobile Floating Action Button (FAB) — Barcode Scanner & Voice AI */}
        {!isKioskMode && (
          <div className="lg:hidden fixed bottom-24 left-4 z-30 flex flex-col gap-2.5 print:hidden">
            <button
              type="button"
              onClick={() => {
                setIsAiAssistantOpen(true);
                handleStartVoiceRecognition();
              }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-slate-950 shadow-lg ring-2 ring-white/80 flex items-center justify-center active:scale-95 transition-transform"
              title="עוזר AI קולי"
              aria-label="עוזר AI קולי"
            >
              <Mic className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setScannerError('');
                setManualBarcodeInput('');
                setUnmatchedScanCode('');
                setScannerTarget(activeTab === 'inventory' ? 'inventory' : 'pos');
              }}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#3D4A26] to-[#1E2414] text-white shadow-lg ring-2 ring-white/80 flex items-center justify-center active:scale-95 transition-transform"
              title="סורק ברקוד"
              aria-label="סורק ברקוד"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Mobile Floating Pill Bottom Navigation Bar */}
        {!isKioskMode && (
        <nav className={`lg:hidden fixed bottom-3 inset-x-3 z-30 glass-panel rounded-full border px-2 py-1.5 flex items-center justify-around shadow-2xl print:hidden ${
          darkMode ? 'bg-[#13151A]/92 border-white/[0.1]' : 'bg-white/92 border-black/[0.08]'
        }`}>
          {[
            { id: 'pos', label: 'קופה', icon: CreditCard },
            { id: 'inventory', label: 'מלאי', icon: Package },
            { id: 'dashboard', label: 'דאשבורד', icon: LayoutDashboard, isCenter: true },
            { id: 'suppliers', label: 'ספקים', icon: Truck },
            { id: 'orders', label: 'הזמנות', icon: ShoppingCart, badge: pendingOrders.length },
          ].map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-full min-w-[56px] min-h-[48px] transition-all ${
                  item.isCenter
                    ? active
                      ? 'bg-[#3D4A26] text-amber-50 shadow-md font-extrabold'
                      : 'bg-black/5 text-[#3D4A26] font-bold'
                    : active
                      ? 'text-[#3D4A26] bg-[#3D4A26]/12 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800 font-medium'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'scale-110' : ''} transition-transform`} />
                <span className="text-[10px] leading-none">{item.label}</span>
                {item.badge > 0 && (
                  <span className="absolute top-1 left-2 bg-rose-600 text-white text-[9px] font-mono font-extrabold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        )}
      </div>

      {/* ===================================================================== */}
      {/* MODALS */}
      {/* ===================================================================== */}

      {/* Manual Dashboard Adjustments Modal */}
      {isDashboardEditOpen && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2"><Sliders className="w-5 h-5 text-amber-600" /> התאמות ידניות של נתוני הדאשבורד</h3>
                <p className="text-xs text-slate-500 mt-0.5">הזן תוספת (+) או הפחתה (-) לכל מדד בדאשבורד (למשל יתרות קודמות או מלאי חיצוני)</p>
              </div>
              <button onClick={() => setIsDashboardEditOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveDashboardAdjustments} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-5 overflow-y-auto space-y-3.5 flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">התאמת סה"כ עותקים כללית (+/-)</label>
                    <input type="number" value={dashboardAdjustments.extraCopies} onChange={e => setDashboardAdjustments({ ...dashboardAdjustments, extraCopies: Number(e.target.value) })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">התאמת עותקים במחסן הראשי (+/-)</label>
                    <input type="number" value={dashboardAdjustments.extraWarehouseCopies} onChange={e => setDashboardAdjustments({ ...dashboardAdjustments, extraWarehouseCopies: Number(e.target.value) })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-emerald-700 mb-1">התאמת עותקים אצל ספקים (+/-)</label>
                    <input type="number" value={dashboardAdjustments.extraSuppliersCopies} onChange={e => setDashboardAdjustments({ ...dashboardAdjustments, extraSuppliersCopies: Number(e.target.value) })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-emerald-700 mb-1">התאמת שווי מלאי לצרכן ₪ (+/-)</label>
                    <input type="number" value={dashboardAdjustments.extraRetailValue} onChange={e => setDashboardAdjustments({ ...dashboardAdjustments, extraRetailValue: Number(e.target.value) })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-rose-700 mb-1">התאמת שווי לפי עלות הדפסה ₪ (+/-)</label>
                    <input type="number" value={dashboardAdjustments.extraProductionValue} onChange={e => setDashboardAdjustments({ ...dashboardAdjustments, extraProductionValue: Number(e.target.value) })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-purple-700 mb-1">התאמת הכנסות אתר ₪ (+/-)</label>
                    <input type="number" value={dashboardAdjustments.extraStoreRevenue} onChange={e => setDashboardAdjustments({ ...dashboardAdjustments, extraStoreRevenue: Number(e.target.value) })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-purple-700 mb-1">התאמת הכנסות ספקים ₪ (+/-)</label>
                    <input type="number" value={dashboardAdjustments.extraSupplierRevenue} onChange={e => setDashboardAdjustments({ ...dashboardAdjustments, extraSupplierRevenue: Number(e.target.value) })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-purple-700 mb-1">התאמת הכנסות דוכן/קופה ₪ (+/-)</label>
                    <input type="number" value={dashboardAdjustments.extraPosRevenue} onChange={e => setDashboardAdjustments({ ...dashboardAdjustments, extraPosRevenue: Number(e.target.value) })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-rose-700 mb-1">התאמת יתרת חוב פתוחה ₪ (+/-)</label>
                    <input type="number" value={dashboardAdjustments.extraOpenDebt} onChange={e => setDashboardAdjustments({ ...dashboardAdjustments, extraOpenDebt: Number(e.target.value) })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                  </div>
                </div>
                <div className="bg-rose-50/80 border border-rose-200 p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-rose-800">ניקוי חובות של ספקים שכבר נמחקו</p>
                    <p className="text-[11px] text-rose-600">מוחק רשומות חוב ישנות שנותרו מספקים שהוסרו מהרשימה</p>
                  </div>
                  <button
                    type="button"
                    onClick={handlePurgeOrphanSupplierDebts}
                    className="bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 shadow-xs"
                  >
                    נקה חובות יתומים
                  </button>
                </div>
              </div>
              <div className="p-4 border-t bg-slate-50/80 flex justify-between items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setDashboardAdjustments(defaultDashboardAdjustments)}
                  className="text-xs font-bold text-slate-500 hover:text-rose-600 px-3 py-2"
                >
                  אפס את כל ההתאמות ל-0
                </button>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setIsDashboardEditOpen(false)} className="px-4 py-2 text-sm text-slate-600">ביטול</button>
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-xs">שמור התאמות</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Purchase Calculator Modal (ללא הוצאת הזמנה — כולל עריכת מחיר לכל ספר) */}
      {isPurchaseCalcOpen && (() => {
        const getTierPrice = (book) => {
          if (!book) return 0;
          const eff = getEffectiveBookPrices(book);
          if (calcPriceTier === 'supplier') return eff.supplier;
          if (calcPriceTier === 'yeshiva') return eff.yeshiva;
          if (calcPriceTier === 'yeshivaGuest') return eff.yeshivaGuest;
          return eff.general;
        };
        const getCalcRowUnitPrice = (row) => {
          if (row.customPrice !== undefined && row.customPrice !== '' && row.customPrice !== null) {
            return Math.max(0, Number(row.customPrice));
          }
          const b = inventoryList.find(x => x.id === row.bookId);
          return getTierPrice(b);
        };
        const subtotal = calcItems.reduce((sum, row) => {
          return sum + getCalcRowUnitPrice(row) * Math.max(0, Number(row.quantity || 0));
        }, 0);
        const discountAmount = Math.round(subtotal * (Math.max(0, Math.min(100, Number(calcDiscountPct || 0))) / 100));
        const finalTotal = Math.max(0, subtotal - discountAmount);
        const totalQty = calcItems.reduce((s, r) => s + (r.bookId ? Math.max(0, Number(r.quantity || 0)) : 0), 0);

        return (
          <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2"><Calculator className="w-5 h-5 text-amber-600" /> מחשבון קניית ספרים (הצעת מחיר מהירה)</h3>
                  <p className="text-xs text-slate-500 mt-0.5">ניתן לערוך מחיר ליחידה לכל ספר להצעה זו מבלי לשנות את המחירון הקבוע</p>
                </div>
                <button onClick={() => setIsPurchaseCalcOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 p-2 rounded-2xl">
                  <div className="flex flex-wrap gap-1">
                    {[
                      { id: 'supplier', label: 'מחירון ספקים' },
                      { id: 'general', label: 'צרכן (אתר)' },
                      { id: 'yeshiva', label: 'תלמיד ראשון' },
                      { id: 'yeshivaGuest', label: 'שני / אורח' }
                    ].map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setCalcPriceTier(t.id);
                          setCalcItems(prev => prev.map(r => ({ ...r, customPrice: '' })));
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${calcPriceTier === t.id ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 px-2">
                    <span>הנחה (%):</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={calcDiscountPct}
                      onChange={e => setCalcDiscountPct(e.target.value)}
                      className="w-16 p-1.5 border border-slate-200 rounded-xl text-center bg-white"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  {calcItems.map((row, idx) => {
                    const book = inventoryList.find(b => b.id === row.bookId);
                    const defaultPrice = getTierPrice(book);
                    const unitPrice = getCalcRowUnitPrice(row);
                    const isCustom = row.customPrice !== undefined && row.customPrice !== '';
                    return (
                      <div key={idx} className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-slate-50/90 p-2.5 rounded-xl ring-1 ring-slate-200/70">
                        <select
                          value={row.bookId}
                          onChange={e => {
                            const next = [...calcItems];
                            next[idx] = { ...next[idx], bookId: e.target.value, customPrice: '' };
                            setCalcItems(next);
                          }}
                          className="flex-1 p-2 border border-slate-200 rounded-xl text-sm bg-white"
                        >
                          <option value="">בחר ספר...</option>
                          {[...inventoryList].sort((a, b) => a.title.localeCompare(b.title, 'he')).map(b => (
                            <option key={b.id} value={b.id}>{b.title} (₪{getTierPrice(b)})</option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="1"
                          value={row.quantity}
                          onChange={e => {
                            const next = [...calcItems];
                            next[idx] = { ...next[idx], quantity: e.target.value };
                            setCalcItems(next);
                          }}
                          className="w-16 p-2 border border-slate-200 rounded-xl text-sm text-center font-bold bg-white"
                          title="כמות"
                          dir="ltr"
                        />
                        <div className="flex items-center gap-1" title="מחיר ליחידה להצעה זו בלבד">
                          <span className="text-xs text-slate-400">₪</span>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={isCustom ? row.customPrice : defaultPrice}
                            onChange={e => {
                              const next = [...calcItems];
                              next[idx] = { ...next[idx], customPrice: e.target.value === '' ? '' : Math.max(0, Number(e.target.value)) };
                              setCalcItems(next);
                            }}
                            className={`w-20 p-2 border rounded-xl text-sm text-center font-bold bg-white ${isCustom ? 'border-amber-400 text-amber-800' : 'border-indigo-200 text-indigo-700'}`}
                            dir="ltr"
                          />
                        </div>
                        <span className="text-xs font-extrabold text-emerald-700 w-20 text-center">₪{(unitPrice * Number(row.quantity || 0)).toLocaleString()}</span>
                        {calcItems.length > 1 && (
                          <button type="button" onClick={() => setCalcItems(calcItems.filter((_, i) => i !== idx))} className="text-slate-400 hover:text-rose-500 p-1"><X className="w-4 h-4" /></button>
                        )}
                      </div>
                    );
                  })}
                  <button type="button" onClick={() => setCalcItems([...calcItems, { bookId: '', quantity: 10, customPrice: '' }])} className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> הוסף ספר נוסף לחישוב
                  </button>
                </div>

                <div className="bg-emerald-50 ring-1 ring-emerald-200/80 p-4 rounded-2xl space-y-1.5">
                  <div className="flex justify-between text-xs text-emerald-800">
                    <span>סה"כ עותקים: <strong>{totalQty}</strong></span>
                    {discountAmount > 0 && <span>הנחה ({calcDiscountPct}%): <strong>-₪{discountAmount.toLocaleString()}</strong></span>}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-emerald-900">סה"כ משוקלל:</span>
                    <span className="text-2xl font-extrabold text-emerald-700">₪{finalTotal.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div className="p-4 border-t bg-slate-50/80 flex justify-between items-center gap-2 shrink-0">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const lines = calcItems
                        .filter(r => r.bookId && Number(r.quantity) > 0)
                        .map((r, i) => {
                          const b = inventoryList.find(x => x.id === r.bookId);
                          const p = getCalcRowUnitPrice(r);
                          return `${i + 1}. ${b?.title} — ${r.quantity} עותקים × ₪${p} = ₪${(p * Number(r.quantity)).toLocaleString()}`;
                        });
                      const txt = `📚 *הצעת מחיר — הוצאת ספרי ישיבת ירוחם*\n\n${lines.join('\n')}\n\n*סה"כ לתשלום: ₪${finalTotal.toLocaleString()}*`;
                      navigator.clipboard?.writeText(txt);
                      showToast('סיכום הצעת המחיר הועתק להדבקה!', 'success');
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <Copy className="w-4 h-4" /> העתק סיכום לוואטסאפ
                  </button>
                  <button
                    type="button"
                    disabled={finalTotal <= 0}
                    onClick={() => {
                      const itemsSummary = calcItems
                        .filter(r => r.bookId && Number(r.quantity) > 0)
                        .map(r => {
                          const b = inventoryList.find(x => x.id === r.bookId);
                          const p = getCalcRowUnitPrice(r);
                          return `${b?.title} (×${r.quantity}) — ₪${(p * Number(r.quantity)).toLocaleString()}`;
                        });
                      setPaymentModalData({ title: 'תשלום עבור הזמנת ספרים', total: finalTotal, items: itemsSummary, buyer: '' });
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <QrCode className="w-4 h-4" /> קישור / QR לתשלום
                  </button>
                </div>
                <button type="button" onClick={() => setIsPurchaseCalcOpen(false)} className="px-4 py-2 text-sm text-slate-600">סגור</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Smart Parse Supplier Message Modal (הזמנה וקבלה אוטומטית מהודעה) */}
      {isParseOrderModalOpen && (() => {
        const parsedTotal = parsedItems.reduce((s, i) => s + Number(i.quantity || 0) * Number(i.unitPrice || 0), 0);
        return (
          <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2"><FileCheck className="w-5 h-5 text-emerald-600" /> יצירת הזמנה וקבלה אוטומטית מהודעת ספק</h3>
                  <p className="text-xs text-slate-500 mt-0.5">הדבק הודעה מוואטסאפ או מייל — המערכת תזהה ספרים, כמויות ומחירים ותפיק קבלה</p>
                </div>
                <button onClick={() => setIsParseOrderModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">הדבק כאן את הודעת ההזמנה מהספק / חנות:</label>
                  <textarea
                    rows="3"
                    value={rawOrderMessage}
                    onChange={e => handleParseSupplierMessageText(e.target.value)}
                    placeholder="לדוגמה: שלום, נשמח להזמין 10 אותך אבקש, 5 ונהר יוצא מעדן סט ו-8 שמיטה"
                    className="w-full p-3 border border-slate-200 rounded-2xl text-sm bg-slate-50 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">שם הספק / החנות:</label>
                  <input
                    type="text"
                    list="suppliers-datalist-parse"
                    value={parsedSupplierName}
                    onChange={e => setParsedSupplierName(e.target.value)}
                    placeholder="בחר או הקלד שם ספק..."
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold"
                  />
                  <datalist id="suppliers-datalist-parse">
                    {suppliersList.map(s => <option key={s.id} value={s.name} />)}
                  </datalist>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700">פריטים שזוהו (ניתן לערוך כמות ומחיר):</span>
                    <button
                      type="button"
                      onClick={() => setParsedItems([...parsedItems, { bookId: inventoryList[0]?.id || '', title: inventoryList[0]?.title || '', quantity: 1, unitPrice: Number(inventoryList[0]?.prices?.supplier || 0) }])}
                      className="text-xs font-bold text-indigo-600 hover:underline"
                    >
                      + הוסף שורה
                    </button>
                  </div>
                  {parsedItems.length === 0 ? (
                    <p className="text-xs text-slate-400 bg-slate-50 p-4 rounded-xl text-center">הדבק הודעה למעלה כדי לזהות ספרים אוטומטית, או לחץ "+ הוסף שורה".</p>
                  ) : (
                    parsedItems.map((row, idx) => (
                      <div key={idx} className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-slate-50/90 p-2.5 rounded-xl ring-1 ring-slate-200/70">
                        <select
                          value={row.bookId}
                          onChange={e => {
                            const b = inventoryList.find(x => x.id === e.target.value);
                            const next = [...parsedItems];
                            next[idx] = { ...next[idx], bookId: e.target.value, title: b?.title || '', unitPrice: Number(b?.prices?.supplier || 0) };
                            setParsedItems(next);
                          }}
                          className="flex-1 p-2 border border-slate-200 rounded-xl text-xs bg-white font-bold"
                        >
                          {inventoryList.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}
                        </select>
                        <input
                          type="number"
                          min="1"
                          value={row.quantity}
                          onChange={e => {
                            const next = [...parsedItems];
                            next[idx] = { ...next[idx], quantity: Number(e.target.value) };
                            setParsedItems(next);
                          }}
                          className="w-16 p-2 border border-slate-200 rounded-xl text-xs text-center font-bold bg-white"
                          title="כמות"
                          dir="ltr"
                        />
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-slate-400">₪</span>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={row.unitPrice}
                            onChange={e => {
                              const next = [...parsedItems];
                              next[idx] = { ...next[idx], unitPrice: Number(e.target.value) };
                              setParsedItems(next);
                            }}
                            className="w-20 p-2 border border-indigo-200 rounded-xl text-xs text-center font-bold bg-white"
                            title="מחיר ליחידה"
                            dir="ltr"
                          />
                        </div>
                        <span className="text-xs font-extrabold text-emerald-700 w-20 text-center">₪{(Number(row.quantity || 0) * Number(row.unitPrice || 0)).toLocaleString()}</span>
                        <button type="button" onClick={() => setParsedItems(parsedItems.filter((_, i) => i !== idx))} className="text-slate-400 hover:text-rose-500 p-1"><X className="w-4 h-4" /></button>
                      </div>
                    ))
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <label className="flex items-center gap-2 font-bold text-slate-700 bg-slate-50 p-3 rounded-xl ring-1 ring-slate-200/70 cursor-pointer">
                    <input type="checkbox" checked={parsedDeductWarehouse} onChange={e => setParsedDeductWarehouse(e.target.checked)} className="w-4 h-4 rounded" />
                    הפחת מהמחסן הראשי והעבר לספק
                  </label>
                  <label className="flex items-center gap-2 font-bold text-emerald-800 bg-emerald-50/70 p-3 rounded-xl ring-1 ring-emerald-200/70 cursor-pointer">
                    <input type="checkbox" checked={parsedMarkAsPaid} onChange={e => setParsedMarkAsPaid(e.target.checked)} className="w-4 h-4 rounded" />
                    סמן כקבלה ששולמה (ללא חוב פתוח)
                  </label>
                </div>

                <div className="bg-indigo-50 ring-1 ring-indigo-100 p-4 rounded-2xl flex justify-between items-center">
                  <span className="font-bold text-indigo-900">סה"כ להזמנה ולקבלה:</span>
                  <span className="text-2xl font-extrabold text-indigo-700">₪{parsedTotal.toLocaleString()}</span>
                </div>
              </div>
              <div className="p-4 border-t bg-slate-50/80 flex justify-end gap-2 shrink-0">
                <button type="button" onClick={() => setIsParseOrderModalOpen(false)} className="px-4 py-2 text-sm text-slate-600">ביטול</button>
                <button type="button" onClick={handleConfirmParsedOrderAndReceipt} className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-xs flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" /> אשר, עדכן מלאי והפק קבלה
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Add / Edit Book Modal */}
      {(isAddBookModalOpen || editingBook) && (() => {
        const isEdit = Boolean(editingBook);
        const formState = isEdit ? editingBook : newBookForm;
        const setFormState = isEdit ? setEditingBook : setNewBookForm;

        return (
          <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/80 shrink-0">
                <h3 className="font-extrabold text-lg text-slate-900">{isEdit ? `עריכת ספר: ${formState.title}` : 'הוספת ספר חדש למלאי'}</h3>
                <button onClick={() => { setIsAddBookModalOpen(false); setEditingBook(null); }} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-500 hover:text-slate-800"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={isEdit ? handleSaveEditBook : handleSaveNewBook} className="flex flex-col flex-1 overflow-hidden">
                <div className="p-5 overflow-y-auto space-y-4 flex-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">שם הספר *</label>
                      <input required type="text" value={formState.title} onChange={e => setFormState({ ...formState, title: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">מחבר</label>
                      <input type="text" value={formState.author || ''} onChange={e => setFormState({ ...formState, author: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">מחיר באתר (₪)</label>
                      <input type="number" min="0" step="0.01" value={formState.prices?.general ?? 0} onChange={e => setFormState({ ...formState, prices: { ...formState.prices, general: e.target.value } })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-indigo-700 mb-1">מחיר לספקים (₪)</label>
                      <input type="number" min="0" step="0.01" value={formState.prices?.supplier ?? 0} onChange={e => setFormState({ ...formState, prices: { ...formState.prices, supplier: e.target.value } })} className="w-full p-2.5 border border-indigo-200 rounded-xl text-sm" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-emerald-700 mb-1">תלמיד ישיבה (₪)</label>
                      <input type="number" min="0" step="0.01" value={formState.prices?.yeshiva ?? 0} onChange={e => setFormState({ ...formState, prices: { ...formState.prices, yeshiva: e.target.value } })} className="w-full p-2.5 border border-emerald-200 rounded-xl text-sm" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-teal-700 mb-1">ישיבה שני/אורח (₪)</label>
                      <input type="number" min="0" step="0.01" value={formState.prices?.yeshivaGuest ?? formState.prices?.yeshiva ?? 0} onChange={e => setFormState({ ...formState, prices: { ...formState.prices, yeshivaGuest: e.target.value } })} className="w-full p-2.5 border border-teal-200 rounded-xl text-sm" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-rose-700 mb-1">עלות הפקה (₪)</label>
                      <input type="number" min="0" step="0.01" value={formState.productionCost ?? 0} onChange={e => setFormState({ ...formState, productionCost: e.target.value })} className="w-full p-2.5 border border-rose-200 bg-rose-50/40 rounded-xl text-sm font-bold" dir="ltr" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-indigo-700 mb-1">מלאי במחסן הראשי</label>
                      <input type="number" min="0" value={formState.publisherStock ?? 0} onChange={e => setFormState({ ...formState, publisherStock: e.target.value })} className="w-full p-2.5 border border-indigo-200 rounded-xl text-sm font-bold" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">רף התראת מלאי</label>
                      <input type="number" min="0" value={formState.threshold ?? 30} onChange={e => setFormState({ ...formState, threshold: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">מס׳ עמודים</label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={formState.pages ?? 0}
                        onChange={e => {
                          const pVal = Number(e.target.value || 0);
                          const autoGr = pVal > 0 ? calculateWeightFromPagesGr({ pages: pVal, bindingType: String(formState.title || '').includes('חוברת') ? 'booklet' : 'hard' }) : formState.weightGr;
                          setFormState({ ...formState, pages: e.target.value, weightGr: autoGr });
                        }}
                        className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">משקל (גרם)</label>
                      <input type="number" min="0" step="10" value={formState.weightGr ?? getBookEstimatedWeightGr(formState, inventoryList)} onChange={e => setFormState({ ...formState, weightGr: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">דאנאק / ברקוד</label>
                      <input type="text" value={formState.isbn || ''} onChange={e => setFormState({ ...formState, isbn: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-purple-700 mb-1">תמלוג למחבר (%)</label>
                      <input type="number" min="0" max="100" step="0.5" value={formState.royaltyPct ?? 0} onChange={e => setFormState({ ...formState, royaltyPct: e.target.value })} className="w-full p-2.5 border border-purple-200 rounded-xl text-sm font-bold" dir="ltr" />
                    </div>
                  </div>

                  {/* הגדרת סט ספרים (פירוק אוטומטי לכרכים בודדים) */}
                  <div className="bg-teal-50/70 border border-teal-200/80 p-3.5 rounded-2xl space-y-2.5">
                    <label className="flex items-center gap-2 text-xs font-extrabold text-teal-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(formState.isSet || (formState.setComponents || []).length > 0)}
                        onChange={e => setFormState({
                          ...formState,
                          isSet: e.target.checked,
                          setComponents: e.target.checked ? (formState.setComponents || []) : []
                        })}
                        className="w-4 h-4 rounded text-teal-600"
                      />
                      ספר זה הוא "סט" המורכב מכרכים בודדים (הפחתה אוטומטית מהכרכים במכירה)
                    </label>
                    {(formState.isSet || (formState.setComponents || []).length > 0) && (
                      <div className="space-y-2 pt-1">
                        <p className="text-[11px] text-teal-800">סמן את הכרכים הבודדים שמרכיבים את הסט:</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto p-1">
                          {inventoryList.filter(b => b.id !== formState.id && !b.isSet).map(compBook => {
                            const checked = (formState.setComponents || []).includes(compBook.id);
                            return (
                              <label key={compBook.id} className={`flex items-center gap-2 p-2 rounded-xl text-xs cursor-pointer border ${checked ? 'bg-white border-teal-400 font-bold text-teal-900' : 'bg-white/60 border-slate-200 text-slate-600'}`}>
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={e => {
                                    const prevComps = formState.setComponents || [];
                                    const nextComps = e.target.checked
                                      ? [...prevComps, compBook.id]
                                      : prevComps.filter(id => id !== compBook.id);
                                    setFormState({ ...formState, isSet: true, setComponents: nextComps });
                                  }}
                                  className="rounded text-teal-600"
                                />
                                <span className="truncate">{compBook.title}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-slate-700">עותקים אצל ספקים וחנויות</label>
                      <button
                        type="button"
                        onClick={() => setFormState({ ...formState, breakdown: [...(formState.breakdown || []), { location: '', amount: 0 }] })}
                        className="text-xs text-indigo-600 font-bold hover:underline"
                      >
                        + הוסף ספק
                      </button>
                    </div>
                    {(formState.breakdown || []).map((row, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <input
                          type="text"
                          list="suppliers-datalist"
                          placeholder="שם ספק / חנות"
                          value={row.location}
                          onChange={e => {
                            const next = [...formState.breakdown];
                            next[idx] = { ...next[idx], location: e.target.value };
                            setFormState({ ...formState, breakdown: next });
                          }}
                          className="flex-1 p-2 border border-slate-200 rounded-xl text-sm"
                        />
                        <input
                          type="number"
                          min="0"
                          value={row.amount}
                          onChange={e => {
                            const next = [...formState.breakdown];
                            next[idx] = { ...next[idx], amount: e.target.value };
                            setFormState({ ...formState, breakdown: next });
                          }}
                          className="w-24 p-2 border border-slate-200 rounded-xl text-sm text-center"
                          dir="ltr"
                        />
                        <button
                          type="button"
                          onClick={() => setFormState({ ...formState, breakdown: formState.breakdown.filter((_, i) => i !== idx) })}
                          className="text-slate-400 hover:text-rose-500 p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <datalist id="suppliers-datalist">
                      {suppliersList.map(s => <option key={s.id} value={s.name} />)}
                    </datalist>
                  </div>
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50/80 shrink-0 flex justify-end gap-2">
                  <button type="button" onClick={() => { setIsAddBookModalOpen(false); setEditingBook(null); }} className="px-4 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-200/70 font-medium">ביטול</button>
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-sm flex items-center gap-2">
                    <Check className="w-4 h-4" /> {isEdit ? 'שמור שינויים' : 'הוסף ספר למלאי'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Add / Edit Supplier Modal */}
      {isSupplierModalOpen && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-md overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900">{editingSupplier ? 'עריכת ספק' : 'הוספת ספק / חנות חדשה'}</h3>
              <button onClick={() => setIsSupplierModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveSupplier} className="p-5 space-y-3">
              <input required placeholder="שם הספק / החנות *" value={supplierForm.name} onChange={e => setSupplierForm({ ...supplierForm, name: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500" />
              <input placeholder="שם איש קשר" value={supplierForm.contact} onChange={e => setSupplierForm({ ...supplierForm, contact: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500" />
              <input placeholder="טלפון (לוואטסאפ)" value={supplierForm.phone} onChange={e => setSupplierForm({ ...supplierForm, phone: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500" dir="ltr" />
              <input type="email" placeholder="אימייל לשליחת הזמנות" value={supplierForm.email} onChange={e => setSupplierForm({ ...supplierForm, email: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500" dir="ltr" />
              <input placeholder="כתובת למשלוח" value={supplierForm.address} onChange={e => setSupplierForm({ ...supplierForm, address: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500" />
              <textarea rows="2" placeholder="הערות..." value={supplierForm.notes} onChange={e => setSupplierForm({ ...supplierForm, notes: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsSupplierModalOpen(false)} className="px-4 py-2 text-sm text-slate-600">ביטול</button>
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-xs">שמור ספק</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View & Edit Specific Supplier Stock Modal */}
      {viewingSupplierStock && (() => {
        const draftEntries = Object.entries(supplierStockDraft)
          .map(([bookId, amount]) => {
            const book = inventoryList.find(b => b.id === bookId);
            return book ? { bookId, title: book.title, amount: Number(amount || 0), supplierPrice: Number(book.prices?.supplier || 0) } : null;
          })
          .filter(Boolean)
          .sort((a, b) => a.title.localeCompare(b.title, 'he'));
        const totalQty = draftEntries.reduce((s, i) => s + Math.max(0, i.amount), 0);

        return (
          <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-extrabold text-slate-900">מלאי ועריכת כמויות אצל: {viewingSupplierStock.name}</h3>
                  <p className="text-xs text-slate-500">ערוך ישירות את כמות הספרים אצל ספק זה או הוסף ספר חדש למלאי שלו</p>
                </div>
                <button onClick={() => setViewingSupplierStock(null)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                {userRole === 'admin' && (
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-indigo-50/70 p-3 rounded-2xl ring-1 ring-indigo-100">
                    <select
                      value={newBookForSupplier.bookId}
                      onChange={e => setNewBookForSupplier({ ...newBookForSupplier, bookId: e.target.value })}
                      className="flex-1 p-2 border border-slate-200 rounded-xl text-xs bg-white font-bold"
                    >
                      {[...inventoryList].sort((a, b) => a.title.localeCompare(b.title, 'he')).map(b => (
                        <option key={b.id} value={b.id}>{b.title}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={newBookForSupplier.amount}
                      onChange={e => setNewBookForSupplier({ ...newBookForSupplier, amount: Number(e.target.value) })}
                      className="w-20 p-2 border border-slate-200 rounded-xl text-xs text-center font-bold bg-white"
                      dir="ltr"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newBookForSupplier.bookId) return;
                        setSupplierStockDraft(prev => ({
                          ...prev,
                          [newBookForSupplier.bookId]: Math.max(0, Number(prev[newBookForSupplier.bookId] || 0)) + Math.max(1, Number(newBookForSupplier.amount || 1))
                        }));
                      }}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shrink-0"
                    >
                      + הוסף לספק
                    </button>
                  </div>
                )}

                {draftEntries.length === 0 ? (
                  <p className="text-center text-slate-400 py-8 text-sm">אין כרגע ספרים משויכים לספק זה.</p>
                ) : (
                  <table className="w-full text-right text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500 border-b">
                      <tr>
                        <th className="p-2.5">שם הספר</th>
                        <th className="p-2.5 text-center">כמות אצל הספק</th>
                        <th className="p-2.5 text-center">שווי (ספק)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {draftEntries.map(it => (
                        <tr key={it.bookId}>
                          <td className="p-2.5 font-medium">{it.title}</td>
                          <td className="p-2.5 text-center">
                            {userRole === 'admin' ? (
                              <input
                                type="number"
                                min="0"
                                value={it.amount}
                                onChange={e => setSupplierStockDraft(prev => ({ ...prev, [it.bookId]: Math.max(0, Number(e.target.value || 0)) }))}
                                className="w-20 p-1.5 border border-indigo-200 rounded-xl text-center font-extrabold text-indigo-700 bg-white"
                                dir="ltr"
                              />
                            ) : (
                              <span className="font-bold text-indigo-700">{it.amount}</span>
                            )}
                          </td>
                          <td className="p-2.5 text-center font-bold">₪{(Math.max(0, it.amount) * it.supplierPrice).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                <div className="bg-indigo-50 ring-1 ring-indigo-100 p-3.5 rounded-xl flex justify-between font-bold text-indigo-900 text-sm">
                  <span>סה"כ עותקים אצל הספק:</span>
                  <span>{totalQty.toLocaleString()} עותקים</span>
                </div>
              </div>
              {userRole === 'admin' && (
                <div className="p-4 border-t bg-slate-50/80 flex justify-end gap-2 shrink-0">
                  <button type="button" onClick={() => setViewingSupplierStock(null)} className="px-4 py-2 text-sm text-slate-600">ביטול</button>
                  <button type="button" onClick={handleSaveSupplierStockChanges} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-xs flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> שמור מלאי ספק
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Supplier Order / Invoice Modal (כולל עריכת מחיר לכל ספר) */}
      {isSupplierInvoiceModalOpen && invoiceSupplier && (() => {
        const orderTotal = invoiceItems.reduce((sum, item) => {
          const b = inventoryList.find(x => x.id === item.bookId);
          const unitPrice = item.customPrice !== undefined && item.customPrice !== ''
            ? Math.max(0, Number(item.customPrice))
            : Number(b?.prices?.supplier || 0);
          return sum + (unitPrice * Number(item.quantity || 0));
        }, 0);

        return (
          <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900">הפקת הזמנה לספק: {invoiceSupplier.name}</h3>
                  <p className="text-xs text-slate-500">ניתן לערוך מחיר ליחידה לכל ספר בהזמנה זו בנפרד</p>
                </div>
                <button onClick={() => setIsSupplierInvoiceModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                <div className="space-y-2.5">
                  {invoiceItems.map((row, idx) => {
                    const book = inventoryList.find(b => b.id === row.bookId);
                    const unitPrice = row.customPrice !== undefined && row.customPrice !== ''
                      ? Math.max(0, Number(row.customPrice))
                      : Number(book?.prices?.supplier || 0);
                    return (
                      <div key={idx} className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-slate-50/90 p-2.5 rounded-xl ring-1 ring-slate-200/70">
                        <select
                          value={row.bookId}
                          onChange={e => {
                            const selectedBook = inventoryList.find(x => x.id === e.target.value);
                            const next = [...invoiceItems];
                            next[idx] = {
                              ...next[idx],
                              bookId: e.target.value,
                              customPrice: Number(selectedBook?.prices?.supplier || 0)
                            };
                            setInvoiceItems(next);
                          }}
                          className="flex-1 p-2 border border-slate-200 rounded-xl text-sm bg-white"
                        >
                          <option value="">בחר ספר...</option>
                          {[...inventoryList].sort((a, b) => a.title.localeCompare(b.title, 'he')).map(b => (
                            <option key={b.id} value={b.id}>{b.title} (במחסן: {b.publisherStock})</option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="1"
                          value={row.quantity}
                          onChange={e => {
                            const next = [...invoiceItems];
                            next[idx] = { ...next[idx], quantity: e.target.value };
                            setInvoiceItems(next);
                          }}
                          className="w-16 p-2 border border-slate-200 rounded-xl text-sm text-center bg-white font-bold"
                          title="כמות"
                          dir="ltr"
                        />
                        <div className="flex items-center gap-1" title="מחיר ליחידה להזמנה זו">
                          <span className="text-xs text-slate-400">₪</span>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={row.customPrice ?? unitPrice}
                            onChange={e => {
                              const next = [...invoiceItems];
                              next[idx] = { ...next[idx], customPrice: e.target.value };
                              setInvoiceItems(next);
                            }}
                            className="w-20 p-2 border border-indigo-200 rounded-xl text-sm text-center bg-white font-bold text-indigo-700"
                            dir="ltr"
                          />
                        </div>
                        <span className="text-xs font-extrabold text-emerald-700 w-20 text-center">₪{(unitPrice * Number(row.quantity || 0)).toLocaleString()}</span>
                        {invoiceItems.length > 1 && (
                          <button onClick={() => setInvoiceItems(invoiceItems.filter((_, i) => i !== idx))} className="text-slate-400 hover:text-rose-500 p-1"><X className="w-4 h-4" /></button>
                        )}
                      </div>
                    );
                  })}
                  <button type="button" onClick={() => setInvoiceItems([...invoiceItems, { bookId: '', quantity: 10, customPrice: 0 }])} className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> הוסף ספר נוסף להזמנה
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-indigo-50/70 p-3.5 rounded-xl ring-1 ring-indigo-100 cursor-pointer">
                  <input type="checkbox" checked={deductFromWarehouse} onChange={e => setDeductFromWarehouse(e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                  הפחת אוטומטית את הכמויות מ"המחסן הראשי" והעבר למלאי של {invoiceSupplier.name}
                </label>

                <input type="text" value={invoiceNotes} onChange={e => setInvoiceNotes(e.target.value)} placeholder="הערות להזמנה (אופציונלי)..." className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" />

                <div className="bg-emerald-50 ring-1 ring-emerald-200/80 p-4 rounded-2xl flex justify-between items-center">
                  <span className="font-bold text-emerald-900">סה"כ משוקלל להזמנה:</span>
                  <span className="text-2xl font-extrabold text-emerald-700">₪{orderTotal.toLocaleString()}</span>
                </div>
              </div>
              <div className="p-4 border-t bg-slate-50/80 grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
                <button onClick={() => processSupplierOrder('email')} className="bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"><Mail className="w-4 h-4" /> שלח במייל</button>
                <button onClick={() => processSupplierOrder('whatsapp')} className="bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"><MessageCircle className="w-4 h-4" /> שלח בוואטסאפ</button>
                <button onClick={() => processSupplierOrder('print')} className="bg-slate-800 hover:bg-slate-900 text-white py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"><Printer className="w-4 h-4" /> תעודת משלוח</button>
                <button onClick={() => processSupplierOrder('save_only')} className="bg-white ring-1 ring-slate-300 hover:bg-slate-100 text-slate-700 py-2.5 px-3 rounded-xl text-xs font-bold">שמור ועדכן בלבד</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Consignment Sale / Return Modal */}
      {isConsignmentModalOpen && consignmentSupplier && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-md overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900">התחשבנות קונסיגנציה — {consignmentSupplier.name}</h3>
              <button onClick={() => setIsConsignmentModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveConsignment} className="p-5 space-y-3.5">
              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button type="button" onClick={() => setConsignmentForm({ ...consignmentForm, type: 'sale' })} className={`py-2 rounded-lg text-xs font-bold transition-all ${consignmentForm.type === 'sale' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}`}>דיווח מכירה</button>
                <button type="button" onClick={() => setConsignmentForm({ ...consignmentForm, type: 'return' })} className={`py-2 rounded-lg text-xs font-bold transition-all ${consignmentForm.type === 'return' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600'}`}>החזרה למחסן</button>
              </div>
              <select
                required
                value={consignmentForm.bookId}
                onChange={e => {
                  const b = inventoryList.find(x => x.id === e.target.value);
                  setConsignmentForm({ ...consignmentForm, bookId: e.target.value, unitPrice: Number(b?.prices?.supplier || 0) });
                }}
                className="w-full p-2.5 border border-slate-200 rounded-xl text-sm"
              >
                <option value="">בחר ספר...</option>
                {getSupplierInventoryItems(consignmentSupplier.name).map(it => (
                  <option key={it.bookId} value={it.bookId}>{it.title} (אצל הספק: {it.amount})</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">כמות</label>
                  <input required type="number" min="1" value={consignmentForm.quantity} onChange={e => setConsignmentForm({ ...consignmentForm, quantity: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
                </div>
                {consignmentForm.type === 'sale' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">מחיר ליחידה (₪)</label>
                    <input required type="number" min="0" value={consignmentForm.unitPrice} onChange={e => setConsignmentForm({ ...consignmentForm, unitPrice: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
                  </div>
                )}
              </div>
              <input placeholder="הערות..." value={consignmentForm.notes} onChange={e => setConsignmentForm({ ...consignmentForm, notes: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" />
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-bold text-sm shadow-xs">אשר ועדכן מלאי</button>
            </form>
          </div>
        </div>
      )}

      {/* Supplier History & Debt Modal */}
      {isSupplierHistoryModalOpen && selectedSupplierForHistory && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 max-w-2xl w-full overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2"><History className="w-5 h-5 text-indigo-600" /> היסטוריית פעולות וגבייה</h3>
                <p className="text-xs text-slate-500 mt-0.5">{selectedSupplierForHistory.name} | יתרה פתוחה: <strong className="text-rose-600">₪{getSupplierOpenDebt(selectedSupplierForHistory.name).toLocaleString()}</strong></p>
              </div>
              <button onClick={() => setIsSupplierHistoryModalOpen(false)} className="p-1.5 bg-white ring-1 ring-slate-200 rounded-xl"><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <div className="p-5 max-h-[65vh] overflow-y-auto bg-slate-50/50 space-y-4">
              {supplierLogs.filter(l => l.supplierName === selectedSupplierForHistory.name).length === 0 ? (
                <p className="text-center text-slate-400 py-10">אין היסטוריית פעולות לספק זה.</p>
              ) : (
                supplierLogs
                  .filter(l => l.supplierName === selectedSupplierForHistory.name)
                  .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
                  .map((log, idx) => {
                    const isBillable = log.type !== 'return' && Number(log.totalAmount || 0) > 0;
                    const payStatus = log.paymentStatus || 'unpaid';
                    const remaining = getLogRemainingDebt(log);
                    return (
                      <div key={log.id || idx} className="bg-white ring-1 ring-slate-200/80 p-4 rounded-2xl shadow-2xs space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{log.action}</p>
                            <p className="text-xs text-slate-400">{log.date}</p>
                          </div>
                          <div className="text-left">
                            <p className="font-extrabold text-indigo-700 text-base">₪{Number(log.totalAmount || 0).toLocaleString()}</p>
                            {isBillable && (
                              <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border mt-0.5 ${
                                payStatus === 'paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                payStatus === 'partial' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                'bg-rose-50 text-rose-700 border-rose-200'
                              }`}>
                                {payStatus === 'paid' ? 'שולם' : payStatus === 'partial' ? `שולם חלקית (נותר ₪${remaining.toLocaleString()})` : 'טרם שולם'}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="bg-slate-50/90 p-3 rounded-xl text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{log.details}</div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {log.supplierConfirmed ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-xl">
                                ✓ אושר ע"י הספק {log.supplierConfirmedAt ? `(${log.supplierConfirmedAt})` : ''}
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-400 font-medium">טרם אושרה קבלה ע"י הספק</span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSendOrderDeliveryConfirmWhatsApp(selectedSupplierForHistory, log)}
                              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1 transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> בקש אישור קבלה בוואטסאפ
                            </button>
                            {userRole === 'admin' && (
                              <button
                                type="button"
                                onClick={() => handleToggleSupplierOrderConfirmed(log)}
                                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                                  log.supplierConfirmed
                                    ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {log.supplierConfirmed ? '✓ אושר ע"י הספק' : 'סמן כאושר ע"י הספק'}
                              </button>
                            )}
                          </div>
                        </div>
                        {isBillable && userRole === 'admin' && (
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                            <div className="flex gap-1.5">
                              <button onClick={() => handleUpdateLogPayment(log, 'unpaid')} className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${payStatus === 'unpaid' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'}`}>טרם שולם</button>
                              <button onClick={() => handleUpdateLogPayment(log, 'paid')} className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${payStatus === 'paid' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'}`}>סמן כשולם</button>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <input type="number" min="0" placeholder="סכום חלקי" value={partialPayInputs[log.id] ?? (payStatus === 'partial' ? log.paidAmount : '')} onChange={e => setPartialPayInputs(prev => ({ ...prev, [log.id]: e.target.value }))} className="w-24 p-1.5 text-xs border border-slate-200 rounded-xl text-center" dir="ltr" />
                              <button onClick={() => handleUpdateLogPayment(log, 'partial', partialPayInputs[log.id])} className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white transition-colors">שולם חלקית</button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Gift / Donor Distribution Modal */}
      {isGiftModalOpen && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-md overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Gift className="w-5 h-5 text-purple-600" /> חלוקה לתורמים / מתנות</h3>
              <button onClick={() => setIsGiftModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleRecordGift} className="p-5 space-y-3">
              <select required value={giftForm.bookId} onChange={e => setGiftForm({ ...giftForm, bookId: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm">
                <option value="">בחר ספר לחלוקה...</option>
                {inventoryList.map(b => <option key={b.id} value={b.id}>{b.title} (במחסן: {b.publisherStock})</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2.5">
                <input required type="number" min="1" value={giftForm.quantity} onChange={e => setGiftForm({ ...giftForm, quantity: e.target.value })} placeholder="כמות" className="p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
                <select value={giftForm.category} onChange={e => setGiftForm({ ...giftForm, category: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-sm">
                  <option value="תורם">תורם</option>
                  <option value="רב / מרצה">רב / מרצה</option>
                  <option value="בוגר / תלמיד">בוגר / תלמיד</option>
                  <option value="אחר">אחר</option>
                </select>
              </div>
              <input required placeholder="שם המקבל *" value={giftForm.recipient} onChange={e => setGiftForm({ ...giftForm, recipient: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" />
              <input placeholder="הערה (אופציונלי)" value={giftForm.notes} onChange={e => setGiftForm({ ...giftForm, notes: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" />
              <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-xl font-bold text-sm shadow-xs">תעד והפחת מהמחסן</button>
            </form>
          </div>
        </div>
      )}

      {/* Gift History Modal */}
      {isGiftHistoryOpen && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-lg overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900">מעקב חלוקה לתורמים ומתנות ({giftLogs.length})</h3>
              <button onClick={() => setIsGiftHistoryOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 max-h-[65vh] overflow-y-auto space-y-2.5">
              {giftLogs.length === 0 ? <p className="text-center text-slate-400 py-8">אין תיעוד חלוקות עדיין.</p> :
                [...giftLogs].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)).map((g, i) => (
                  <div key={g.id || i} className="p-3.5 bg-slate-50/90 ring-1 ring-slate-200/70 rounded-xl text-sm flex justify-between items-start">
                    <div>
                      <p className="font-bold text-slate-800">{g.bookTitle} (×{g.quantity})</p>
                      <p className="text-xs text-slate-600 mt-0.5">נמסר ל: {g.recipient} ({g.category})</p>
                      {g.notes && <p className="text-xs text-slate-400 mt-0.5">{g.notes}</p>}
                    </div>
                    <span className="text-[11px] text-slate-400">{g.date}</span>
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      {isAddTaskModalOpen && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-md overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900">פרויקט ספר חדש להפקה</h3>
              <button onClick={() => setIsAddTaskModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAddTask} className="p-5 space-y-3">
              <input required placeholder="שם הספר / הפרויקט *" value={newTaskForm.title} onChange={e => setNewTaskForm({ ...newTaskForm, title: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" />
              <input placeholder="שם המחבר" value={newTaskForm.author} onChange={e => setNewTaskForm({ ...newTaskForm, author: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" />
              <select value={newTaskForm.status} onChange={e => setNewTaskForm({ ...newTaskForm, status: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm">
                {KANBAN_COLUMNS.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
              <textarea rows="2" placeholder="הערות..." value={newTaskForm.notes} onChange={e => setNewTaskForm({ ...newTaskForm, notes: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" />
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-bold text-sm shadow-xs">צור פרויקט</button>
            </form>
          </div>
        </div>
      )}

      {/* Selected Task Detail Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900">{selectedTask.title}</h3>
                {selectedTask.author && <p className="text-xs text-slate-500">{selectedTask.author}</p>}
              </div>
              <div className="flex items-center gap-1.5">
                {userRole === 'admin' && (
                  <button onClick={() => handleDeleteTask(selectedTask)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl" title="מחק פרויקט"><Trash2 className="w-5 h-5" /></button>
                )}
                <button onClick={() => setSelectedTask(null)} className="p-1.5 bg-white ring-1 ring-slate-200 rounded-xl"><X className="w-4 h-4 text-slate-500" /></button>
              </div>
            </div>
            <div className="p-5 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">שלב נוכחי בהפקה</label>
                <select value={selectedTask.status} onChange={e => handleUpdateTaskStatus(selectedTask, e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold bg-slate-50">
                  {KANBAN_COLUMNS.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                {!selectedTask.addedToInventory ? (
                  <button onClick={() => handleTransferTaskToInventory(selectedTask)} className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 shadow-xs"><Package className="w-4 h-4" /> העבר אוטומטית למלאי</button>
                ) : (
                  <span className="text-xs bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5"><CheckCircle className="w-4 h-4" /> הועבר למלאי</span>
                )}
                <button
                  onClick={() => {
                    const totalExp = (selectedTask.invoices || []).reduce((s, i) => s + Number(i.amount || 0), 0);
                    setBreakEvenForm({ bookTitle: selectedTask.title, totalCost: totalExp > 0 ? totalExp : 15000, printRun: 1000, sellPrice: 60 });
                    setIsBreakEvenModalOpen(true);
                  }}
                  className="text-xs bg-amber-50 hover:bg-amber-100 text-amber-900 ring-1 ring-amber-200 px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5"
                >
                  <Calculator className="w-4 h-4" /> חשב נקודת איזון
                </button>
              </div>

              <div className="border-t pt-4 space-y-3">
                <h4 className="font-bold text-sm text-slate-800">הוצאות הפקה (עריכה, עימוד, דפוס)</h4>
                {userRole === 'admin' && (
                  <form onSubmit={handleAddTaskInvoice} className="flex gap-2">
                    <input required placeholder="תיאור הוצאה..." value={taskInvoiceForm.description} onChange={e => setTaskInvoiceForm({ ...taskInvoiceForm, description: e.target.value })} className="flex-1 p-2.5 border border-slate-200 rounded-xl text-xs" />
                    <input required type="number" min="1" placeholder="סכום ₪" value={taskInvoiceForm.amount} onChange={e => setTaskInvoiceForm({ ...taskInvoiceForm, amount: e.target.value })} className="w-24 p-2.5 border border-slate-200 rounded-xl text-xs" dir="ltr" />
                    <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 rounded-xl text-xs font-bold">+ הוסף</button>
                  </form>
                )}
                <div className="space-y-1.5">
                  {(selectedTask.invoices || []).map(inv => (
                    <div key={inv.id} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl text-xs">
                      <span>{inv.description} <span className="text-slate-400">({inv.date})</span></span>
                      <span className="font-bold text-rose-700">₪{Number(inv.amount).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="bg-rose-50 ring-1 ring-rose-100 text-rose-800 p-3.5 rounded-xl font-bold text-sm flex justify-between">
                    <span>סה"כ הוצאות הפקה:</span>
                    <span>₪{(selectedTask.invoices || []).reduce((s, i) => s + Number(i.amount || 0), 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Break-Even Calculator Modal */}
      {isBreakEvenModalOpen && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-xl overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Calculator className="w-5 h-5 text-amber-600" /> מחשבון נקודת איזון (Break-Even)</h3>
                {breakEvenForm.bookTitle && <p className="text-xs text-slate-500">{breakEvenForm.bookTitle}</p>}
              </div>
              <button onClick={() => setIsBreakEvenModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">עלות כוללת (₪)</label>
                  <input type="number" min="0" value={breakEvenForm.totalCost} onChange={e => setBreakEvenForm({ ...breakEvenForm, totalCost: Number(e.target.value) })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" dir="ltr" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">כמות עותקים</label>
                  <input type="number" min="1" value={breakEvenForm.printRun} onChange={e => setBreakEvenForm({ ...breakEvenForm, printRun: Math.max(1, Number(e.target.value)) })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" dir="ltr" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">מחיר מכירה (₪)</label>
                  <input type="number" min="1" value={breakEvenForm.sellPrice} onChange={e => setBreakEvenForm({ ...breakEvenForm, sellPrice: Math.max(1, Number(e.target.value)) })} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold" dir="ltr" />
                </div>
              </div>
              {(() => {
                const totalCost = Number(breakEvenForm.totalCost || 0);
                const printRun = Math.max(1, Number(breakEvenForm.printRun || 1));
                const sellPrice = Math.max(1, Number(breakEvenForm.sellPrice || 1));
                const costPerCopy = totalCost / printRun;
                const breakEvenCopies = Math.ceil(totalCost / sellPrice);
                const breakEvenPct = Math.round((breakEvenCopies / printRun) * 100);
                return (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-indigo-50 ring-1 ring-indigo-100 p-4 rounded-2xl text-center">
                        <p className="text-xs font-semibold text-indigo-700">נקודת איזון</p>
                        <p className="text-2xl font-extrabold text-indigo-900 mt-0.5">{breakEvenCopies.toLocaleString()} עותקים</p>
                        <p className="text-xs text-indigo-600">{breakEvenPct}% מהמהדורה</p>
                      </div>
                      <div className="bg-slate-50 ring-1 ring-slate-200/80 p-4 rounded-2xl text-center">
                        <p className="text-xs font-semibold text-slate-600">עלות לעותק</p>
                        <p className="text-2xl font-extrabold text-slate-900 mt-0.5">₪{costPerCopy.toFixed(2)}</p>
                        <p className="text-xs text-emerald-600 font-semibold">רווח לעותק: ₪{(sellPrice - costPerCopy).toFixed(2)}</p>
                      </div>
                    </div>
                    <table className="w-full text-right text-sm ring-1 ring-slate-200 rounded-xl overflow-hidden">
                      <thead className="bg-slate-50 text-xs border-b">
                        <tr><th className="p-2.5">תרחיש</th><th className="p-2.5 text-center">עותקים</th><th className="p-2.5 text-center">הכנסה</th><th className="p-2.5 text-center">רווח נקי</th></tr>
                      </thead>
                      <tbody className="divide-y">
                        {[50, 75, 100].map(pct => {
                          const qty = Math.round((printRun * pct) / 100);
                          const rev = qty * sellPrice;
                          const net = rev - totalCost;
                          return (
                            <tr key={pct}>
                              <td className="p-2.5 font-bold">{pct}% מהמהדורה</td>
                              <td className="p-2.5 text-center">{qty.toLocaleString()}</td>
                              <td className="p-2.5 text-center">₪{rev.toLocaleString()}</td>
                              <td className={`p-2.5 text-center font-extrabold ${net >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{net >= 0 ? '+' : ''}₪{net.toLocaleString()}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Digital Catalog Modal */}
      {isCatalogModalOpen && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-xl overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><BookMarked className="w-5 h-5 text-emerald-600" /> קטלוג דיגיטלי לשליחה</h3>
              <button onClick={() => setIsCatalogModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
                {[{ id: 'general', label: 'צרכן' }, { id: 'yeshiva', label: 'ישיבה' }, { id: 'supplier', label: 'ספקים' }].map(t => (
                  <button key={t.id} onClick={() => setCatalogPriceTier(t.id)} className={`py-2 rounded-lg text-xs font-bold transition-all ${catalogPriceTier === t.id ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}`}>{t.label}</button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={catalogOnlyInStock} onChange={e => setCatalogOnlyInStock(e.target.checked)} className="w-4 h-4 rounded" />
                הצג רק ספרים שנמצאים במלאי
              </label>
              <textarea readOnly rows="8" value={buildCatalogWhatsAppText()} className="w-full p-3.5 border border-slate-200 rounded-xl bg-slate-50 text-xs leading-relaxed" />
              <div className="grid grid-cols-2 gap-2.5">
                <button onClick={handleCopyCatalogText} className="bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"><Copy className="w-4 h-4" /> העתק לוואטסאפ</button>
                <button
                  onClick={() => {
                    setIsCatalogModalOpen(false);
                    setPrintDoc({
                      type: 'catalog',
                      docTitle: 'קטלוג ספרי הוצאת ישיבת ירוחם',
                      orderId: new Date().toLocaleDateString('he-IL'),
                      date: new Date().toLocaleDateString('he-IL'),
                      recipient: 'כלל הלקוחות והחנויות',
                      items: getCatalogBooks().map(b => ({ name: b.title, author: b.author || '', price: getCatalogBookPrice(b) }))
                    });
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Printer className="w-4 h-4" /> הדפס / שמור PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Print House Quote Modal */}
      {isAddQuoteModalOpen && (
        <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center shrink-0">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Scale className="w-5 h-5 text-indigo-600" /> הוספת הצעת מחיר מדפוס</h3>
              <button onClick={() => setIsAddQuoteModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSavePrintQuote} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-5 overflow-y-auto space-y-3 flex-1">
                <div className="grid grid-cols-2 gap-3">
                  <input required placeholder="שם הספר / הפרויקט *" value={quoteForm.projectTitle} onChange={e => setQuoteForm({ ...quoteForm, projectTitle: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-sm" />
                  <input required placeholder="שם בית הדפוס *" value={quoteForm.printerName} onChange={e => setQuoteForm({ ...quoteForm, printerName: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-sm" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input required type="number" min="1" placeholder="כמות" value={quoteForm.copies} onChange={e => setQuoteForm({ ...quoteForm, copies: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
                  <input required type="number" min="1" placeholder="מחיר כולל (₪)" value={quoteForm.totalPrice} onChange={e => setQuoteForm({ ...quoteForm, totalPrice: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                  <input type="number" min="0" placeholder="ימי אספקה" value={quoteForm.deliveryDays} onChange={e => setQuoteForm({ ...quoteForm, deliveryDays: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 p-3 rounded-xl ring-1 ring-slate-200/70">
                  <input type="checkbox" checked={quoteForm.includesVat} onChange={e => setQuoteForm({ ...quoteForm, includesVat: e.target.checked })} className="w-4 h-4 rounded" />
                  המחיר כולל מע"מ (אם לא מסומן — יתווסף 18% להשוואה אחידה)
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <input type="number" min="0" placeholder="עמודים" value={quoteForm.pages} onChange={e => setQuoteForm({ ...quoteForm, pages: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
                  <select value={quoteForm.coverType} onChange={e => setQuoteForm({ ...quoteForm, coverType: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-sm">
                    <option value="כריכה קשה">כריכה קשה</option>
                    <option value="כריכה קשה + הטבעה">כריכה קשה + הטבעה</option>
                    <option value="כריכה רכה">כריכה רכה</option>
                    <option value="סיכות (חוברת)">סיכות (חוברת)</option>
                  </select>
                  <input placeholder="סוג נייר" value={quoteForm.paperType} onChange={e => setQuoteForm({ ...quoteForm, paperType: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-sm" />
                </div>
                <textarea rows="2" placeholder="הערות והבדלים (הובלה, תנאי תשלום...)" value={quoteForm.notes} onChange={e => setQuoteForm({ ...quoteForm, notes: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" />
                <label className="flex flex-col items-center justify-center gap-1.5 border border-dashed border-indigo-300 bg-indigo-50/50 hover:bg-indigo-50 p-4 rounded-2xl cursor-pointer transition-colors">
                  <Upload className="w-5 h-5 text-indigo-600" />
                  <span className="text-xs font-bold text-indigo-800">{quoteForm.fileName || 'העלה מסמך הצעת מחיר (PDF / תמונה עד 700KB)'}</span>
                  <input type="file" accept=".pdf,image/*" onChange={handleQuoteFileUpload} className="hidden" />
                </label>
              </div>
              <div className="p-4 border-t bg-slate-50/80 flex justify-end gap-2 shrink-0">
                <button type="button" onClick={() => setIsAddQuoteModalOpen(false)} className="px-4 py-2 text-sm text-slate-600">ביטול</button>
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-xs">שמור הצעה</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Quote Document Modal */}
      {previewQuoteDoc && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-4 border-b bg-slate-50/80 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900">{previewQuoteDoc.printerName} — {previewQuoteDoc.fileName}</h3>
              <div className="flex gap-2">
                <a href={previewQuoteDoc.fileData} download={previewQuoteDoc.fileName} className="bg-indigo-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1"><Download className="w-3.5 h-3.5" /> הורד</a>
                <button onClick={() => setPreviewQuoteDoc(null)} className="p-1.5 bg-white ring-1 ring-slate-200 rounded-xl"><X className="w-4 h-4 text-slate-500" /></button>
              </div>
            </div>
            <div className="p-4 bg-slate-100 flex-1 overflow-auto flex items-center justify-center min-h-[400px]">
              {previewQuoteDoc.fileType?.startsWith('image/') ? (
                <img src={previewQuoteDoc.fileData} alt={previewQuoteDoc.fileName} className="max-w-full max-h-[70vh] rounded-xl shadow-sm" />
              ) : previewQuoteDoc.fileType === 'application/pdf' ? (
                <iframe src={previewQuoteDoc.fileData} title={previewQuoteDoc.fileName} className="w-full h-[70vh] bg-white rounded-xl" />
              ) : (
                <a href={previewQuoteDoc.fileData} download={previewQuoteDoc.fileName} className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold text-sm">הורד לצפייה</a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Print Document Preview Modal */}
      {printDoc && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-4 border-b bg-slate-50/80 flex justify-between items-center print:hidden">
              <h3 className="font-extrabold text-slate-900">{printDoc.docTitle}</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleShareBrandedDocWhatsApp(printDoc, false)}
                  className="bg-[#0F172A] hover:bg-slate-800 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <ImageIcon className="w-4 h-4" /> שלח כתמונה ממותגת לוואטסאפ
                </button>
                <button
                  type="button"
                  onClick={() => handleShareBrandedDocWhatsApp(printDoc, true)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> PNG
                </button>
                <button
                  type="button"
                  onClick={() => setSignatureModalTarget({
                    recipient: printDoc.recipient,
                    onSave: (sigDataUrl, signerName) => {
                      setPrintDoc(prev => prev ? { ...prev, signatureData: sigDataUrl, signerName, signedAt: new Date().toLocaleString('he-IL') } : prev);
                      logAuditAction('משלוחים', `חתימת ספק על ${printDoc.docTitle}`, `נחתם ע"י: ${signerName || printDoc.recipient}`);
                      showToast('החתימה הדיגיטלית הוטמעה במסמך!', 'success');
                    }
                  })}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <PenTool className="w-4 h-4" /> החתם ספק / שליח
                </button>
                <button onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"><Printer className="w-4 h-4" /> הדפס / שמור PDF</button>
                <button onClick={() => setPrintDoc(null)} className="p-1.5 bg-white ring-1 ring-slate-200 rounded-xl"><X className="w-4 h-4 text-slate-500" /></button>
              </div>
            </div>
            <div className="print-paper-surface p-6 overflow-y-auto space-y-4">
              <div className="border-b pb-4 flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">הוצאת ספרי ישיבת ירוחם</h2>
                  <p className="text-sm text-slate-600 mt-1">{printDoc.docTitle}</p>
                </div>
                <div className="text-left text-xs text-slate-500">
                  <p>תאריך: {printDoc.date}</p>
                  <p>מספר: {printDoc.orderId}</p>
                </div>
              </div>
              <p className="text-sm"><strong>לכבוד:</strong> {printDoc.recipient}</p>
              {printDoc.type === 'price_tags' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {(printDoc.items || []).map((item, idx) => (
                    <div key={idx} className="border-2 border-dashed border-stone-400 rounded-xl p-3 text-center space-y-1.5 bg-[#FAF8F5]">
                      <span className="text-[10px] font-bold text-[#3D4A26] block">הוצאת ספרי ישיבת ירוחם</span>
                      <h4 className="font-editorial font-extrabold text-sm text-stone-900 leading-snug min-h-[38px] flex items-center justify-center">{item.name}</h4>
                      <div className="border-t border-stone-300 pt-1.5 flex justify-around text-xs">
                        <div>
                          <span className="text-[10px] text-stone-500 block">תלמיד ישיבה</span>
                          <strong className="text-base text-emerald-800">₪{item.yeshivaPrice}</strong>
                        </div>
                        <div className="border-r border-stone-300 pr-2">
                          <span className="text-[10px] text-stone-500 block">אורח / צרכן</span>
                          <strong className="text-base text-stone-900">₪{item.generalPrice}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
              <table className="w-full text-right border-collapse border border-slate-200 text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="border border-slate-200 p-2">#</th>
                    <th className="border border-slate-200 p-2">שם הספר</th>
                    {printDoc.type === 'catalog' ? (
                      <>
                        <th className="border border-slate-200 p-2">מחבר</th>
                        <th className="border border-slate-200 p-2 text-center">מחיר</th>
                      </>
                    ) : (
                      <>
                        <th className="border border-slate-200 p-2 text-center">כמות</th>
                        {printDoc.type === 'supplier_delivery' && (
                          <>
                            <th className="border border-slate-200 p-2 text-center">מחיר ליח'</th>
                            <th className="border border-slate-200 p-2 text-center">סה"כ</th>
                          </>
                        )}
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {(printDoc.items || []).map((item, idx) => (
                    <tr key={idx}>
                      <td className="border border-slate-200 p-2 text-center">{idx + 1}</td>
                      <td className="border border-slate-200 p-2 font-medium">{item.name}</td>
                      {printDoc.type === 'catalog' ? (
                        <>
                          <td className="border border-slate-200 p-2 text-slate-600">{item.author || '—'}</td>
                          <td className="border border-slate-200 p-2 text-center font-bold">
                            {Number(item.price) > 0 ? `₪${Number(item.price).toLocaleString()}` : 'בתיאום'}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="border border-slate-200 p-2 text-center font-bold">{item.quantity}</td>
                          {printDoc.type === 'supplier_delivery' && (
                            <>
                              <td className="border border-slate-200 p-2 text-center">₪{Number(item.price || 0).toLocaleString()}</td>
                              <td className="border border-slate-200 p-2 text-center font-bold">₪{Number(item.lineTotal || 0).toLocaleString()}</td>
                            </>
                          )}
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              )}
              {printDoc.notes && (
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <strong>הערות:</strong> {printDoc.notes}
                </p>
              )}
              {printDoc.totalAmount > 0 && (
                <div className="bg-slate-100 p-3.5 rounded-xl flex justify-between items-center font-extrabold text-slate-900">
                  <span>סה"כ לתשלום:</span>
                  <span>₪{Number(printDoc.totalAmount).toLocaleString()}</span>
                </div>
              )}
              {printDoc.signatureData && (
                <div className="border-t pt-4 mt-4 flex items-center justify-between gap-4">
                  <div className="text-xs text-slate-600">
                    <p className="font-extrabold text-slate-900">אישור קבלת סחורה בחתימה דיגיטלית</p>
                    <p>שם החותם: <strong>{printDoc.signerName || printDoc.recipient}</strong></p>
                    <p>תאריך ושעה: {printDoc.signedAt}</p>
                  </div>
                  <div className="border border-slate-300 rounded-xl p-2 bg-white">
                    <img src={printDoc.signatureData} alt="חתימת ספק" className="h-16 object-contain" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Audit Log / Activity History Modal */}
      {isAuditModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[95] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Activity className="w-5 h-5 text-indigo-600" /> יומן תנועות וביקורת (Audit Log)</h3>
                <p className="text-xs text-slate-500 mt-0.5">תיעוד כרונולוגי של פעולות מלאי, מכירות ואיפוסים בצוות</p>
              </div>
              <button onClick={() => setIsAuditModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 overflow-y-auto space-y-2 flex-1">
              {auditLogs.length === 0 ? (
                <p className="text-center text-slate-400 text-xs py-10">עדיין לא נרשמו פעולות ביומן הביקורת.</p>
              ) : (
                auditLogs.map(log => (
                  <div key={log.id} className="p-3 bg-slate-50/90 rounded-xl ring-1 ring-slate-200/70 flex justify-between items-start gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-md text-[10px]">{log.category}</span>
                        <span className="font-bold text-slate-900">{log.action}</span>
                      </div>
                      {log.details && <p className="text-slate-600 mt-1">{log.details}</p>}
                    </div>
                    <div className="text-left shrink-0 text-[11px] text-slate-400">
                      <span className="font-bold text-slate-600 block">{log.user}</span>
                      <span>{log.date}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bulk Picking List Modal (רשימת ליקוט מרוכזת למשלוחים) */}
      {isPickingListOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[95] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-xl max-h-[88vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><ClipboardCheck className="w-5 h-5 text-amber-600" /> רשימת ליקוט מרוכזת ({pendingOrders.length} הזמנות פתוחות)</h3>
                <p className="text-xs text-slate-500 mt-0.5">סמן וי תוך כדי איסוף הספרים מהמדפים במחסן</p>
              </div>
              <button onClick={() => setIsPickingListOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 overflow-y-auto space-y-2.5 flex-1">
              {aggregatedPickingItems.length === 0 ? (
                <p className="text-center text-slate-400 py-8 text-sm">אין פריטים לליקוט כרגע.</p>
              ) : (
                aggregatedPickingItems.map(item => {
                  const isChecked = Boolean(pickedBookIds[item.key]);
                  return (
                    <label
                      key={item.key}
                      className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        isChecked ? 'bg-emerald-50/80 border-emerald-300 opacity-75' : 'bg-slate-50/90 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={e => setPickedBookIds(prev => ({ ...prev, [item.key]: e.target.checked }))}
                          className="w-5 h-5 rounded text-emerald-600"
                        />
                        <div>
                          <span className={`font-extrabold text-sm block ${isChecked ? 'line-through text-slate-500' : 'text-slate-900'}`}>{item.title}</span>
                          <span className="text-[11px] text-slate-500">מופיע ב-{item.ordersCount} הזמנות {item.warehouseStock !== null ? `· במחסן: ${item.warehouseStock}` : ''}</span>
                        </div>
                      </div>
                      <span className="bg-indigo-600 text-white font-extrabold text-sm px-3 py-1 rounded-xl shrink-0">×{item.totalQty}</span>
                    </label>
                  );
                })
              )}
            </div>
            <div className="p-4 border-t bg-slate-50/80 flex justify-between items-center gap-2 shrink-0">
              <button type="button" onClick={() => setPickedBookIds({})} className="text-xs font-bold text-slate-500 hover:text-rose-600">נקה סימונים</button>
              <button
                type="button"
                onClick={() => {
                  setIsPickingListOpen(false);
                  setPrintDoc({
                    type: 'packing_slip',
                    docTitle: `רשימת ליקוט מרוכזת (${pendingOrders.length} הזמנות)`,
                    orderId: new Date().toLocaleDateString('he-IL'),
                    date: new Date().toLocaleDateString('he-IL'),
                    recipient: 'צוות מחסן — הוצאת ספרי ישיבת ירוחם',
                    items: aggregatedPickingItems.map(i => ({ name: i.title, quantity: i.totalQty }))
                  });
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> הדפס רשימת ליקוט
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receive Print Run Modal (קליטת משלוח חדש מהדפוס) */}
      {isPrintReceiptModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[95] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-md overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><PackagePlus className="w-5 h-5 text-teal-600" /> קליטת משלוח חדש מבית הדפוס</h3>
                <p className="text-xs text-slate-500 mt-0.5">מוסיף עותקים למחסן הראשי ומעדכן את עלות ההפקה לעותק</p>
              </div>
              <button onClick={() => setIsPrintReceiptModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleReceivePrintRun} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">בחר ספר *</label>
                <select
                  required
                  value={printReceiptForm.bookId}
                  onChange={e => setPrintReceiptForm({ ...printReceiptForm, bookId: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold"
                >
                  <option value="">בחר ספר...</option>
                  {[...inventoryList].sort((a, b) => a.title.localeCompare(b.title, 'he')).map(b => (
                    <option key={b.id} value={b.id}>{b.title} (במחסן כעת: {b.publisherStock})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">כמות עותקים שהגיעה *</label>
                  <input required type="number" min="1" value={printReceiptForm.quantity} onChange={e => setPrintReceiptForm({ ...printReceiptForm, quantity: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">עלות הדפסה כוללת (₪)</label>
                  <input type="number" min="0" step="0.01" placeholder="אופציונלי" value={printReceiptForm.totalCost} onChange={e => setPrintReceiptForm({ ...printReceiptForm, totalCost: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold" dir="ltr" />
                </div>
              </div>
              {Number(printReceiptForm.quantity) > 0 && Number(printReceiptForm.totalCost) > 0 && (
                <div className="bg-teal-50 border border-teal-200 p-3 rounded-xl text-xs font-bold text-teal-900 flex justify-between">
                  <span>עלות הפקה מחושבת לעותק:</span>
                  <span>₪{(Number(printReceiptForm.totalCost) / Number(printReceiptForm.quantity)).toFixed(2)}</span>
                </div>
              )}
              <input placeholder="שם מהדורה (למשל: הדפסה שנייה תשפ״ז)" value={printReceiptForm.editionName} onChange={e => setPrintReceiptForm({ ...printReceiptForm, editionName: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" />
              <button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-xl font-bold text-sm shadow-xs">אשר קליטה ועדכן מלאי</button>
            </form>
          </div>
        </div>
      )}

      {/* Command Palette / Quick Search Modal (Ctrl+K) */}
      {isCommandOpen && (() => {
        const q = commandQuery.trim().toLowerCase();
        const matchingTabs = navItems.filter(i => !q || i.label.toLowerCase().includes(q));
        const matchingBooks = q ? inventoryList.filter(b => (b.title || '').toLowerCase().includes(q)).slice(0, 5) : [];
        const matchingSuppliers = q ? suppliersList.filter(s => (s.name || '').toLowerCase().includes(q)).slice(0, 4) : [];

        return (
          <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm z-[95] flex items-start justify-center pt-[12vh] p-4" onClick={() => setIsCommandOpen(false)}>
            <div className="glass-panel bg-white/95 rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-xl overflow-hidden" dir="rtl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-100">
                <Search className="w-5 h-5 text-[#3D4A26] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={commandQuery}
                  onChange={e => setCommandQuery(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && commandQuery.trim().length >= 3 && matchingTabs.length === 0 && matchingBooks.length === 0 && matchingSuppliers.length === 0) {
                      setIsCommandOpen(false);
                      setIsAiAssistantOpen(true);
                      handleAskAiAssistant(commandQuery.trim());
                    }
                  }}
                  placeholder="קפוץ למסך, חפש ספר/ספק, או הקרא/כתוב פקודה ל-AI..."
                  className="flex-1 bg-transparent text-sm font-medium outline-none"
                />
                <button
                  type="button"
                  onClick={() => { setIsCommandOpen(false); setIsAiAssistantOpen(true); handleStartVoiceRecognition(); }}
                  className="px-2.5 py-1.5 rounded-xl bg-[#3D4A26] hover:bg-[#4E5E31] text-amber-50 text-xs font-bold flex items-center gap-1.5 shrink-0"
                  title="הפעלת פקודה קולית ב-AI"
                >
                  <Mic className="w-3.5 h-3.5" /> קולי
                </button>
                <button onClick={() => setIsCommandOpen(false)} className="text-[11px] font-mono bg-slate-100 text-slate-500 px-2 py-1 rounded-lg">ESC</button>
              </div>
              {isRecordingAudio && (
                <div className="px-5 py-2.5 bg-[#0F172A] text-white flex items-center justify-between gap-3 text-xs">
                  <span className="font-bold flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" /> מאזין בעברית: {liveTranscript || '...'}</span>
                  <div className="flex items-center gap-1 h-4">
                    {(Array.isArray(waveformLevels) ? waveformLevels : [25, 50, 80, 40]).slice(0, 8).map((lvl, idx) => (
                      <span key={idx} className="w-1 rounded-full bg-emerald-400" style={{ height: `${Math.max(25, Math.min(100, Number(lvl || 30)))}%` }} />
                    ))}
                  </div>
                </div>
              )}
              <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
                {matchingTabs.length > 0 && (
                  <div className="space-y-1">
                    <p className="px-3 text-[11px] font-bold text-slate-400">ניווט מהיר בין מסכים</p>
                    {matchingTabs.map(item => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => { setActiveTab(item.id); setIsCommandOpen(false); }}
                          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-indigo-50/80 text-sm font-bold text-slate-700 hover:text-indigo-700 transition-colors"
                        >
                          <span className="flex items-center gap-3"><Icon className="w-4 h-4 text-indigo-500" /> {item.label}</span>
                          <span className="text-[11px] text-slate-400 font-normal">{item.group}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {matchingBooks.length > 0 && (
                  <div className="space-y-1">
                    <p className="px-3 text-[11px] font-bold text-slate-400">ספרים במלאי</p>
                    {matchingBooks.map(book => (
                      <button
                        key={book.id}
                        onClick={() => { setSearchQuery(book.title); setActiveTab('inventory'); setIsCommandOpen(false); }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-emerald-50/70 text-sm text-slate-700 transition-colors"
                      >
                        <span className="font-bold flex items-center gap-2.5"><BookOpen className="w-4 h-4 text-emerald-600" /> {book.title}</span>
                        <span className="text-xs text-slate-500">במחסן: {book.publisherStock}</span>
                      </button>
                    ))}
                  </div>
                )}

                {matchingSuppliers.length > 0 && (
                  <div className="space-y-1">
                    <p className="px-3 text-[11px] font-bold text-slate-400">ספקים וחנויות</p>
                    {matchingSuppliers.map(sup => (
                      <button
                        key={sup.id}
                        onClick={() => { setSupplierSearch(sup.name); setActiveTab('suppliers'); setIsCommandOpen(false); }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-amber-50/70 text-sm text-slate-700 transition-colors"
                      >
                        <span className="font-bold flex items-center gap-2.5"><Truck className="w-4 h-4 text-amber-600" /> {sup.name}</span>
                        <span className="text-xs text-slate-500">{sup.phone || ''}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-1 pt-2 border-t border-slate-100">
                  <p className="px-3 text-[11px] font-bold text-slate-400">פעולות מהירות</p>
                  <button
                    onClick={() => { setIsCommandOpen(false); setIsBoxCalcOpen(true); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-indigo-50 text-sm font-bold text-indigo-700 transition-colors"
                  >
                    <Boxes className="w-4 h-4" /> פתח מחשבון משקל שילוח ואריזה
                  </button>
                  <button
                    onClick={() => { createAutoSnapshot('נקודת שחזור מהירה', false); setIsCommandOpen(false); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-emerald-50 text-sm font-bold text-emerald-700 transition-colors"
                  >
                    <Zap className="w-4 h-4" /> צור נקודת שחזור (גיבוי) עכשיו
                  </button>
                  <button
                    onClick={() => { setDarkMode(!darkMode); setIsCommandOpen(false); }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-indigo-50 text-sm font-bold text-indigo-700 transition-colors"
                  >
                    {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />} החלף ל{darkMode ? 'מצב יום (בהיר)' : 'מצב לילה (כהה)'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* כרטסת ספר 360° — מגירה צדדית (Slide-Over Drawer) */}
      {drawerBook360 && (() => {
        const liveBook = inventoryList.find(b => b.id === drawerBook360.id) || drawerBook360;
        const totalStock = calculateTotalStock(liveBook);
        const effPrices = getEffectiveBookPrices(liveBook);
        const seriesBadge = getBookSeriesBadge(liveBook.title);
        const normTarget = normalizeBookTitle(liveBook.title);

        let soldPos = 0;
        posSales.forEach(s => (s.items || []).forEach(it => {
          if (it.bookId === liveBook.id || normalizeBookTitle(it.title) === normTarget) soldPos += Number(it.qty || 0);
        }));
        let soldWeb = 0;
        ordersList.filter(o => !o.isTest).forEach(o => (o.items || []).forEach(it => {
          if (normalizeBookTitle(it.name) === normTarget) soldWeb += Number(it.quantity || 0);
        }));
        let soldSuppliers = 0;
        supplierLogs.filter(l => l.type !== 'return').forEach(log => {
          String(log.details || '').split('\n').forEach(line => {
            const m = line.match(/^\d+\.\s*(.+?)\s*[—–-]\s*(\d+)\s*עותקים/);
            if (m && normalizeBookTitle(m[1]) === normTarget) soldSuppliers += Number(m[2] || 0);
          });
        });

        const totalSoldAllChannels = soldPos + soldWeb + soldSuppliers;
        const estimatedDailyRate = totalSoldAllChannels > 0 ? Math.max(0.1, totalSoldAllChannels / 60) : 0;
        const estimatedDaysLeft = estimatedDailyRate > 0 ? Math.round(totalStock / estimatedDailyRate) : null;

        return (
          <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs z-[95] flex justify-end" onClick={() => setDrawerBook360(null)}>
            <div className="animate-drawer-slide bg-white w-full max-w-lg h-full shadow-2xl flex flex-col overflow-hidden" dir="rtl" onClick={e => e.stopPropagation()}>
              <div className="p-5 border-b bg-gradient-to-l from-indigo-900 to-slate-900 text-white flex justify-between items-start shrink-0">
                <div>
                  <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider">כרטסת ספר 360°</span>
                  <h3 className="text-xl font-extrabold mt-0.5 leading-snug">{liveBook.title}</h3>
                  <p className="text-xs text-slate-300 mt-1">{liveBook.author || 'הוצאת ישיבת ירוחם'} {seriesBadge ? `· סדרת ${seriesBadge.label}` : ''}</p>
                </div>
                <button onClick={() => setDrawerBook360(null)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"><X className="w-4 h-4" /></button>
              </div>

              <div className="p-5 overflow-y-auto space-y-5 flex-1">
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-indigo-50 p-3 rounded-2xl ring-1 ring-indigo-100">
                    <span className="text-[11px] font-bold text-indigo-700 block">במחסן הראשי</span>
                    <span className="text-2xl font-extrabold text-indigo-900">{Number(liveBook.publisherStock || 0).toLocaleString()}</span>
                  </div>
                  <div className="bg-emerald-50 p-3 rounded-2xl ring-1 ring-emerald-100">
                    <span className="text-[11px] font-bold text-emerald-700 block">אצל ספקים</span>
                    <span className="text-2xl font-extrabold text-emerald-900">{calculateSuppliersStock(liveBook).toLocaleString()}</span>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-2xl ring-1 ring-purple-100">
                    <span className="text-[11px] font-bold text-purple-700 block">סה"כ נמכרו</span>
                    <span className="text-2xl font-extrabold text-purple-900">{totalSoldAllChannels.toLocaleString()}</span>
                  </div>
                </div>

                {/* תחזית אזילת מלאי אוטומטית */}
                <div className="bg-amber-50/80 border border-amber-200 p-4 rounded-2xl space-y-1">
                  <h4 className="font-extrabold text-amber-900 text-xs flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-amber-600" /> תחזית קצב מכירה ואזילת מלאי
                  </h4>
                  {estimatedDaysLeft !== null ? (
                    <p className="text-xs text-amber-800 leading-relaxed">
                      לפי קצב המכירה הנוכחי (~{estimatedDailyRate.toFixed(1)} עותקים ליום), המלאי הקיים יספיק לכ-<strong>{estimatedDaysLeft} ימים</strong>.
                    </p>
                  ) : (
                    <p className="text-xs text-amber-800">עדיין אין מספיק נתוני מכירה לחישוב תחזית ימים עד אזילה.</p>
                  )}
                </div>

                {/* התפלגות מכירות לפי ערוצים */}
                <div className="bg-slate-50/90 p-4 rounded-2xl ring-1 ring-slate-200/70 space-y-2 text-xs">
                  <h4 className="font-extrabold text-slate-800">התפלגות מכירות מתועדות</h4>
                  <div className="flex justify-between"><span>מכירות בדוכן (קופה):</span><strong>{soldPos} עותקים</strong></div>
                  <div className="flex justify-between"><span>הזמנות מהאתר:</span><strong>{soldWeb} עותקים</strong></div>
                  <div className="flex justify-between"><span>אספקה ומכירות ספקים:</span><strong>{soldSuppliers} עותקים</strong></div>
                  <div className="border-t pt-2 mt-2 flex justify-between text-slate-600">
                    <span>עלות הפקה לעותק: <strong>₪{Number(liveBook.productionCost || 0).toFixed(2)}</strong></span>
                    <span>מחירון: <strong>₪{effPrices.general} / ₪{effPrices.supplier} / ₪{effPrices.yeshiva}</strong></span>
                  </div>
                </div>

                {/* מלאי אצל ספקים */}
                <div className="space-y-2">
                  <h4 className="font-extrabold text-slate-800 text-xs">פירוט מלאי אצל ספקים וחנויות</h4>
                  {(liveBook.breakdown || []).filter(r => Number(r.amount) > 0).length === 0 ? (
                    <p className="text-xs text-slate-400 bg-slate-50 p-3 rounded-xl">אין עותקים אצל ספקים כרגע.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {(liveBook.breakdown || []).filter(r => Number(r.amount) > 0).map((r, i) => (
                        <div key={i} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl text-xs">
                          <span className="font-bold text-slate-700">{r.location}</span>
                          <span className="bg-indigo-100 text-indigo-800 font-extrabold px-2.5 py-0.5 rounded-lg">{r.amount} עותקים</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* היסטוריית מהדורות */}
                <div className="space-y-2">
                  <h4 className="font-extrabold text-slate-800 text-xs">היסטוריית הדפסות ומהדורות</h4>
                  <div className="space-y-1.5">
                    {(liveBook.editions || []).map((ed, i) => (
                      <div key={i} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl text-xs">
                        <span className="font-bold text-slate-700">{ed.name}</span>
                        <span className="text-slate-500">{ed.printRun ? `${Number(ed.printRun).toLocaleString()} עותקים` : 'מהדורה קיימת'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {userRole === 'admin' && (
                <div className="p-4 border-t bg-slate-50/80 flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const target = liveBook;
                      setDrawerBook360(null);
                      setEditingBook({
                        ...target,
                        prices: { catalog: 0, general: 0, supplier: 0, yeshiva: 0, yeshivaGuest: target.prices?.yeshiva || 0, ...(target.prices || {}) },
                        editions: target.editions?.length ? target.editions : [{ name: 'מהדורה 1', printRun: 0 }],
                        breakdown: target.breakdown || []
                      });
                    }}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Edit className="w-4 h-4" /> ערוך פרטי ספר ומחירים
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* מודאל חתימה דיגיטלית של ספק על תעודת משלוח */}
      {signatureModalTarget && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-md overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><PenTool className="w-5 h-5 text-emerald-600" /> חתימה דיגיטלית על קבלת משלוח</h3>
              <button onClick={() => setSignatureModalTarget(null)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-3.5">
              <p className="text-xs text-slate-500">חתום באצבע או בעכבר בתוך המסגרת לאישור קבלת הספרים ({signatureModalTarget.recipient}):</p>
              <div className="border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 overflow-hidden touch-none">
                <canvas
                  ref={signatureCanvasRef}
                  width={380}
                  height={160}
                  className="w-full h-40 block cursor-crosshair"
                  onMouseDown={e => {
                    const canvas = signatureCanvasRef.current;
                    if (!canvas) return;
                    const rect = canvas.getBoundingClientRect();
                    const ctx = canvas.getContext('2d');
                    ctx.lineWidth = 2.5;
                    ctx.lineCap = 'round';
                    ctx.strokeStyle = '#0F172A';
                    ctx.beginPath();
                    ctx.moveTo(((e.clientX - rect.left) / rect.width) * canvas.width, ((e.clientY - rect.top) / rect.height) * canvas.height);
                    isDrawingSigRef.current = true;
                  }}
                  onMouseMove={e => {
                    if (!isDrawingSigRef.current || !signatureCanvasRef.current) return;
                    const canvas = signatureCanvasRef.current;
                    const rect = canvas.getBoundingClientRect();
                    const ctx = canvas.getContext('2d');
                    ctx.lineTo(((e.clientX - rect.left) / rect.width) * canvas.width, ((e.clientY - rect.top) / rect.height) * canvas.height);
                    ctx.stroke();
                  }}
                  onMouseUp={() => { isDrawingSigRef.current = false; }}
                  onMouseLeave={() => { isDrawingSigRef.current = false; }}
                  onTouchStart={e => {
                    const canvas = signatureCanvasRef.current;
                    const touch = e.touches?.[0];
                    if (!canvas || !touch) return;
                    const rect = canvas.getBoundingClientRect();
                    const ctx = canvas.getContext('2d');
                    ctx.lineWidth = 2.5;
                    ctx.lineCap = 'round';
                    ctx.strokeStyle = '#0F172A';
                    ctx.beginPath();
                    ctx.moveTo(((touch.clientX - rect.left) / rect.width) * canvas.width, ((touch.clientY - rect.top) / rect.height) * canvas.height);
                    isDrawingSigRef.current = true;
                  }}
                  onTouchMove={e => {
                    const touch = e.touches?.[0];
                    if (!isDrawingSigRef.current || !signatureCanvasRef.current || !touch) return;
                    const canvas = signatureCanvasRef.current;
                    const rect = canvas.getBoundingClientRect();
                    const ctx = canvas.getContext('2d');
                    ctx.lineTo(((touch.clientX - rect.left) / rect.width) * canvas.width, ((touch.clientY - rect.top) / rect.height) * canvas.height);
                    ctx.stroke();
                  }}
                  onTouchEnd={() => { isDrawingSigRef.current = false; }}
                />
              </div>
              <div className="flex justify-between items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const canvas = signatureCanvasRef.current;
                    if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-rose-600 px-3 py-2"
                >
                  נקה חתימה
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const canvas = signatureCanvasRef.current;
                    if (!canvas) return;
                    const dataUrl = canvas.toDataURL('image/png');
                    signatureModalTarget.onSave(dataUrl, signatureModalTarget.recipient);
                    setSignatureModalTarget(null);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs"
                >
                  אשר והטמע חתימה
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* מודאל שחרור מצב דוכן (סיסמת מנהל/משתמש) */}
      {isKioskUnlockOpen && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-sm overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Unlock className="w-5 h-5 text-amber-600" /> שחרור מצב דוכן</h3>
              <button onClick={() => setIsKioskUnlockOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <form
              onSubmit={e => {
                e.preventDefault();
                if (kioskUnlockPass === currentUser?.password || usersList.some(u => u.role === 'admin' && u.password === kioskUnlockPass)) {
                  setIsKioskMode(false);
                  setIsKioskUnlockOpen(false);
                  setKioskUnlockPass('');
                  showToast('מצב הניהול שוחרר בהצלחה!', 'success');
                } else {
                  showToast('סיסמה שגויה — לא ניתן לשחרר נעילה.', 'error');
                }
              }}
              className="p-5 space-y-3.5"
            >
              <p className="text-xs text-slate-600">הזן את סיסמת המשתמש שלך כדי לחזור למערכת הניהול המלאה:</p>
              <input
                required
                type="password"
                autoFocus
                value={kioskUnlockPass}
                onChange={e => setKioskUnlockPass(e.target.value)}
                placeholder="סיסמת מנהל / משתמש..."
                className="w-full p-3 border border-slate-200 rounded-xl text-sm"
                dir="ltr"
              />
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-xs font-bold">שחרר נעילה</button>
            </form>
          </div>
        </div>
      )}

      {/* מודאל קישור וברקוד QR לתשלום (פייבוקס + סליקת אשראי/ביט) */}
      {paymentModalData && (() => {
        const activeLink = selectedPaymentChannel === 'paybox'
          ? (paymentLinks.paybox || DEFAULT_PAYBOX_LINK)
          : (paymentLinks.creditBit || DEFAULT_CREDIT_BIT_LINK);
        const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(activeLink)}`;
        const whatsappMsg =
          `📚 *${paymentModalData.title} — הוצאת ספרי ישיבת ירוחם*\n` +
          `${paymentModalData.buyer ? `לכבוד: ${paymentModalData.buyer}\n` : ''}` +
          `\n${(paymentModalData.items || []).join('\n')}\n\n` +
          `*סה"כ לתשלום: ₪${Number(paymentModalData.total || 0).toLocaleString()}*\n\n` +
          `💳 *לתשלום באשראי / ביט:*\n${paymentLinks.creditBit || DEFAULT_CREDIT_BIT_LINK}\n\n` +
          `📱 *לתשלום בפייבוקס (PayBox):*\n${paymentLinks.paybox || DEFAULT_PAYBOX_LINK}`;

        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><QrCode className="w-5 h-5 text-indigo-600" /> קישור וברקוד QR לתשלום</h3>
                  <p className="text-xs text-slate-500 mt-0.5">סרוק במקום או שלח ללקוח בוואטסאפ</p>
                </div>
                <button onClick={() => setPaymentModalData(null)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4 flex-1 text-center">
                <div className="bg-emerald-50 ring-1 ring-emerald-200 p-3.5 rounded-2xl">
                  <span className="text-xs font-bold text-emerald-800 block">סכום לתשלום</span>
                  <span className="text-3xl font-black text-emerald-700">₪{Number(paymentModalData.total || 0).toLocaleString()}</span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setSelectedPaymentChannel('creditBit')}
                    className={`py-2 rounded-xl text-xs font-extrabold transition-all ${selectedPaymentChannel === 'creditBit' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}`}
                  >
                    סליקת אשראי / ביט
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPaymentChannel('paybox')}
                    className={`py-2 rounded-xl text-xs font-extrabold transition-all ${selectedPaymentChannel === 'paybox' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'}`}
                  >
                    פייבוקס (PayBox)
                  </button>
                </div>

                <div className="bg-white p-4 rounded-2xl ring-1 ring-slate-200 inline-block shadow-xs">
                  <img src={qrImgUrl} alt="QR לתשלום" className="w-48 h-48 mx-auto rounded-xl" />
                  <p className="text-[11px] font-bold text-slate-500 mt-2">
                    {selectedPaymentChannel === 'paybox' ? 'סריקה לתשלום מהיר בפייבוקס' : 'סריקה לתשלום באשראי או ביט'}
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl ring-1 ring-slate-200 text-right">
                  <input readOnly value={activeLink} className="flex-1 bg-transparent text-xs font-mono text-indigo-700 outline-none" dir="ltr" />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(activeLink);
                      showToast('קישור התשלום הועתק!', 'success');
                    }}
                    className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold shrink-0"
                  >
                    העתק
                  </button>
                </div>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(whatsappMsg)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-2xl font-extrabold text-xs flex items-center justify-center gap-2 shadow-md"
                >
                  <Share2 className="w-4 h-4" /> שלח פירוט + שני קישורי תשלום בוואטסאפ
                </a>
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל דוח סיכום יומי אוטומטי */}
      {isDailyReportOpen && (() => {
        const reportText =
          `📊 *דוח סיכום מכירות יומי — הוצאת ספרי ישיבת ירוחם*\n` +
          `תאריך: ${dailySummaryData.dateLabel}\n\n` +
          `💰 *סה"כ פדיון יומי: ₪${dailySummaryData.grandTotal.toLocaleString()}*\n` +
          `• מכירות בדוכן (${dailySummaryData.posCount} עסקאות): ₪${dailySummaryData.posTotal.toLocaleString()}\n` +
          `• הזמנות מהאתר (${dailySummaryData.ordersCount} הזמנות): ₪${dailySummaryData.webTotal.toLocaleString()}\n\n` +
          `💳 *פירוט אמצעי תשלום בדוכן:*\n` +
          Object.entries(dailySummaryData.byPayment).map(([k, v]) => `• ${k}: ₪${Number(v).toLocaleString()}`).join('\n') +
          `\n\n📚 *ספרים שיצאו היום:*\n` +
          (dailySummaryData.booksSold.length > 0
            ? dailySummaryData.booksSold.map(b => `• ${b.title} — ${b.qty} עותקים`).join('\n')
            : '• לא נרשמו מכירות ספרים היום');

        return (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[95] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-lg overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><FileText className="w-5 h-5 text-sky-600" /> דוח סיכום יומי ({dailySummaryData.dateLabel})</h3>
                <button onClick={() => setIsDailyReportOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-emerald-50 p-3 rounded-2xl ring-1 ring-emerald-200">
                    <span className="text-[11px] font-bold text-emerald-700 block">סה"כ יומי</span>
                    <span className="text-xl font-black text-emerald-900">₪{dailySummaryData.grandTotal.toLocaleString()}</span>
                  </div>
                  <div className="bg-indigo-50 p-3 rounded-2xl ring-1 ring-indigo-200">
                    <span className="text-[11px] font-bold text-indigo-700 block">דוכן ({dailySummaryData.posCount})</span>
                    <span className="text-xl font-black text-indigo-900">₪{dailySummaryData.posTotal.toLocaleString()}</span>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-2xl ring-1 ring-purple-200">
                    <span className="text-[11px] font-bold text-purple-700 block">אתר ({dailySummaryData.ordersCount})</span>
                    <span className="text-xl font-black text-purple-900">₪{dailySummaryData.webTotal.toLocaleString()}</span>
                  </div>
                </div>
                <textarea readOnly rows="9" value={reportText} className="w-full p-3.5 border border-slate-200 rounded-2xl bg-slate-50 text-xs leading-relaxed" />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(reportText);
                      showToast('הדוח היומי הועתק לוואטסאפ!', 'success');
                    }}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-4 h-4" /> העתק לוואטסאפ
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(reportText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-4 h-4" /> שלח בוואטסאפ
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל ניהול תמלוגי מחברים */}
      {isRoyaltiesModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[95] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Percent className="w-5 h-5 text-purple-600" /> חישוב תמלוגי מחברים</h3>
                <p className="text-xs text-slate-500 mt-0.5">מחושב אוטומטית לפי אחוז התמלוג שהוגדר לכל ספר והמכירות בפועל</p>
              </div>
              <button onClick={() => setIsRoyaltiesModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {salesAnalytics.royaltyRows.length === 0 ? (
                <div className="bg-slate-50 p-8 rounded-2xl text-center text-xs text-slate-500 space-y-1">
                  <p className="font-bold text-slate-700">אין כרגע תמלוגים לתשלום</p>
                  <p>כדי להפעיל חישוב תמלוגים, ערוך ספר במלאי והזן לו אחוז תמלוג למחבר.</p>
                </div>
              ) : (
                <table className="w-full text-right text-xs ring-1 ring-slate-200 rounded-2xl overflow-hidden">
                  <thead className="bg-slate-50 border-b text-slate-600">
                    <tr>
                      <th className="p-3">ספר</th>
                      <th className="p-3">מחבר</th>
                      <th className="p-3 text-center">נמכרו</th>
                      <th className="p-3 text-center">הכנסות</th>
                      <th className="p-3 text-center">% תמלוג</th>
                      <th className="p-3 text-center">לתשלום</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {salesAnalytics.royaltyRows.map(r => (
                      <tr key={r.id}>
                        <td className="p-3 font-bold text-slate-800">{r.title}</td>
                        <td className="p-3 text-slate-600">{r.author}</td>
                        <td className="p-3 text-center">{r.units}</td>
                        <td className="p-3 text-center">₪{Math.round(r.revenue).toLocaleString()}</td>
                        <td className="p-3 text-center font-bold text-purple-700">{r.royaltyPct}%</td>
                        <td className="p-3 text-center font-extrabold text-emerald-700">₪{r.royaltyDue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <div className="bg-purple-50 ring-1 ring-purple-200 p-4 rounded-2xl flex justify-between items-center font-extrabold text-purple-900">
                <span>סה"כ תמלוגים צבורים:</span>
                <span className="text-xl">₪{salesAnalytics.totalRoyaltiesDue.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* מודאל סורק ברקוד / דאנאקור משודרג עם לייזר, פנס ומצב לימוד מהיר */}
      {scannerTarget && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-md overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-[#0F172A] text-white flex justify-between items-center">
              <div>
                <h3 className="font-extrabold flex items-center gap-2"><Camera className="w-5 h-5 text-[#D91A2A]" /> סריקת ברקוד / דאנאקור Pro</h3>
                <p className="text-[11px] text-slate-300 mt-0.5">כוון את המצלמה לברקוד בגב הספר או סרוק עם אקדח ברקוד</p>
              </div>
              <div className="flex items-center gap-2">
                {torchSupported && (
                  <button
                    type="button"
                    onClick={handleToggleScannerTorch}
                    className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                      torchEnabled ? 'bg-amber-400 text-slate-950 shadow-sm' : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                    title={torchEnabled ? 'כבה פנס' : 'הדלק פנס'}
                  >
                    <Zap className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { setUnmatchedScanCode(''); setScannerTarget(null); }}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-4">
              {/* אזור מצלמה חי עם כוונת אופטית, קרן סריקה ואפקט הבזק הצלחה */}
              <div className="bg-slate-950 rounded-2xl overflow-hidden min-h-[220px] flex items-center justify-center relative ring-1 ring-slate-800">
                <div id="qr-reader-container" className="w-full" />
                <video ref={videoRef} className="w-full h-full object-cover hidden" playsInline muted />

                {/* מסגרת כוונת אופטית וקרן לייזר אדומה */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="relative w-60 h-28 rounded-xl border border-white/25 bg-black/5">
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 border-t-4 border-r-4 border-[#D91A2A] rounded-tr-lg" />
                    <span className="absolute -top-0.5 -left-0.5 w-5 h-5 border-t-4 border-l-4 border-[#D91A2A] rounded-tl-lg" />
                    <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 border-b-4 border-r-4 border-[#D91A2A] rounded-br-lg" />
                    <span className="absolute -bottom-0.5 -left-0.5 w-5 h-5 border-b-4 border-l-4 border-[#D91A2A] rounded-bl-lg" />
                    <div className="animate-scan-laser absolute inset-x-2 h-0.5 bg-gradient-to-l from-transparent via-[#D91A2A] to-transparent shadow-[0_0_12px_#D91A2A]" />
                  </div>
                </div>

                {/* פלאש ירוק בעת זיהוי */}
                {scanSuccessFlash && (
                  <div className="pointer-events-none absolute inset-0 bg-emerald-500/35 backdrop-blur-[1px] flex items-center justify-center">
                    <span className="bg-emerald-600 text-white px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 shadow-lg">
                      <CheckCircle className="w-4 h-4" /> הברקוד נקלט!
                    </span>
                  </div>
                )}
              </div>

              {scannerError && <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-xl font-bold">{scannerError}</p>}

              {/* מצב לימוד מיידי (Instant Barcode Teaching Mode) */}
              {unmatchedScanCode && (
                <div className="bg-rose-50/90 border border-rose-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold text-[#D91A2A]">הקוד לא זוהה עדיין בקטלוג</p>
                      <p className="text-[11px] text-slate-700 mt-0.5">
                        קוד שנסרק: <span className="font-mono font-bold bg-white px-2 py-0.5 rounded-md border border-rose-200" dir="ltr">{unmatchedScanCode}</span>
                      </p>
                    </div>
                    <button type="button" onClick={() => setUnmatchedScanCode('')} className="text-[11px] font-bold text-slate-500 hover:text-slate-800">ביטול</button>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-700 block">שייך קוד זה לצמיתות לאחד מספרי ההוצאה:</label>
                    <select
                      value={linkBarcodeBookId || inventoryList[0]?.id || ''}
                      onChange={e => setLinkBarcodeBookId(e.target.value)}
                      className="w-full p-2.5 bg-white border border-rose-200 rounded-xl text-xs font-bold text-slate-900"
                    >
                      {inventoryList.map(b => (
                        <option key={b.id} value={b.id}>{b.title}{b.isbn ? ` (${b.isbn})` : ''}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleLinkBarcodeToBook}
                      className="w-full bg-[#D91A2A] hover:bg-[#B91C1C] text-white py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                    >
                      <Check className="w-4 h-4" /> קשר ושמור לספר + המשך {scannerTarget === 'pos' ? 'לקופה' : 'למלאי'}
                    </button>
                  </div>
                </div>
              )}

              <form
                onSubmit={e => {
                  e.preventDefault();
                  handleBarcodeDetected(manualBarcodeInput);
                }}
                className="space-y-2"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    autoFocus
                    value={manualBarcodeInput}
                    onChange={e => setManualBarcodeInput(e.target.value)}
                    placeholder="סרוק ברקוד חיצוני או הקלד דאנאקור / שם ספר..."
                    className="flex-1 p-2.5 border border-slate-200 rounded-xl text-sm"
                  />
                  <button type="submit" className="bg-[#0F172A] hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold">הוסף</button>
                </div>
                {manualBarcodeInput.trim().length >= 2 && (() => {
                  const q = manualBarcodeInput.trim().toLowerCase();
                  const qDigits = q.replace(/[-\s]/g, '');
                  const matches = inventoryList.filter(b =>
                    (b.title || '').toLowerCase().includes(q) ||
                    (qDigits && String(b.isbn || '').replace(/[-\s]/g, '').includes(qDigits)) ||
                    (Array.isArray(b.altBarcodes) && b.altBarcodes.some(alt => String(alt || '').replace(/[-\s]/g, '').includes(qDigits)))
                  ).slice(0, 4);
                  if (matches.length === 0) return null;
                  return (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl divide-y divide-slate-200/70 overflow-hidden">
                      {matches.map(m => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleBarcodeDetected(m.isbn || m.title)}
                          className="w-full text-right px-3 py-2 text-xs hover:bg-slate-100 flex justify-between items-center"
                        >
                          <span className="font-bold text-slate-800">{m.title}</span>
                          <span className="text-[11px] font-mono text-slate-500" dir="ltr">{m.isbn || 'ללא דאנאקור'}</span>
                        </button>
                      ))}
                    </div>
                  );
                })()}
              </form>
            </div>
          </div>
        </div>
      )}

      {/* מודאל ניהול לקוחות קבועים ובוגרים (CRM) */}
      {isCustomersModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[95] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Users className="w-5 h-5 text-sky-600" /> לקוחות קבועים ובוגרים ({customersList.length})</h3>
                <p className="text-xs text-slate-500 mt-0.5">שמירת פרטי בוגרים וקונים קבועים לבחירה מהירה בקופה ולהדפסת מדבקות משלוח</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => { setIsCustomersModalOpen(false); setIsGeoHeatmapOpen(true); }} className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" /> מפת חום גיאוגרפית
                </button>
                <button onClick={() => setIsCustomersModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {userRole === 'admin' && (
                <form onSubmit={handleAddCustomer} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50/90 p-4 rounded-2xl ring-1 ring-slate-200/70">
                  <input required placeholder="שם מלא *" value={customerForm.name} onChange={e => setCustomerForm({ ...customerForm, name: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" />
                  <input placeholder="טלפון" value={customerForm.phone} onChange={e => setCustomerForm({ ...customerForm, phone: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" dir="ltr" />
                  <input placeholder="כתובת למשלוח" value={customerForm.address} onChange={e => setCustomerForm({ ...customerForm, address: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" />
                  <select value={customerForm.category} onChange={e => setCustomerForm({ ...customerForm, category: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold">
                    <option value="בוגר ישיבה">בוגר ישיבה</option>
                    <option value="תלמיד">תלמיד</option>
                    <option value="ידיד / תורם">ידיד / תורם</option>
                    <option value="מוסד / ישיבה">מוסד / ישיבה</option>
                  </select>
                  <div className="sm:col-span-2 space-y-2 bg-white p-3 rounded-xl border border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1"><Tag className="w-3.5 h-3.5 text-indigo-600" /> תגיות תחומי עניין (למחולל הודעות השקה):</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {CUSTOMER_INTEREST_TAGS.map(tag => {
                        const selected = (customerForm.interestTags || []).includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              const prev = customerForm.interestTags || [];
                              setCustomerForm({
                                ...customerForm,
                                interestTags: selected ? prev.filter(t => t !== tag) : [...prev, tag]
                              });
                            }}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
                              selected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-indigo-50'
                            }`}
                          >
                            #{tag}
                          </button>
                        );
                      })}
                      {(customerForm.interestTags || []).filter(t => !CUSTOMER_INTEREST_TAGS.includes(t)).map(tag => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setCustomerForm({ ...customerForm, interestTags: (customerForm.interestTags || []).filter(t => t !== tag) })}
                          className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-600 text-white border border-indigo-600"
                        >
                          #{tag} ×
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={customInterestTagDraft}
                        onChange={e => setCustomInterestTagDraft(e.target.value)}
                        placeholder="הוסף תגית מותאמת אישית..."
                        className="flex-1 p-1.5 border border-slate-200 rounded-lg text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const t = customInterestTagDraft.trim();
                          if (!t) return;
                          const prev = customerForm.interestTags || [];
                          if (!prev.includes(t)) setCustomerForm({ ...customerForm, interestTags: [...prev, t] });
                          setCustomInterestTagDraft('');
                        }}
                        className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
                      >
                        + תגית
                      </button>
                    </div>
                  </div>
                  <button type="submit" className="bg-sky-600 hover:bg-sky-700 text-white py-2.5 rounded-xl text-xs font-bold sm:col-span-2">+ הוסף לקוח לרשימה</button>
                </form>
              )}
              <div className="space-y-2">
                {customersList.length === 0 ? (
                  <p className="text-center text-slate-400 text-xs py-8">עדיין לא נשמרו לקוחות ברשימה.</p>
                ) : (
                  customersList.map(cust => (
                    <div key={cust.id} className="p-3.5 bg-slate-50/90 rounded-2xl ring-1 ring-slate-200/70 flex flex-wrap justify-between items-center gap-2 text-xs">
                      <div className="space-y-1">
                        <p className="font-extrabold text-slate-900">{cust.name} <span className="bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full text-[10px] mr-1">{cust.category}</span></p>
                        <p className="text-slate-500">{[cust.phone, cust.address].filter(Boolean).join(' · ') || 'ללא פרטים נוספים'}</p>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {(cust.interestTags || []).map(tag => (
                            <span key={tag} className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full text-[10px] font-bold">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsCustomersModalOpen(false);
                            setPrintDoc({
                              type: 'packing_slip',
                              docTitle: 'מדבקת כתובת למשלוח',
                              orderId: new Date().toLocaleDateString('he-IL'),
                              date: new Date().toLocaleDateString('he-IL'),
                              recipient: `${cust.name}${cust.phone ? ` | טל׳: ${cust.phone}` : ''}${cust.address ? ` | כתובת: ${cust.address}` : ''}`,
                              items: []
                            });
                          }}
                          className="bg-white ring-1 ring-slate-200 hover:bg-slate-100 px-3 py-1.5 rounded-xl font-bold text-slate-700 flex items-center gap-1"
                        >
                          <MapPin className="w-3.5 h-3.5 text-sky-600" /> מדבקת משלוח
                        </button>
                        {userRole === 'admin' && (
                          <button type="button" onClick={() => handleDeleteCustomer(cust)} className="p-1.5 text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* מודאל עריכת משתמש */}
      {editingUser && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-md overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50/80 flex justify-between items-center">
              <h3 className="font-extrabold text-slate-900">עריכת משתמש: {editingUser.name}</h3>
              <button onClick={() => setEditingUser(null)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveEditUser} className="p-5 space-y-3">
              <input required placeholder="שם מלא" value={editingUser.name} onChange={e => setEditingUser({ ...editingUser, name: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" />
              <input required placeholder="שם משתמש" value={editingUser.username} onChange={e => setEditingUser({ ...editingUser, username: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
              <input type="password" placeholder="סיסמה חדשה (השאר ריק ללא שינוי)" value={editingUser.newPassword || ''} onChange={e => setEditingUser({ ...editingUser, newPassword: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
              <input placeholder="טלפון לוואטסאפ" value={editingUser.phone || ''} onChange={e => setEditingUser({ ...editingUser, phone: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm" dir="ltr" />
              <select value={editingUser.role} onChange={e => setEditingUser({ ...editingUser, role: e.target.value })} className="w-full p-2.5 border border-slate-200 rounded-xl text-sm font-bold">
                <option value="viewer">צופה בלבד</option>
                <option value="admin">מנהל מערכת</option>
              </select>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-xs font-bold">שמור שינויים</button>
            </form>
          </div>
        </div>
      )}

      {/* מודאל עוזר AI בשפה חופשית ופקודות קוליות בזמן אמת */}
      {isAiAssistantOpen && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 bg-gradient-to-l from-[#0F172A] via-[#1E293B] to-[#580C15] text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#D91A2A]/25 text-white flex items-center justify-center ring-1 ring-white/25">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight">העוזר הפיננסי והתפעולי (AI Copilot)</h3>
                  <p className="text-[11px] text-slate-300">שאל בעברית חופשית או הקלט פקודה לביצוע במערכת</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (isRecordingAudio) handleCancelVoiceRecording();
                  setIsAiAssistantOpen(false);
                }}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 flex-1 bg-[#F4F6F9]">
              {aiHistory.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[88%] p-3.5 rounded-2xl text-xs whitespace-pre-wrap leading-relaxed shadow-2xs space-y-2 ${
                    msg.role === 'user'
                      ? 'bg-[#0F172A] text-white font-bold rounded-tr-sm'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-sm'
                  }`}>
                    <div>{msg.text}</div>
                    {Array.isArray(msg.actions) && msg.actions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-slate-200/70">
                        {msg.actions.map((act, aIdx) => (
                          <button
                            key={aIdx}
                            type="button"
                            onClick={() => handleExecuteAiAction(act)}
                            className="bg-rose-50 hover:bg-rose-100 text-[#D91A2A] px-2.5 py-1 rounded-xl text-[11px] font-extrabold border border-rose-200/80 transition-colors"
                          >
                            ← {act.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* פאנל הקלטה קולית חיה עם מד גלי קול ותמלול בעברית */}
            {isRecordingAudio && (
              <div className="px-4 py-3.5 bg-[#0F172A] text-white border-t border-slate-800 space-y-2.5 shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D91A2A] animate-ping" />
                    <span className="text-xs font-extrabold">מאזין לפקודה קולית בעברית...</span>
                  </div>
                  <span className="font-mono text-xs font-black text-rose-300 tabular-nums" dir="ltr">
                    {String(Math.floor(recordingSeconds / 60)).padStart(2, '0')}:{String(recordingSeconds % 60).padStart(2, '0')}
                  </span>
                </div>

                {/* גלי קול בזמן אמת */}
                <div className="h-8 flex items-center justify-center gap-1 px-2 bg-white/5 rounded-xl">
                  {(Array.isArray(waveformLevels) ? waveformLevels : [25, 45, 65, 35, 80, 50, 70, 40]).map((lvl, idx) => (
                    <span
                      key={idx}
                      className="w-1.5 rounded-full bg-gradient-to-t from-[#D91A2A] to-amber-300 transition-all duration-75"
                      style={{ height: `${Math.max(18, Math.min(100, Number(lvl || 20)))}%` }}
                    />
                  ))}
                </div>

                <div className="bg-white/10 rounded-xl p-2.5 min-h-[38px] text-xs text-slate-100">
                  {liveTranscript ? (
                    <span className="font-bold">"{liveTranscript}"</span>
                  ) : (
                    <span className="text-slate-400">דבר כעת: למשל "המלץ אילו ספרים להדפיס", "תוסיף 20 עותקים למסילת ישרים", או "תרשום דוד 0501234567 לרשימת המתנה"...</span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCancelVoiceRecording}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200"
                  >
                    ביטול
                  </button>
                  <button
                    type="button"
                    onClick={handleStopAndSendVoice}
                    className="px-4 py-1.5 rounded-xl bg-[#D91A2A] hover:bg-[#B91C1C] text-xs font-extrabold text-white flex items-center gap-1.5 shadow-sm"
                  >
                    <Send className="w-3.5 h-3.5" /> שלח הקלטה
                  </button>
                </div>
              </div>
            )}

            {voiceMicError && (
              <div className="px-4 py-2.5 bg-amber-50 border-t border-amber-200 flex items-center justify-between gap-2 text-xs text-amber-900 shrink-0">
                <span className="font-bold">{voiceMicError}</span>
                <button type="button" onClick={() => setVoiceMicError('')} className="text-amber-700 font-extrabold">הבנתי</button>
              </div>
            )}

            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200/80 flex flex-wrap gap-1.5 shrink-0">
              {(() => {
                const dynamicChips = [
                  'הפק סיכום מנהלים חכם',
                  'המלץ אילו ספרים להדפיס עכשיו',
                  'סכם מכירות להיום',
                  'השוואת שולי רווח בין ספרים'
                ];
                if (lowStockBooks.length > 0) {
                  dynamicChips.unshift(`אילו ספרים במלאי נמוך? (${lowStockBooks.length})`);
                }
                if (totalOpenSupplierDebt > 0) {
                  dynamicChips.push('נתח חובות וגבייה מספקים');
                }
                if (smartNotifications.some(n => n.type === 'warning' && n.id.startsWith('stale_'))) {
                  dynamicChips.push('איזה מלאי תקוע אצל ספקים?');
                }
                if (internalLoans.some(l => l.status !== 'returned')) {
                  dynamicChips.push('מה מושאל כרגע בישיבה?');
                }
                return dynamicChips.slice(0, 6).map(prompt => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleAskAiAssistant(prompt)}
                    className="text-[11px] font-bold bg-white hover:bg-rose-50 text-slate-700 hover:text-[#D91A2A] px-2.5 py-1 rounded-full border border-slate-200 transition-colors"
                  >
                    {prompt}
                  </button>
                ));
              })()}
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                handleAskAiAssistant();
              }}
              className="p-3.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
            >
              <button
                type="button"
                onClick={isRecordingAudio ? handleStopAndSendVoice : handleStartVoiceRecognition}
                className={`p-2.5 rounded-xl transition-all shrink-0 ${
                  isRecordingAudio ? 'bg-[#D91A2A] text-white animate-pulse' : 'bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-[#D91A2A]'
                }`}
                title={isRecordingAudio ? 'עצור ושלח פקודה קולית' : 'הקלט פקודה קולית (מיקרופון)'}
              >
                {isRecordingAudio ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input
                type="text"
                value={aiQueryText}
                onChange={e => setAiQueryText(e.target.value)}
                placeholder="שאל על ספר, ספק, רווחים או תן פקודה לביצוע..."
                className="flex-1 p-2.5 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:bg-white outline-none"
              />
              <button type="submit" className="bg-[#0F172A] hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-xs font-extrabold shrink-0">
                שלח
              </button>
            </form>
          </div>
        </div>
      )}

      {/* מודאל סימולטור "מה אם?" (What-If Pricing & Profit Simulator) */}
      {isWhatIfOpen && (() => {
        const selectedBook = inventoryList.find(b => b.id === whatIfBookId) || null;
        const basePrice = selectedBook ? Number(getEffectiveBookPrices(selectedBook).general || 60) : 60;
        const baseCost = selectedBook
          ? Number(selectedBook.productionCost || findMatchingCatalogBook(selectedBook.title)?.productionCost || 14)
          : 14;
        const discountedBase = basePrice * (1 - Math.max(0, Math.min(80, Number(whatIfDiscountPct || 0))) / 100);
        const simulatedUnitPrice = Math.max(0, discountedBase + Number(whatIfPriceDelta || 0));
        const units = Math.max(1, Number(whatIfExtraUnits || 1));
        const projectedRevenue = Math.round(simulatedUnitPrice * units);
        const projectedCost = Math.round(baseCost * units);
        const projectedProfit = projectedRevenue - projectedCost;
        const baselineProfit = Math.round((basePrice - baseCost) * units);
        const profitDiff = projectedProfit - baselineProfit;

        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-stone-200 w-full max-w-lg overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-[#FAF8F5] flex justify-between items-center">
                <div>
                  <h3 className="font-editorial font-extrabold text-lg text-stone-900 flex items-center gap-2"><Sliders className="w-5 h-5 text-amber-600" /> סימולטור "מה אם?" לתמחור ומבצעים</h3>
                  <p className="text-xs text-stone-500 mt-0.5">בדוק בזמן אמת השפעה של שינוי מחיר, הנחה או מהדורה על הרווח הנקי</p>
                </div>
                <button onClick={() => setIsWhatIfOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-stone-200 text-stone-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">בחר ספר מהמלאי לסימולציה:</label>
                  <select
                    value={whatIfBookId}
                    onChange={e => setWhatIfBookId(e.target.value)}
                    className="w-full p-2.5 border border-stone-200 rounded-xl text-xs font-bold bg-stone-50"
                  >
                    <option value="">ספר ממוצע בקטלוג (מחיר ₪60 | עלות ₪14)</option>
                    {[...inventoryList].sort((a, b) => a.title.localeCompare(b.title, 'he')).map(b => (
                      <option key={b.id} value={b.id}>{b.title} (צרכן ₪{getEffectiveBookPrices(b).general})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3 bg-[#FAF8F5] p-4 rounded-2xl ring-1 ring-stone-200/80 text-xs">
                  <div>
                    <div className="flex justify-between font-bold text-stone-700 mb-1">
                      <span>שינוי במחיר ליחידה:</span>
                      <span className="text-indigo-700" dir="ltr">{whatIfPriceDelta >= 0 ? `+₪${whatIfPriceDelta}` : `-₪${Math.abs(whatIfPriceDelta)}`}</span>
                    </div>
                    <input type="range" min="-20" max="30" step="1" value={whatIfPriceDelta} onChange={e => setWhatIfPriceDelta(Number(e.target.value))} className="w-full accent-[#3D4A26]" />
                  </div>
                  <div>
                    <div className="flex justify-between font-bold text-stone-700 mb-1">
                      <span>הנחת מבצע / שבת בוגרים (%):</span>
                      <span className="text-amber-700">{whatIfDiscountPct}%</span>
                    </div>
                    <input type="range" min="0" max="50" step="5" value={whatIfDiscountPct} onChange={e => setWhatIfDiscountPct(Number(e.target.value))} className="w-full accent-amber-600" />
                  </div>
                  <div>
                    <div className="flex justify-between font-bold text-stone-700 mb-1">
                      <span>כמות עותקים צפויה למכירה:</span>
                      <span className="text-emerald-700">{units.toLocaleString()} עותקים</span>
                    </div>
                    <input type="range" min="20" max="1500" step="10" value={whatIfExtraUnits} onChange={e => setWhatIfExtraUnits(Number(e.target.value))} className="w-full accent-emerald-600" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                  <div className="bg-stone-50 p-3 rounded-2xl ring-1 ring-stone-200">
                    <span className="text-stone-500 block">מחיר סופי ליח'</span>
                    <strong className="text-lg text-stone-900">₪{simulatedUnitPrice.toFixed(1)}</strong>
                  </div>
                  <div className="bg-indigo-50 p-3 rounded-2xl ring-1 ring-indigo-100">
                    <span className="text-indigo-700 block">הכנסה צפויה</span>
                    <strong className="text-lg text-indigo-900">₪{projectedRevenue.toLocaleString()}</strong>
                  </div>
                  <div className="bg-emerald-50 p-3 rounded-2xl ring-1 ring-emerald-200">
                    <span className="text-emerald-700 block">רווח נקי</span>
                    <strong className="text-lg text-emerald-800">₪{projectedProfit.toLocaleString()}</strong>
                  </div>
                </div>

                <div className={`p-3 rounded-xl text-xs font-bold text-center ${profitDiff >= 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                  השוואה למחיר הבסיס: {profitDiff >= 0 ? `תוספת רווח של +₪${profitDiff.toLocaleString()}` : `פער של -₪${Math.abs(profitDiff).toLocaleString()}`}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל ספירת מלאי עיוורת (Blind Stock Audit) */}
      {isBlindAuditOpen && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-stone-200 w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-[#FAF8F5] flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-editorial font-extrabold text-lg text-stone-900 flex items-center gap-2"><EyeOff className="w-5 h-5 text-amber-600" /> ספירת מלאי עיוורת (Blind Stock Audit)</h3>
                <p className="text-xs text-stone-500 mt-0.5">הזן את הכמות שנספרה בפועל במדפים בלי לראות את יתרת המחשב — בסיום יוצג דוח פערים</p>
              </div>
              <button onClick={() => setIsBlindAuditOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-stone-200 text-stone-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 overflow-y-auto space-y-2.5 flex-1">
              {[...inventoryList].sort((a, b) => a.title.localeCompare(b.title, 'he')).map(book => {
                const rawVal = blindCounts[book.id];
                const hasVal = rawVal !== undefined && rawVal !== '';
                const actual = Number(rawVal || 0);
                const expected = Number(book.publisherStock || 0);
                const diff = actual - expected;

                return (
                  <div key={book.id} className="p-3 bg-[#FAF8F5] rounded-2xl ring-1 ring-stone-200/80 flex items-center justify-between gap-3 text-xs">
                    <span className="font-extrabold text-stone-800">{book.title}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {blindAuditSubmitted && hasVal && (
                        <span className={`px-2.5 py-1 rounded-lg font-extrabold ${
                          diff === 0 ? 'bg-emerald-100 text-emerald-800' : diff > 0 ? 'bg-indigo-100 text-indigo-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          מחשב: {expected} ({diff === 0 ? 'מדויק ✓' : diff > 0 ? `+${diff}` : diff})
                        </span>
                      )}
                      <input
                        type="number"
                        min="0"
                        placeholder="כמות שנספרה..."
                        value={blindCounts[book.id] ?? ''}
                        onChange={e => setBlindCounts(prev => ({ ...prev, [book.id]: e.target.value }))}
                        className="w-28 p-2 border border-stone-300 rounded-xl text-center font-extrabold bg-white"
                        dir="ltr"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="p-4 border-t bg-[#FAF8F5] flex justify-between items-center gap-2 shrink-0">
              {!blindAuditSubmitted ? (
                <button
                  type="button"
                  onClick={() => setBlindAuditSubmitted(true)}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl text-xs font-extrabold shadow-xs"
                >
                  הצג דוח פערים מול המחשב
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    const now = Date.now();
                    let updatedCount = 0;
                    const nextInv = inventoryList.map(b => {
                      const val = blindCounts[b.id];
                      if (val === undefined || val === '') return b;
                      updatedCount++;
                      return { ...b, publisherStock: Math.max(0, Number(val)), updatedAt: now };
                    });
                    setInventoryList(nextInv);
                    if (db && dbConnected) {
                      try {
                        await Promise.all(nextInv.filter(b => b.updatedAt === now).map(b => updateDoc(getDocRef('inventory', b.id), { publisherStock: b.publisherStock, updatedAt: now })));
                      } catch {}
                    }
                    logAuditAction('ספירה עיוורת', `עדכון מלאי מספירה עיוורת`, `עודכנו ${updatedCount} ספרים`);
                    setIsBlindAuditOpen(false);
                    showToast(`המלאי עודכן בהצלחה עבור ${updatedCount} ספרים!`, 'success');
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-extrabold shadow-xs"
                >
                  אשר ועדכן מלאי בפועל
                </button>
              )}
              <button type="button" onClick={() => setIsBlindAuditOpen(false)} className="px-4 py-2 text-xs font-bold text-stone-600">סגור</button>
            </div>
          </div>
        </div>
      )}

      {/* מודאל כרטיס ביקור וקטלוג דיגיטלי חי (Public QR Card) — מפוצל לפי קטגוריה + עריכה חד פעמית + ייצוא תמונה */}
      {isPublicCardOpen && (() => {
        const creditUrl = paymentLinks.creditBit || DEFAULT_CREDIT_BIT_LINK;
        const payboxUrl = paymentLinks.paybox || DEFAULT_PAYBOX_LINK;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(creditUrl)}`;
        const sortedCatalog = [...inventoryList].sort((a, b) => a.title.localeCompare(b.title, 'he'));

        const getBookCardPrice = (book) => {
          const overrideKey = `${publicCardTier}_${book.id}`;
          if (publicCardOverrides[overrideKey] !== undefined && publicCardOverrides[overrideKey] !== '') {
            return Math.max(0, Number(publicCardOverrides[overrideKey]));
          }
          const eff = getEffectiveBookPrices(book);
          if (publicCardTier === 'yeshiva') return eff.yeshiva || eff.general;
          if (publicCardTier === 'supplier') return eff.supplier || eff.general;
          return eff.general || eff.yeshiva;
        };

        const tierTitle =
          publicCardTier === 'yeshiva' ? 'מחירון תלמידי ובוגרי הישיבה' :
          publicCardTier === 'supplier' ? 'מחירון ספקים וחנויות ספרים' :
          'מחירון לצרכן';

        const buildSingleTierCardWhatsAppMessage = () => {
          const lines = sortedCatalog.map((b, idx) => `${idx + 1}. *${b.title}* — ₪${getBookCardPrice(b)}`);
          return (
            `📚 *כרטיס ביקור וקטלוג — הוצאת ספרי ישיבת ירוחם*\n` +
            `_${tierTitle}_\n\n` +
            `${lines.join('\n')}\n\n` +
            `💳 *לתשלום באשראי / ביט:*\n${creditUrl}\n\n` +
            `📱 *לתשלום בפייבוקס:*\n${payboxUrl}`
          );
        };

        const handleDownloadBusinessCardPng = () => {
          try {
            const canvas = document.createElement('canvas');
            const width = 900;
            const rowHeight = 36;
            const height = 300 + sortedCatalog.length * rowHeight;
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');

            // רקע שמנת חם
            ctx.fillStyle = '#FAF8F5';
            ctx.fillRect(0, 0, width, height);

            // כותרת ירוק-זית של ישיבת ירוחם
            ctx.fillStyle = '#2D381E';
            ctx.fillRect(0, 0, width, 155);

            // פס זהב-ענבר
            ctx.fillStyle = '#D97706';
            ctx.fillRect(0, 155, width, 8);

            ctx.textAlign = 'right';
            ctx.fillStyle = '#FDE68A';
            ctx.font = 'bold 20px Heebo, sans-serif';
            ctx.fillText(tierTitle, width - 48, 52);

            ctx.fillStyle = '#FFFFFF';
            ctx.font = '900 38px Heebo, sans-serif';
            ctx.fillText('הוצאת ספרי ישיבת ירוחם', width - 48, 102);

            ctx.fillStyle = '#E7E5E4';
            ctx.font = '18px Heebo, sans-serif';
            ctx.fillText('קטלוג ספרים ומחירון מעודכן', width - 48, 134);

            // שורות הספרים
            sortedCatalog.forEach((b, idx) => {
              const y = 205 + idx * rowHeight;
              if (idx % 2 === 0) {
                ctx.fillStyle = '#F3EFE6';
                ctx.fillRect(40, y - 24, width - 80, rowHeight);
              }
              ctx.textAlign = 'right';
              ctx.fillStyle = '#1C1917';
              ctx.font = 'bold 20px Heebo, sans-serif';
              ctx.fillText(`${idx + 1}. ${b.title}`, width - 55, y);

              ctx.textAlign = 'left';
              ctx.fillStyle = '#3D4A26';
              ctx.font = '900 22px Heebo, sans-serif';
              ctx.fillText(`₪${getBookCardPrice(b)}`, 55, y);
            });

            // תחתית
            ctx.textAlign = 'center';
            ctx.fillStyle = '#57534E';
            ctx.font = 'bold 17px Heebo, sans-serif';
            ctx.fillText('להזמנות ורכישה מהירה באשראי, ביט או פייבוקס — פנו אלינו בוואטסאפ', width / 2, height - 36);

            const link = document.createElement('a');
            link.download = `yhy_card_${publicCardTier}_${new Date().toISOString().slice(0, 10)}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            showToast('כרטיס הביקור נשמר כתמונה (PNG) מוכנה לשליחה בוואטסאפ!', 'success');
          } catch {
            showToast('לא ניתן היה לייצר תמונה בדפדפן זה.', 'warning');
          }
        };

        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 bg-gradient-to-br from-[#1C2414] via-[#2D381E] to-[#3F4E29] text-white flex justify-between items-start shrink-0">
                <div>
                  <span className="text-[11px] text-amber-300 font-bold">כרטיס ביקור & קטלוג מותאם אישית</span>
                  <h3 className="font-editorial text-xl font-extrabold mt-0.5">הוצאת ספרי ישיבת ירוחם</h3>
                  <p className="text-xs text-stone-200 mt-0.5">שולח רק את המחירון שבחרת · ניתן לערוך מחיר חד-פעמי</p>
                </div>
                <button onClick={() => setIsPublicCardOpen(false)} className="p-1.5 rounded-xl bg-white/10 text-white"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4 flex-1 text-center">
                <div className="bg-[#FAF8F5] p-3 rounded-2xl ring-1 ring-stone-200 inline-block">
                  <img src={qrUrl} alt="QR קטלוג ותשלום" className="w-36 h-36 mx-auto rounded-xl" />
                  <p className="text-[11px] font-bold text-stone-600 mt-1">ברקוד סריקה לרכישה מהירה</p>
                </div>

                {/* בורר קטגוריית מחירון לשליחה בלעדית */}
                <div className="grid grid-cols-3 gap-1 bg-stone-100 p-1 rounded-xl text-xs font-bold">
                  <button type="button" onClick={() => setPublicCardTier('general')} className={`py-2 rounded-lg transition-all ${publicCardTier === 'general' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500'}`}>מחיר צרכן</button>
                  <button type="button" onClick={() => setPublicCardTier('yeshiva')} className={`py-2 rounded-lg transition-all ${publicCardTier === 'yeshiva' ? 'bg-white text-emerald-700 shadow-xs' : 'text-stone-500'}`}>מחיר תלמיד</button>
                  <button type="button" onClick={() => setPublicCardTier('supplier')} className={`py-2 rounded-lg transition-all ${publicCardTier === 'supplier' ? 'bg-white text-indigo-700 shadow-xs' : 'text-stone-500'}`}>מחיר ספק</button>
                </div>

                <div className="text-right space-y-1.5 max-h-56 overflow-y-auto bg-[#FAF8F5] p-3.5 rounded-2xl ring-1 ring-stone-200/80">
                  <div className="flex justify-between items-center text-[11px] font-extrabold text-stone-500 pb-1.5 border-b border-stone-200">
                    <span>שם הספר</span>
                    <div className="flex items-center gap-2">
                      <span>מחיר חד-פעמי (₪)</span>
                      {Object.keys(publicCardOverrides).length > 0 && (
                        <button type="button" onClick={() => setPublicCardOverrides({})} className="text-rose-600 underline">איפוס הכל</button>
                      )}
                    </div>
                  </div>
                  {sortedCatalog.map(b => {
                    const overrideKey = `${publicCardTier}_${b.id}`;
                    const hasCustom = publicCardOverrides[overrideKey] !== undefined && publicCardOverrides[overrideKey] !== '';
                    return (
                      <div key={b.id} className="flex justify-between items-center text-xs py-1.5 border-b border-stone-200/60 last:border-0 gap-2">
                        <span className="font-bold text-stone-800">{b.title}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-stone-400">₪</span>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={getBookCardPrice(b)}
                            onChange={e => setPublicCardOverrides(prev => ({ ...prev, [overrideKey]: e.target.value }))}
                            className={`w-16 p-1 border rounded-lg text-center font-extrabold bg-white ${hasCustom ? 'border-amber-400 text-amber-800' : 'border-stone-200 text-[#3D4A26]'}`}
                            dir="ltr"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadBusinessCardPng}
                    className="bg-[#3D4A26] hover:bg-[#4E5E31] text-amber-50 py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Download className="w-4 h-4" /> הורד כתמונה PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(buildSingleTierCardWhatsAppMessage());
                      showToast(`מחירון (${tierTitle}) הועתק!`, 'success');
                    }}
                    className="bg-stone-100 hover:bg-stone-200 text-stone-800 py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-4 h-4" /> העתק טקסט
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(buildSingleTierCardWhatsAppMessage())}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <MessageCircle className="w-4 h-4" /> שלח בוואטסאפ
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל מחולל חבילות מתנה ומבצעי חתנים / בוגרים (Bundle Builder) */}
      {isBundleBuilderOpen && (() => {
        const selectedBooks = inventoryList.filter(b => bundleSelectedBookIds.includes(b.id));
        const totalProdCost = selectedBooks.reduce((s, b) => {
          const cat = findMatchingCatalogBook(b.title);
          return s + Number(b.productionCost || cat?.productionCost || 0);
        }, 0);
        const totalRetail = selectedBooks.reduce((s, b) => s + Number(getEffectiveBookPrices(b).general || 0), 0);
        const bundleProfit = Math.round(Number(bundleCustomPrice || 0) - totalProdCost);

        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-stone-200 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-[#FAF8F5] flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-editorial font-extrabold text-lg text-stone-900 flex items-center gap-2"><Gift className="w-5 h-5 text-purple-600" /> מחולל חבילות מתנה וערכות חתנים / בוגרים</h3>
                  <p className="text-xs text-stone-500 mt-0.5">הרכב מארז ספרים אישי, בדוק רווחיות והפק שובר מתנה מעוצב</p>
                </div>
                <button onClick={() => setIsBundleBuilderOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-stone-200 text-stone-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label className="block font-bold text-stone-600 mb-1">שם המארז / החבילה:</label>
                    <input value={bundleTitle} onChange={e => setBundleTitle(e.target.value)} className="w-full p-2.5 border border-stone-200 rounded-xl font-bold" />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-600 mb-1">שם החתן / הבוגר המקבל:</label>
                    <input placeholder="לכבוד..." value={bundleRecipient} onChange={e => setBundleRecipient(e.target.value)} className="w-full p-2.5 border border-stone-200 rounded-xl" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">נוסח ברכה והקדשה:</label>
                  <input value={bundleDedication} onChange={e => setBundleDedication(e.target.value)} className="w-full p-2.5 border border-stone-200 rounded-xl text-xs" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-700">בחר את הספרים הכלולים במארז ({selectedBooks.length}):</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto bg-[#FAF8F5] p-2.5 rounded-2xl ring-1 ring-stone-200">
                    {[...inventoryList].sort((a, b) => a.title.localeCompare(b.title, 'he')).map(b => {
                      const checked = bundleSelectedBookIds.includes(b.id);
                      return (
                        <label key={b.id} className={`flex items-center gap-2 p-2 rounded-xl text-xs cursor-pointer border ${checked ? 'bg-white border-purple-400 font-bold text-purple-950' : 'border-transparent text-stone-600'}`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={e => setBundleSelectedBookIds(prev => e.target.checked ? [...prev, b.id] : prev.filter(id => id !== b.id))}
                            className="rounded text-purple-600"
                          />
                          <span className="truncate">{b.title}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                  <div className="bg-stone-50 p-3 rounded-2xl ring-1 ring-stone-200">
                    <span className="text-stone-500 block">שווי רגיל</span>
                    <strong className="text-base text-stone-900">₪{totalRetail}</strong>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-2xl ring-1 ring-purple-200">
                    <span className="text-purple-700 block font-bold">מחיר המארז (₪)</span>
                    <input type="number" min="0" value={bundleCustomPrice} onChange={e => setBundleCustomPrice(Number(e.target.value))} className="w-20 mt-0.5 p-1 border border-purple-300 rounded-lg text-center font-black text-purple-900 bg-white" dir="ltr" />
                  </div>
                  <div className="bg-emerald-50 p-3 rounded-2xl ring-1 ring-emerald-200">
                    <span className="text-emerald-700 block">רווח נקי למארז</span>
                    <strong className="text-base text-emerald-800">₪{bundleProfit}</strong>
                  </div>
                </div>
              </div>
              <div className="p-4 border-t bg-[#FAF8F5] flex justify-between items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsBundleBuilderOpen(false);
                    setPrintDoc({
                      type: 'packing_slip',
                      docTitle: `שובר מתנה — ${bundleTitle}`,
                      orderId: new Date().toLocaleDateString('he-IL'),
                      date: new Date().toLocaleDateString('he-IL'),
                      recipient: bundleRecipient || 'חתן / בוגר ישיבת ירוחם',
                      items: selectedBooks.map(b => ({ name: b.title, quantity: 1 })),
                      notes: bundleDedication
                    });
                  }}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> הפק שובר מתנה להדפסה
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `🎁 *${bundleTitle} — הוצאת ספרי ישיבת ירוחם*\n` +
                    `${bundleRecipient ? `לכבוד: ${bundleRecipient}\n` : ''}` +
                    `_${bundleDedication}_\n\n` +
                    `*הספרים במארז:*\n${selectedBooks.map((b, i) => `${i + 1}. ${b.title}`).join('\n')}\n\n` +
                    `*מחיר מיוחד למארז: ₪${bundleCustomPrice}* (במקום ₪${totalRetail})`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" /> שתף מארז בוואטסאפ
                </a>
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל דוח שנתי מסכם להנהלת הישיבה (Executive Board Summary) */}
      {isBoardSummaryOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-stone-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-6 bg-gradient-to-l from-[#1C2414] via-[#2D381E] to-[#3F4E29] text-white flex justify-between items-start shrink-0">
              <div>
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">מצגת נתונים להנהלת הישיבה ולתורמים</span>
                <h3 className="font-editorial text-2xl font-extrabold mt-0.5">הוצאת ספרי ישיבת ההסדר ירוחם — סיכום פעילות</h3>
                <p className="text-xs text-stone-200 mt-1">נכון לתאריך {new Date().toLocaleDateString('he-IL')}</p>
              </div>
              <div className="flex gap-2 print:hidden">
                <button type="button" onClick={() => window.print()} className="bg-amber-400 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5"><Printer className="w-4 h-4" /> הדפס / שמור PDF</button>
                <button onClick={() => setIsBoardSummaryOpen(false)} className="p-2 rounded-xl bg-white/10 text-white"><X className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-[#FAF8F5]">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-white p-4 rounded-2xl ring-1 ring-stone-200">
                  <span className="text-xs font-bold text-stone-500 block">כותרים בקטלוג</span>
                  <span className="text-3xl font-black text-[#3D4A26]">{inventoryList.length}</span>
                </div>
                <div className="bg-white p-4 rounded-2xl ring-1 ring-stone-200">
                  <span className="text-xs font-bold text-stone-500 block">עותקים במלאי</span>
                  <span className="text-3xl font-black text-indigo-700">{totalCopiesInSystem.toLocaleString()}</span>
                </div>
                <div className="bg-white p-4 rounded-2xl ring-1 ring-stone-200">
                  <span className="text-xs font-bold text-stone-500 block">נקודות הפצה וחנויות</span>
                  <span className="text-3xl font-black text-emerald-700">{suppliersList.length}</span>
                </div>
                <div className="bg-white p-4 rounded-2xl ring-1 ring-stone-200">
                  <span className="text-xs font-bold text-stone-500 block">שווי מלאי לצרכן</span>
                  <span className="text-2xl font-black text-amber-700">₪{totalRetailValue.toLocaleString()}</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl ring-1 ring-stone-200 space-y-2 text-xs">
                <h4 className="font-editorial font-extrabold text-base text-stone-900">סיכום הכנסות ותרומה תורנית</h4>
                <div className="flex justify-between py-1.5 border-b border-stone-100"><span>סה"כ הכנסות מתועדות מכלל ערוצי ההפצה:</span><strong className="text-sm text-indigo-700">₪{Math.round(salesAnalytics.totalGrossRevenue).toLocaleString()}</strong></div>
                <div className="flex justify-between py-1.5 border-b border-stone-100"><span>רווח נקי משוער לפיתוח והוצאת ספרים חדשים:</span><strong className="text-sm text-emerald-700">₪{Math.round(salesAnalytics.netProfitEstimate).toLocaleString()}</strong></div>
                <div className="flex justify-between py-1.5"><span>ספרים שחולקו לתורמים ורבנים:</span><strong>{giftLogs.reduce((s, g) => s + Number(g.quantity || 0), 0)} עותקים</strong></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* מודאל אישור פעולות (Confirm Dialog) */}
      {confirmDialog && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-md p-6 space-y-4" dir="rtl">
            <div className="flex items-start gap-3">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${confirmDialog.iconStyle || 'bg-rose-100 text-rose-600'}`}>
                {confirmDialog.icon || <AlertTriangle className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">{confirmDialog.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{confirmDialog.message}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                ביטול
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  if (fn) await fn();
                }}
                className={`px-5 py-2 rounded-xl text-xs font-bold text-white shadow-xs ${confirmDialog.confirmStyle || 'bg-rose-600 hover:bg-rose-700'}`}
              >
                {confirmDialog.confirmText || 'אישור'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* מודאל מפת חנויות ארצית ("איפה קונים את ספרי הישיבה?") */}
      {isStoreLocatorOpen && (() => {
        const inferRegion = (sup) => {
          const text = `${sup.name || ''} ${sup.address || ''} ${sup.notes || ''}`;
          if (/ירושלים|רמות|גבעת שאול|בית וגן|גאולה/.test(text)) return 'ירושלים';
          if (/גוש עציון|אפרת|אלון שבות|כפר עציון|תקוע|נוקדים/.test(text)) return 'גוש עציון';
          if (/תל אביב|רמת גן|גבעתיים|פתח תקווה|בני ברק|ראשון|רחובות|מודיעין|כפר סבא|רעננה|נתניה/.test(text)) return 'מרכז והשרון';
          if (/חיפה|קריות|עפולה|טבריה|צפת|כרמיאל|נהריה|גולן/.test(text)) return 'צפון';
          if (/ירוחם|באר שבע|דימונה|אשקלון|אשדוד|נתיבות|שדרות/.test(text)) return 'דרום';
          return 'כללי / ארצי';
        };

        const enrichedSuppliers = suppliersList.map(sup => {
          const held = getSupplierInventoryItems(sup.name);
          const matchingBook = locatorBookId ? held.find(h => h.bookId === locatorBookId) : null;
          return {
            ...sup,
            region: inferRegion(sup),
            held,
            totalHeld: held.reduce((s, x) => s + x.amount, 0),
            matchingQty: matchingBook ? matchingBook.amount : null
          };
        }).filter(sup => {
          if (locatorRegion !== 'ALL' && sup.region !== locatorRegion) return false;
          if (locatorBookId && !sup.matchingQty) return false;
          return true;
        });

        const selectedBookObj = inventoryList.find(b => b.id === locatorBookId);

        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-stone-200 w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-[#FAF8F5] flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-editorial font-extrabold text-lg text-stone-900 flex items-center gap-2"><Compass className="w-5 h-5 text-emerald-700" /> מפת חנויות ארצית — איפה קונים את ספרי הישיבה?</h3>
                  <p className="text-xs text-stone-500 mt-0.5">איתור מיידי של חנויות וספקים המחזיקים מלאי זמין לפי עיר ואזור</p>
                </div>
                <button onClick={() => setIsStoreLocatorOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-stone-200 text-stone-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">סנן לפי ספר מבוקש:</label>
                    <select value={locatorBookId} onChange={e => setLocatorBookId(e.target.value)} className="w-full p-2.5 border border-stone-200 rounded-xl text-xs font-bold bg-stone-50">
                      <option value="">כל ספרי ההוצאה</option>
                      {[...inventoryList].sort((a, b) => a.title.localeCompare(b.title, 'he')).map(b => (
                        <option key={b.id} value={b.id}>{b.title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">סנן לפי אזור בארץ:</label>
                    <select value={locatorRegion} onChange={e => setLocatorRegion(e.target.value)} className="w-full p-2.5 border border-stone-200 rounded-xl text-xs font-bold bg-stone-50">
                      <option value="ALL">כל הארץ ({suppliersList.length} נקודות)</option>
                      {['ירושלים', 'גוש עציון', 'מרכז והשרון', 'צפון', 'דרום', 'כללי / ארצי'].map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {enrichedSuppliers.length === 0 ? (
                  <div className="bg-stone-50 p-8 rounded-2xl text-center text-xs text-stone-500 space-y-1">
                    <p className="font-bold text-stone-700">לא נמצאו חנויות התואמות לסינון הנוכחי</p>
                    <p>ניתן תמיד להזמין ישירות דרך אתר הישיבה או מישיבת ירוחם.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {enrichedSuppliers.map(sup => (
                      <div key={sup.id} className="p-4 bg-[#FAF8F5] rounded-2xl ring-1 ring-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-stone-900 text-sm">{sup.name}</span>
                            <span className="text-[10px] font-bold bg-[#E9EFE0] text-[#3D4A26] px-2.5 py-0.5 rounded-full">{sup.region}</span>
                          </div>
                          <p className="text-xs text-stone-500">{[sup.address, sup.phone].filter(Boolean).join(' · ') || 'נקודת הפצה רשומה'}</p>
                          <div className="flex flex-wrap gap-1 pt-1">
                            {sup.held.slice(0, 4).map(h => (
                              <span key={h.bookId} className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${h.bookId === locatorBookId ? 'bg-emerald-600 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200'}`}>
                                {h.title}: {h.amount}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="text-left shrink-0">
                          <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl ring-1 ring-emerald-200 block">
                            {locatorBookId ? `${sup.matchingQty} עותקים במלאי` : `${sup.totalHeld} ספרים זמינים`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="p-4 border-t bg-[#FAF8F5] flex justify-between items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={enrichedSuppliers.length === 0}
                  onClick={() => {
                    const header = selectedBookObj
                      ? `📍 *איפה ניתן להשיג את הספר "${selectedBookObj.title}"?*`
                      : `📍 *נקודות מכירה של ספרי הוצאת ישיבת ירוחם:*`;
                    const lines = enrichedSuppliers.map((s, i) => `${i + 1}. *${s.name}* (${s.region})${s.address ? ` — ${s.address}` : ''}${s.phone ? ` | טל׳: ${s.phone}` : ''}`);
                    const msg = `${header}\n\n${lines.join('\n')}\n\nמומלץ לתאם הגעה מול החנות.`;
                    navigator.clipboard?.writeText(msg);
                    showToast('רשימת החנויות הועתקה לשליחה לבוגר/לקוח!', 'success');
                  }}
                  className="bg-[#3D4A26] hover:bg-[#4D5E30] disabled:opacity-40 text-amber-50 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Copy className="w-4 h-4" /> העתק רשימת חנויות לוואטסאפ
                </button>
                <button type="button" onClick={() => setIsStoreLocatorOpen(false)} className="px-4 py-2 text-xs font-bold text-stone-600">סגור</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל מצב יריד / שבת בוגרים (Event Mode) */}
      {isEventModalOpen && (() => {
        const currentEventSales = activeEventName
          ? posSales.filter(s => (s.eventTag || '').trim() === activeEventName.trim())
          : [];
        const eventTotalRev = currentEventSales.reduce((s, x) => s + Number(x.totalAmount || 0), 0);
        const eventBooksCount = currentEventSales.reduce((s, x) => s + (x.items || []).reduce((a, b) => a + Number(b.qty || 0), 0), 0);

        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-stone-200 w-full max-w-md overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-[#FAF8F5] flex justify-between items-center">
                <h3 className="font-editorial font-extrabold text-stone-900 flex items-center gap-2"><PartyPopper className="w-5 h-5 text-amber-600" /> מצב יריד / שבת בוגרים</h3>
                <button onClick={() => setIsEventModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-stone-200 text-stone-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-xs text-stone-600 leading-relaxed">
                  הגדר שם אירוע (למשל: <strong>"שבת בוגרים תשפ״ז"</strong> או <strong>"יום עיון חנוכה"</strong>) — כל מכירה בקופה תסומן תחת האירוע ותקבל סיכום נפרד בסיום.
                </p>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={eventInputDraft}
                    onChange={e => setEventInputDraft(e.target.value)}
                    placeholder="שם האירוע / היריד..."
                    className="w-full p-3 border border-stone-200 rounded-xl text-sm font-bold"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveEventName(eventInputDraft.trim());
                        setIsEventModalOpen(false);
                        showToast(eventInputDraft.trim() ? `מצב אירוע "${eventInputDraft.trim()}" הופעל!` : 'מצב אירוע כובה.', 'success');
                      }}
                      className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-xl text-xs font-extrabold"
                    >
                      הפעל שיוך לאירוע
                    </button>
                    {activeEventName && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveEventName('');
                          setEventInputDraft('');
                          setIsEventModalOpen(false);
                          showToast('מצב אירוע נסגר.', 'info');
                        }}
                        className="bg-stone-100 hover:bg-stone-200 text-stone-700 px-3.5 py-2.5 rounded-xl text-xs font-bold"
                      >
                        סיים אירוע
                      </button>
                    )}
                  </div>
                </div>

                {activeEventName && (
                  <div className="bg-amber-50/80 border border-amber-200 p-4 rounded-2xl space-y-2 text-xs">
                    <p className="font-extrabold text-amber-900">סיכום חי עבור "{activeEventName}":</p>
                    <div className="flex justify-between"><span>מספר עסקאות באירוע:</span><strong>{currentEventSales.length}</strong></div>
                    <div className="flex justify-between"><span>סה"כ ספרים שנמכרו:</span><strong>{eventBooksCount} עותקים</strong></div>
                    <div className="flex justify-between text-sm font-black text-emerald-800 pt-1 border-t border-amber-200">
                      <span>סה"כ פדיון האירוע:</span>
                      <span>₪{eventTotalRev.toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל מחשבון שילוח ואריזה חכם (כולל חישוב משקל לפי עמודים בספר) */}
      {isBoxCalcOpen && (() => {
        const tareGr = Math.max(0, Number(boxTareWeightGr || 0));
        const maxBoxKg = Math.max(1, Number(boxMaxWeightKg || 15));
        const maxBoxGr = maxBoxKg * 1000;
        const maxNetPerBoxGr = Math.max(500, maxBoxGr - tareGr);

        // מצב 1: חישוב מדויק לפי ספרי הקטלוג
        const resolvedRows = boxCalcItems.map(row => {
          const book = inventoryList.find(b => b.id === row.bookId) || inventoryList[0];
          const qty = Math.max(0, Number(row.qty || 0));
          const unitGr = book ? getBookEstimatedWeightGr(book, inventoryList) : 650;
          return { book, qty, unitGr, rowGr: qty * unitGr };
        }).filter(r => r.book && r.qty > 0);

        const exactBooksCount = resolvedRows.reduce((s, r) => s + r.qty, 0);
        const exactNetGr = resolvedRows.reduce((s, r) => s + r.rowGr, 0);
        const exactBoxesNeeded = exactBooksCount > 0 ? Math.max(1, Math.ceil(exactNetGr / maxNetPerBoxGr)) : 0;
        const exactGrossGr = exactNetGr + exactBoxesNeeded * tareGr;
        const exactGrossKg = exactGrossGr / 1000;
        const exactAvgBoxKg = exactBoxesNeeded > 0 ? exactGrossKg / exactBoxesNeeded : 0;

        // מצב 2: חישוב מהיר לפי כמות כללית ומשקל ממוצע
        const quickBooks = Math.max(1, Number(boxCalcBooksCount || 1));
        const quickCap = Math.max(1, Number(boxCalcCapacity || 20));
        const quickWeightGr = Math.max(50, Number(boxCalcAvgWeightGr || 650));
        const quickBoxesNeeded = Math.ceil(quickBooks / quickCap);
        const quickNetGr = quickBooks * quickWeightGr;
        const quickGrossGr = quickNetGr + quickBoxesNeeded * tareGr;
        const quickGrossKg = quickGrossGr / 1000;
        const quickAvgBoxKg = quickBoxesNeeded > 0 ? quickGrossKg / quickBoxesNeeded : 0;

        // מצב 3: חישוב משקל לפי מספר עמודים, סוג כריכה, פורמט וסוג נייר
        const estBookWeightFromPagesGr = calculateWeightFromPagesGr({
          pages: boxCalcPages,
          paperGsm: boxCalcPaperGsm,
          bindingType: boxCalcBinding,
          formatSize: boxCalcFormat
        });
        const pageBooksQty = Math.max(1, Number(boxCalcPageQty || 1));
        const pageNetGr = estBookWeightFromPagesGr * pageBooksQty;
        const pageBoxesNeeded = pageNetGr > 0 ? Math.max(1, Math.ceil(pageNetGr / maxNetPerBoxGr)) : 0;
        const pageGrossGr = pageNetGr + pageBoxesNeeded * tareGr;
        const pageGrossKg = pageGrossGr / 1000;
        const pageAvgBoxKg = pageBoxesNeeded > 0 ? pageGrossKg / pageBoxesNeeded : 0;

        const activeBoxes = boxCalcMode === 'exact' ? exactBoxesNeeded : boxCalcMode === 'pages' ? pageBoxesNeeded : quickBoxesNeeded;
        const activeBooks = boxCalcMode === 'exact' ? exactBooksCount : boxCalcMode === 'pages' ? pageBooksQty : quickBooks;
        const activeNetKg = ((boxCalcMode === 'exact' ? exactNetGr : boxCalcMode === 'pages' ? pageNetGr : quickNetGr) / 1000).toFixed(2);
        const activeGrossKg = (boxCalcMode === 'exact' ? exactGrossKg : boxCalcMode === 'pages' ? pageGrossKg : quickGrossKg).toFixed(2);
        const activeAvgBoxKg = boxCalcMode === 'exact' ? exactAvgBoxKg : boxCalcMode === 'pages' ? pageAvgBoxKg : quickAvgBoxKg;
        const isOverBoxLimit = activeBoxes > 0 && (activeAvgBoxKg > maxBoxKg || (boxCalcMode === 'exact' && resolvedRows.some(r => (r.unitGr + tareGr) > maxBoxGr)));

        const handleCopyCourierSummary = async () => {
          const linesText = boxCalcMode === 'exact'
            ? resolvedRows.map(r => `• ${r.book.title}: ${r.qty} יח׳ (${((r.rowGr) / 1000).toFixed(2)} ק"ג)`).join('\n')
            : boxCalcMode === 'pages'
              ? `• ספר לפי ${boxCalcPages} עמ׳ (כריכה ${boxCalcBinding === 'soft' ? 'רכה' : boxCalcBinding === 'booklet' ? 'חוברת' : 'קשה'}, נייר ${boxCalcPaperGsm} גר׳): ${estBookWeightFromPagesGr} גרם ליח׳ × ${pageBooksQty} עותקים`
              : `• סה"כ ספרים: ${quickBooks} (משקל ממוצע ${quickWeightGr} גרם ליח׳)`;
          const msg =
            `סיכום אריזה ומשלוח לשליח — הוצאת ספרי ישיבת ירוחם\n` +
            `• סה"כ פריטים: ${activeBooks} עותקים\n` +
            `• כמות ארגזים: ${activeBoxes} ארגזים (קרטון ריק: ${tareGr} גרם/ארגז)\n` +
            `• משקל ספרים נטו: ${activeNetKg} ק"ג\n` +
            `• משקל משלוח כולל (ברוטו): ${activeGrossKg} ק"ג (ממוצע ~${activeAvgBoxKg.toFixed(1)} ק"ג לארגז)\n` +
            `${linesText ? `\nפירוט תכולה:\n${linesText}` : ''}`;
          try {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(msg);
            } else {
              throw new Error('fallback');
            }
          } catch {
            const ta = document.createElement('textarea');
            ta.value = msg;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch {}
            document.body.removeChild(ta);
          }
          showToast('סיכום המשלוח לשליח הועתק לוואטסאפ!', 'success');
        };

        const handleApplyPagesWeightToBook = async () => {
          const targetId = boxCalcApplyBookId || inventoryList[0]?.id;
          const targetBook = inventoryList.find(b => b.id === targetId);
          if (!targetBook || estBookWeightFromPagesGr <= 0) return;
          const now = Date.now();
          setInventoryList(prev => prev.map(b => b.id === targetBook.id ? { ...b, pages: Number(boxCalcPages), weightGr: estBookWeightFromPagesGr, updatedAt: now } : b));
          if (db && dbConnected) {
            try { await updateDoc(getDocRef('inventory', targetBook.id), { pages: Number(boxCalcPages), weightGr: estBookWeightFromPagesGr, updatedAt: now }); } catch {}
          }
          showToast(`המשקל (${estBookWeightFromPagesGr} גרם · ${boxCalcPages} עמ׳) נשמר עבור "${targetBook.title}"!`, 'success');
        };

        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-slate-50 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Boxes className="w-5 h-5 text-indigo-600" /> מחשבון משקל ספרים, עמודים ואריזה</h3>
                  <p className="text-xs text-slate-500 mt-0.5">חישוב מדויק לפי קטלוג, לפי כמות עמודים ומפרט דפוס, או הערכה מהירה</p>
                </div>
                <button onClick={() => setIsBoxCalcOpen(false)} className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setBoxCalcMode('exact')}
                    className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all ${boxCalcMode === 'exact' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}`}
                  >
                    לפי ספרי הקטלוג
                  </button>
                  <button
                    type="button"
                    onClick={() => setBoxCalcMode('pages')}
                    className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all ${boxCalcMode === 'pages' ? 'bg-white text-[#B91C1C] shadow-xs' : 'text-slate-600'}`}
                  >
                    חישוב לפי עמודים
                  </button>
                  <button
                    type="button"
                    onClick={() => setBoxCalcMode('quick')}
                    className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all ${boxCalcMode === 'quick' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}`}
                  >
                    חישוב מהיר
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">משקל קרטון ריק (גרם)</label>
                    <input type="number" min="0" step="50" value={boxTareWeightGr} onChange={e => setBoxTareWeightGr(Number(e.target.value))} className="w-full p-2 border border-slate-200 rounded-xl font-bold text-center bg-white" dir="ltr" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">מגבלת משקל מקסימלית לארגז (ק"ג)</label>
                    <input type="number" min="1" step="0.5" value={boxMaxWeightKg} onChange={e => setBoxMaxWeightKg(Number(e.target.value))} className="w-full p-2 border border-slate-200 rounded-xl font-bold text-center bg-white" dir="ltr" />
                  </div>
                </div>

                {boxCalcMode === 'exact' ? (
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-extrabold text-slate-700">ספרים במשלוח:</span>
                      <button
                        type="button"
                        onClick={() => setBoxCalcItems(prev => [...prev, { bookId: inventoryList[0]?.id || '', qty: 5 }])}
                        className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> הוסף ספר למשלוח
                      </button>
                    </div>
                    <div className="space-y-2 max-h-52 overflow-y-auto pl-1">
                      {boxCalcItems.map((row, idx) => {
                        const matched = inventoryList.find(b => b.id === row.bookId) || inventoryList[0];
                        const estGr = matched ? getBookEstimatedWeightGr(matched, inventoryList) : 650;
                        return (
                          <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
                            <select
                              value={matched?.id || ''}
                              onChange={e => setBoxCalcItems(prev => prev.map((it, i) => i === idx ? { ...it, bookId: e.target.value } : it))}
                              className="flex-1 p-2 border border-slate-200 rounded-xl bg-white font-medium"
                            >
                              {inventoryList.map(b => (
                                <option key={b.id} value={b.id}>{b.title} ({getBookEstimatedWeightGr(b, inventoryList)} גר׳)</option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min="1"
                              value={row.qty}
                              onChange={e => setBoxCalcItems(prev => prev.map((it, i) => i === idx ? { ...it, qty: Number(e.target.value) } : it))}
                              className="w-20 p-2 border border-slate-200 rounded-xl text-center font-bold bg-white"
                              dir="ltr"
                            />
                            <span className="text-[11px] font-bold text-slate-500 w-16 text-center shrink-0">
                              {((estGr * Math.max(0, Number(row.qty || 0))) / 1000).toFixed(1)} ק"ג
                            </span>
                            {boxCalcItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setBoxCalcItems(prev => prev.filter((_, i) => i !== idx))}
                                className="p-1.5 text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : boxCalcMode === 'pages' ? (
                  <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">כמות עמודים</label>
                        <input type="number" min="8" step="16" value={boxCalcPages} onChange={e => setBoxCalcPages(Number(e.target.value))} className="w-full p-2 border border-slate-200 rounded-xl font-bold text-center bg-white" dir="ltr" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">סוג כריכה</label>
                        <select value={boxCalcBinding} onChange={e => setBoxCalcBinding(e.target.value)} className="w-full p-2 border border-slate-200 rounded-xl font-bold bg-white">
                          <option value="hard">כריכה קשה (+210g)</option>
                          <option value="soft">כריכה רכה (+52g)</option>
                          <option value="booklet">חוברת סיכות (+22g)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">סוג נייר</label>
                        <select value={boxCalcPaperGsm} onChange={e => setBoxCalcPaperGsm(Number(e.target.value))} className="w-full p-2 border border-slate-200 rounded-xl font-bold bg-white">
                          <option value={80}>נטול עץ 80 גר׳</option>
                          <option value={90}>קרם תורני 90 גר׳</option>
                          <option value={100}>עבה 100 גר׳</option>
                          <option value={115}>כרומו 115 גר׳</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">פורמט גודל</label>
                        <select value={boxCalcFormat} onChange={e => setBoxCalcFormat(e.target.value)} className="w-full p-2 border border-slate-200 rounded-xl font-bold bg-white">
                          <option value="compact">פורמט כיס</option>
                          <option value="standard">סטנדרטי (17×24)</option>
                          <option value="large">אלבומי / גדול</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded-xl border border-slate-200">
                      <div>
                        <span className="text-[11px] text-slate-500 block">משקל משוער לספר בודד:</span>
                        <span className="text-lg font-black text-[#0F172A] tabular-nums">{estBookWeightFromPagesGr} גרם ({(estBookWeightFromPagesGr / 1000).toFixed(2)} ק"ג)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="font-bold text-slate-600">כמות עותקים במשלוח:</label>
                        <input type="number" min="1" value={boxCalcPageQty} onChange={e => setBoxCalcPageQty(Number(e.target.value))} className="w-20 p-2 border border-slate-200 rounded-xl text-center font-bold" dir="ltr" />
                      </div>
                    </div>

                    {userRole === 'admin' && inventoryList.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <select
                          value={boxCalcApplyBookId || inventoryList[0]?.id || ''}
                          onChange={e => setBoxCalcApplyBookId(e.target.value)}
                          className="flex-1 p-2 border border-slate-200 rounded-xl bg-white font-medium"
                        >
                          {inventoryList.map(b => <option key={b.id} value={b.id}>{b.title}</option>)}
                        </select>
                        <button
                          type="button"
                          onClick={handleApplyPagesWeightToBook}
                          className="bg-[#0F172A] hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl font-bold shrink-0"
                        >
                          שמור משקל ועמודים בספר
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2.5 text-xs">
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">כמות ספרים</label>
                      <input type="number" min="1" value={boxCalcBooksCount} onChange={e => setBoxCalcBooksCount(Number(e.target.value))} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-center" dir="ltr" />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">ספרים בארגז</label>
                      <input type="number" min="1" value={boxCalcCapacity} onChange={e => setBoxCalcCapacity(Number(e.target.value))} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-center" dir="ltr" />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">משקל ספר (גרם)</label>
                      <input type="number" min="50" step="50" value={boxCalcAvgWeightGr} onChange={e => setBoxCalcAvgWeightGr(Number(e.target.value))} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-center" dir="ltr" />
                    </div>
                  </div>
                )}

                {isOverBoxLimit && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-2xl text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>שימו לב: המשקל הממוצע לארגז ({activeAvgBoxKg.toFixed(1)} ק"ג) חורג מהמגבלה שהוגדרה ({maxBoxKg} ק"ג)! מומלץ לפצל ליותר ארגזים.</span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2.5 text-center tabular-nums">
                  <div className="bg-indigo-50 p-3.5 rounded-2xl border border-indigo-100">
                    <span className="text-[11px] font-bold text-indigo-700 block">ארגזים נדרשים</span>
                    <span className="text-2xl font-black text-indigo-900">{activeBoxes}</span>
                    <span className="text-[10px] text-indigo-600 block mt-0.5">~{activeAvgBoxKg.toFixed(1)} ק"ג לארגז</span>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-600 block">משקל ספרים נטו</span>
                    <span className="text-2xl font-black text-slate-800">{activeNetKg} ק"ג</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">{activeBooks} פריטים</span>
                  </div>
                  <div className="bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200">
                    <span className="text-[11px] font-bold text-emerald-700 block">ברוטו (כולל קרטונים)</span>
                    <span className="text-2xl font-black text-emerald-800">{activeGrossKg} ק"ג</span>
                    <span className="text-[10px] text-emerald-700 block mt-0.5">מוכן לשליח</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCourierSummary}
                  disabled={activeBooks === 0}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm"
                >
                  <Copy className="w-4 h-4" /> העתק סיכום לשליח (וואטסאפ)
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל רשימת המתנה לספר שאזל מהמלאי (Waitlist) */}
      {waitlistModalBook && (() => {
        const liveBook = inventoryList.find(b => b.id === waitlistModalBook.id) || waitlistModalBook;
        const bookWaitlist = waitlist
          .filter(w => w.bookId === liveBook.id)
          .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

        return (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[96] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200/80 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-amber-50/70 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-amber-600" /> רשימת המתנה — {liveBook.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    מלאי נוכחי: <strong>{calculateTotalStock(liveBook)}</strong> · כשתקלוט הדפסה חדשה המערכת תתריע אוטומטית על הממתינים
                  </p>
                </div>
                <button onClick={() => setWaitlistModalBook(null)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                <form onSubmit={handleAddWaitlistEntry} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50/90 p-4 rounded-2xl ring-1 ring-slate-200/70">
                  <input required placeholder="שם הלקוח הממתין *" value={waitlistForm.customerName} onChange={e => setWaitlistForm({ ...waitlistForm, customerName: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" />
                  <input placeholder="טלפון לוואטסאפ" value={waitlistForm.phone} onChange={e => setWaitlistForm({ ...waitlistForm, phone: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" dir="ltr" />
                  <input type="number" min="1" required placeholder="כמות מבוקשת" value={waitlistForm.quantity} onChange={e => setWaitlistForm({ ...waitlistForm, quantity: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white font-bold" dir="ltr" />
                  <input placeholder="הערה (אופציונלי)" value={waitlistForm.notes} onChange={e => setWaitlistForm({ ...waitlistForm, notes: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl text-xs bg-white" />
                  <button type="submit" className="sm:col-span-2 bg-amber-600 hover:bg-amber-700 text-white py-2.5 rounded-xl text-xs font-extrabold shadow-xs">
                    + רשום ממתין ברשימה
                  </button>
                </form>

                <div className="space-y-2">
                  {bookWaitlist.length === 0 ? (
                    <p className="text-center text-slate-400 text-xs py-6">אין ממתינים רשומים לספר זה.</p>
                  ) : bookWaitlist.map(w => {
                    const phone = formatWhatsAppPhone(w.phone);
                    const msg = `שלום ${w.customerName},\nשמחים לעדכן שהספר "${liveBook.title}" חזר למלאי בהוצאת ישיבת ירוחם! (שמרנו לך ${w.quantity} עותקים לפי בקשתך).`;
                    const waHref = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;
                    return (
                      <div key={w.id} className={`p-3.5 rounded-2xl ring-1 text-xs flex flex-wrap justify-between items-center gap-2 ${w.notified ? 'bg-emerald-50/60 ring-emerald-200' : 'bg-slate-50/90 ring-slate-200/70'}`}>
                        <div>
                          <p className="font-extrabold text-slate-900">
                            {w.customerName} <span className="bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full text-[10px] mr-1">×{w.quantity}</span>
                            {w.notified && <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] mr-1">✓ עודכן</span>}
                          </p>
                          <p className="text-slate-500 mt-0.5">{[w.phone, w.date, w.notes].filter(Boolean).join(' · ')}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => handleMarkWaitlistNotified(w)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> הודע בוואטסאפ
                          </a>
                          <button type="button" onClick={() => handleDeleteWaitlistEntry(w)} className="p-1.5 text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* התראת חזרה למלאי אוטומטית עם רשימת ממתינים */}
      {restockWaitlistAlert && (() => {
        const { book, waitingEntries = [] } = restockWaitlistAlert;
        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[99] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-amber-200 w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-gradient-to-l from-amber-50 to-emerald-50 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                    <PartyPopper className="w-5 h-5 text-amber-600" />
                    הספר חזר למלאי — יש {waitingEntries.length} ממתינים!
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    "{book.title}" נקלט למחסן (מלאי חדש: {book.publisherStock} עותקים). שלח התראה מיידית לממתינים:
                  </p>
                </div>
                <button onClick={() => setRestockWaitlistAlert(null)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-2.5 flex-1">
                {waitingEntries.map(entry => {
                  const phone = formatWhatsAppPhone(entry.phone);
                  const msg =
                    `שלום ${entry.customerName} היקר! 📚\n` +
                    `בשורה משמחת מהוצאת ספרי ישיבת ירוחם:\n` +
                    `הספר שחיכית לו *"${book.title}"* חזר עכשיו למלאי!\n` +
                    `ביקשת ${entry.quantity} עותקים — נשמח לשמור לך אותם או לתאם משלוח. להזמנה השב להודעה זו!`;
                  const waHref = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;
                  return (
                    <div key={entry.id} className={`p-3.5 rounded-2xl ring-1 flex flex-wrap justify-between items-center gap-2 text-xs ${entry.notified ? 'bg-emerald-50 ring-emerald-200' : 'bg-slate-50 ring-slate-200'}`}>
                      <div>
                        <p className="font-extrabold text-slate-900">{entry.customerName} (×{entry.quantity})</p>
                        <p className="text-slate-500 mt-0.5">{entry.phone || 'ללא טלפון'} {entry.notes ? `· ${entry.notes}` : ''}</p>
                      </div>
                      {entry.notified ? (
                        <span className="bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-xl font-extrabold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> עודכן בוואטסאפ
                        </span>
                      ) : (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handleMarkWaitlistNotified(entry)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 shadow-xs"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> שלח עדכון בוואטסאפ
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="p-4 border-t bg-slate-50/80 flex justify-end shrink-0">
                <button type="button" onClick={() => setRestockWaitlistAlert(null)} className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700">סגור</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל פוסטר מחירים להדפסה A4 לדוכן הספרים */}
      {isPosterModalOpen && (() => {
        const posterBooks = inventoryList
          .filter(b => posterSelectedBookIds.includes(b.id))
          .sort((a, b) => a.title.localeCompare(b.title, 'he'));
        const payboxQr = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(paymentLinks.paybox || DEFAULT_PAYBOX_LINK)}`;
        const creditQr = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(paymentLinks.creditBit || DEFAULT_CREDIT_BIT_LINK)}`;

        return (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-[97] flex items-center justify-center p-4 print:static print:bg-white print:p-0 print:block">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden print:max-h-none print:shadow-none print:ring-0 print:rounded-none" dir="rtl">
              <div className="p-4 border-b bg-slate-50/90 flex flex-wrap justify-between items-center gap-3 shrink-0 print:hidden">
                <div>
                  <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Printer className="w-5 h-5 text-indigo-600" /> מחולל פוסטר מחירים לדוכן (A4)</h3>
                  <p className="text-xs text-slate-500">בחר את הספרים שיופיעו בשלט והדפס עמוד A4 נקי עם שני קודי QR לתשלום</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xs">
                    <Printer className="w-4 h-4" /> הדפס פוסטר A4 / שמור PDF
                  </button>
                  <button onClick={() => setIsPosterModalOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 print:block print:overflow-visible">
                {/* פאנל בחירת ספרים (מוסתר בהדפסה) */}
                <div className="lg:col-span-4 border-l border-slate-200 p-4 bg-slate-50/60 space-y-3 print:hidden">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">כותרת הפוסטר</label>
                    <input
                      type="text"
                      value={posterTitle}
                      onChange={e => setPosterTitle(e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded-xl text-xs bg-white font-bold"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => setPosterSelectedBookIds(inventoryList.map(b => b.id))} className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold hover:bg-indigo-100">בחר הכל</button>
                    <button type="button" onClick={() => setPosterSelectedBookIds(inventoryList.filter(b => calculateTotalStock(b) > 0).map(b => b.id))} className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold hover:bg-emerald-100">רק ספרים במלאי</button>
                    <button type="button" onClick={() => setPosterSelectedBookIds([])} className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 text-[11px] font-bold hover:bg-slate-300">נקה בחירה</button>
                  </div>
                  <div className="space-y-1.5 max-h-[54vh] overflow-y-auto pl-1">
                    {[...inventoryList].sort((a, b) => a.title.localeCompare(b.title, 'he')).map(book => {
                      const checked = posterSelectedBookIds.includes(book.id);
                      const eff = getEffectiveBookPrices(book);
                      return (
                        <label key={book.id} className={`flex items-center justify-between gap-2 p-2 rounded-xl border text-xs cursor-pointer ${checked ? 'bg-white border-indigo-400 font-bold text-slate-900' : 'bg-white/60 border-slate-200 text-slate-500'}`}>
                          <span className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={e => setPosterSelectedBookIds(prev => e.target.checked ? [...prev, book.id] : prev.filter(id => id !== book.id))}
                              className="rounded text-indigo-600"
                            />
                            <span className="truncate">{book.title}</span>
                          </span>
                          <span className="text-[11px] text-emerald-700 shrink-0">₪{eff.yeshiva}/{eff.general}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* תצוגת דף A4 להדפסה */}
                <div className="lg:col-span-8 p-4 md:p-6 bg-slate-200/60 overflow-y-auto print:p-0 print:bg-white print:overflow-visible">
                  <div className="print-paper-surface bg-white w-full max-w-[210mm] mx-auto p-6 md:p-8 rounded-2xl shadow-lg border border-stone-300 space-y-5 print:shadow-none print:border-0 print:rounded-none print:p-4">
                    <div className="border-b-4 border-[#3D4A26] pb-4 text-center space-y-1">
                      <p className="text-xs font-extrabold tracking-widest text-[#3D4A26] uppercase">הוצאת ספרי ישיבת ההסדר ירוחם</p>
                      <h2 className="font-editorial text-2xl md:text-3xl font-black text-stone-900">{posterTitle}</h2>
                      <p className="text-xs text-stone-500">מחירון רשמי לדוכן · תשלום מהיר בסריקה למטה</p>
                    </div>

                    {posterBooks.length === 0 ? (
                      <p className="text-center text-slate-400 py-12 text-sm">בחר לפחות ספר אחד מהרשימה להצגה בפוסטר.</p>
                    ) : (
                      <table className="w-full text-right border-collapse text-sm">
                        <thead>
                          <tr className="bg-[#F3EFE6] text-stone-900 border-y-2 border-[#3D4A26]">
                            <th className="py-2.5 px-3 font-extrabold">שם הספר / הסדרה</th>
                            <th className="py-2.5 px-3 font-extrabold text-center w-32">מחיר תלמיד ישיבה</th>
                            <th className="py-2.5 px-3 font-extrabold text-center w-32">מחיר אורח / כללי</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200">
                          {posterBooks.map((book, idx) => {
                            const eff = getEffectiveBookPrices(book);
                            return (
                              <tr key={book.id} className={idx % 2 === 1 ? 'bg-stone-50/70' : 'bg-white'}>
                                <td className="py-2 px-3 font-bold text-stone-900">{book.title}</td>
                                <td className="py-2 px-3 text-center font-black text-emerald-800 text-base">
                                  {eff.yeshiva > 0 ? `₪${eff.yeshiva}` : '—'}
                                </td>
                                <td className="py-2 px-3 text-center font-extrabold text-stone-800 text-base">
                                  {eff.general > 0 ? `₪${eff.general}` : eff.yeshivaGuest > 0 ? `₪${eff.yeshivaGuest}` : '—'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}

                    <div className="border-t-2 border-stone-300 pt-4 grid grid-cols-2 gap-4 items-center text-center">
                      <div className="p-3 rounded-2xl border border-stone-200 bg-stone-50/60 space-y-1.5">
                        <p className="font-extrabold text-sky-900 text-sm">תשלום מהיר בפייבוקס (PayBox)</p>
                        <img src={payboxQr} alt="QR PayBox" className="w-32 h-32 mx-auto rounded-lg border border-stone-200 bg-white p-1" />
                        <p className="text-[10px] text-stone-500">סרוק עם מצלמת הטלפון לתשלום בפייבוקס</p>
                      </div>
                      <div className="p-3 rounded-2xl border border-stone-200 bg-stone-50/60 space-y-1.5">
                        <p className="font-extrabold text-indigo-900 text-sm">תשלום באשראי / ביט</p>
                        <img src={creditQr} alt="QR Credit Bit" className="w-32 h-32 mx-auto rounded-lg border border-stone-200 bg-white p-1" />
                        <p className="text-[10px] text-stone-500">סרוק לסליקת כרטיס אשראי או ביט</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל דף חשבון / דרישת תשלום חודשית לספק */}
      {supplierStatementTarget && (() => {
        const sup = supplierStatementTarget;
        const allSupLogs = supplierLogs
          .filter(l => (l.supplierName || '').trim() === (sup.name || '').trim())
          .sort((a, b) => Number(a.timestamp || 0) - Number(b.timestamp || 0));

        const getMonthKey = (log) => {
          const ts = Number(log.timestamp || 0);
          if (ts > 0) {
            const d = new Date(ts);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          }
          return 'אחר';
        };
        const availableMonths = Array.from(new Set(allSupLogs.map(getMonthKey)));
        const filteredLogs = supplierStatementMonth === 'ALL'
          ? allSupLogs
          : allSupLogs.filter(l => getMonthKey(l) === supplierStatementMonth);

        const totalCharges = filteredLogs.filter(l => l.type !== 'return').reduce((s, l) => s + Number(l.totalAmount || 0), 0);
        const totalPaid = filteredLogs.filter(l => l.type !== 'return').reduce((s, l) => {
          if (l.paymentStatus === 'paid') return s + Number(l.totalAmount || 0);
          if (l.paymentStatus === 'partial') return s + Math.min(Number(l.totalAmount || 0), Number(l.paidAmount || 0));
          return s;
        }, 0);
        const periodOpenBalance = Math.max(0, totalCharges - totalPaid);
        const totalAccountDebt = getSupplierOpenDebt(sup.name);

        const phone = formatWhatsAppPhone(sup.phone);
        const waText =
          `📄 *דף חשבון / דרישת תשלום — הוצאת ספרי ישיבת ירוחם*\n` +
          `לכבוד: ${sup.name}${sup.contact ? ` (${sup.contact})` : ''}\n` +
          `תקופה: ${supplierStatementMonth === 'ALL' ? 'כל התנועות הפתוחות וההיסטוריה' : supplierStatementMonth}\n\n` +
          `• סה"כ חיובים בתקופה: ₪${totalCharges.toLocaleString()}\n` +
          `• סה"כ תשלומים שהתקבלו: ₪${totalPaid.toLocaleString()}\n` +
          `• *יתרה סופית פתוחה לתשלום: ₪${periodOpenBalance.toLocaleString()}*\n` +
          `${supplierStatementMonth !== 'ALL' && totalAccountDebt !== periodOpenBalance ? `(יתרה מצטברת כוללת בכרטסת: ₪${totalAccountDebt.toLocaleString()})\n` : ''}\n` +
          `פירוט תנועות אחרונות:\n` +
          `${filteredLogs.slice(-8).map(l => `- ${l.date}: ${l.action} — ₪${Number(l.totalAmount || 0).toLocaleString()} (יתרה: ₪${getLogRemainingDebt(l).toLocaleString()})`).join('\n')}\n\n` +
          `נשמח לעדכון לאחר העברה. תודה רבה!`;
        const waHref = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(waText)}` : `https://wa.me/?text=${encodeURIComponent(waText)}`;

        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[97] flex items-center justify-center p-4 print:static print:bg-white print:p-0 print:block">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden print:max-h-none print:shadow-none print:ring-0 print:rounded-none" dir="rtl">
              <div className="p-4 border-b bg-slate-50/90 flex flex-wrap justify-between items-center gap-2 shrink-0 print:hidden">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-extrabold text-slate-900">דף חשבון חודשי — {sup.name}</h3>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={supplierStatementMonth}
                    onChange={e => setSupplierStatementMonth(e.target.value)}
                    className="p-2 border border-slate-200 rounded-xl text-xs font-bold bg-white"
                  >
                    <option value="ALL">כל התקופות</option>
                    {availableMonths.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" /> שלח בוואטסאפ
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <Printer className="w-4 h-4" /> הדפס / PDF
                  </button>
                  <button onClick={() => setSupplierStatementTarget(null)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="print-paper-surface p-6 overflow-y-auto space-y-5 flex-1 print:overflow-visible print:p-4">
                <div className="border-b-2 border-slate-800 pb-4 flex justify-between items-start">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">הוצאת ספרי ישיבת ההסדר ירוחם</h2>
                    <p className="text-sm font-bold text-indigo-800 mt-0.5">דף חשבון / דרישת תשלום לספק</p>
                  </div>
                  <div className="text-left text-xs text-slate-600">
                    <p>תאריך הפקה: {new Date().toLocaleDateString('he-IL')}</p>
                    <p>תקופה: {supplierStatementMonth === 'ALL' ? 'מצטבר מלא' : supplierStatementMonth}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs flex flex-wrap justify-between gap-2">
                  <div>
                    <p><strong>לכבוד:</strong> {sup.name}</p>
                    {sup.contact && <p><strong>איש קשר:</strong> {sup.contact}</p>}
                  </div>
                  <div className="text-left">
                    {sup.phone && <p><strong>טלפון:</strong> {sup.phone}</p>}
                    {sup.address && <p><strong>כתובת:</strong> {sup.address}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <span className="text-[11px] text-slate-500 block">סה"כ חיובים</span>
                    <strong className="text-lg text-slate-900">₪{totalCharges.toLocaleString()}</strong>
                  </div>
                  <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50">
                    <span className="text-[11px] text-emerald-700 block">שולם / חלקי</span>
                    <strong className="text-lg text-emerald-800">₪{totalPaid.toLocaleString()}</strong>
                  </div>
                  <div className="p-3 rounded-xl border border-rose-200 bg-rose-50">
                    <span className="text-[11px] text-rose-700 block">יתרה פתוחה לתשלום</span>
                    <strong className="text-xl text-rose-800">₪{periodOpenBalance.toLocaleString()}</strong>
                  </div>
                </div>

                {filteredLogs.length === 0 ? (
                  <p className="text-center text-slate-400 text-xs py-8">אין תנועות בתקופה שנבחרה.</p>
                ) : (
                  <table className="w-full text-right border-collapse border border-slate-300 text-xs">
                    <thead className="bg-slate-100">
                      <tr>
                        <th className="border border-slate-300 p-2">תאריך</th>
                        <th className="border border-slate-300 p-2">תיאור פעולה</th>
                        <th className="border border-slate-300 p-2 text-center">סכום חיוב</th>
                        <th className="border border-slate-300 p-2 text-center">שולם</th>
                        <th className="border border-slate-300 p-2 text-center">יתרה לתשלום</th>
                        <th className="border border-slate-300 p-2 text-center">אישור ספק</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLogs.map((log, i) => {
                        const isReturn = log.type === 'return';
                        const total = isReturn ? 0 : Number(log.totalAmount || 0);
                        const paid = isReturn ? 0 : log.paymentStatus === 'paid' ? total : log.paymentStatus === 'partial' ? Math.min(total, Number(log.paidAmount || 0)) : 0;
                        const rem = getLogRemainingDebt(log);
                        return (
                          <tr key={log.id || i}>
                            <td className="border border-slate-300 p-2 whitespace-nowrap">{log.date}</td>
                            <td className="border border-slate-300 p-2">
                              <div className="font-bold">{log.action}</div>
                              {log.details && <div className="text-[11px] text-slate-500 whitespace-pre-line mt-0.5">{log.details}</div>}
                            </td>
                            <td className="border border-slate-300 p-2 text-center font-bold">{isReturn ? 'זיכוי/החזרה' : `₪${total.toLocaleString()}`}</td>
                            <td className="border border-slate-300 p-2 text-center text-emerald-700 font-bold">₪{paid.toLocaleString()}</td>
                            <td className="border border-slate-300 p-2 text-center text-rose-700 font-extrabold">₪{rem.toLocaleString()}</td>
                            <td className="border border-slate-300 p-2 text-center">{log.supplierConfirmed ? `✓ ${log.supplierConfirmedAt || 'אושר'}` : '—'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל סימולטור הדפסה מול מלאי קיים (Print Run Planner) */}
      {isPrintPlannerOpen && (() => {
        const selectedBook = inventoryList.find(b => b.id === printPlannerBookId) || inventoryList[0];
        if (!selectedBook) return null;
        const normTarget = normalizeBookTitle(selectedBook.title);
        const totalStock = calculateTotalStock(selectedBook);

        let soldAll = 0;
        posSales.forEach(s => (s.items || []).forEach(it => {
          if (it.bookId === selectedBook.id || normalizeBookTitle(it.title) === normTarget) soldAll += Number(it.qty || 0);
        }));
        ordersList.filter(o => !o.isTest).forEach(o => (o.items || []).forEach(it => {
          if (normalizeBookTitle(it.name) === normTarget) soldAll += Number(it.quantity || 0);
        }));
        supplierLogs.filter(l => l.type !== 'return').forEach(log => {
          String(log.details || '').split('\n').forEach(line => {
            const m = line.match(/^\d+\.\s*(.+?)\s*[—–-]\s*(\d+)\s*עותקים/);
            if (m && normalizeBookTitle(m[1]) === normTarget) soldAll += Number(m[2] || 0);
          });
        });

        const observedPace = soldAll > 0 ? Number(Math.max(0.1, soldAll / 60).toFixed(2)) : 0.5;
        const dailyPace = printPlannerDailyPace !== '' && Number(printPlannerDailyPace) > 0
          ? Number(printPlannerDailyPace)
          : observedPace;
        const targetMonths = Math.max(1, Number(printPlannerTargetMonths || 12));
        const leadDays = Math.max(0, Number(printPlannerLeadDays || 21));

        const daysUntilOut = dailyPace > 0 ? Math.floor(totalStock / dailyPace) : 0;
        const stockoutDate = new Date(Date.now() + daysUntilOut * 24 * 60 * 60 * 1000).toLocaleDateString('he-IL');
        const neededGross = Math.max(0, (targetMonths * 30 + leadDays) * dailyPace - totalStock);
        const recommendedPrintRun = Math.max(100, Math.ceil(neededGross / 50) * 50);
        const unitCost = Number(selectedBook.productionCost || findMatchingCatalogBook(selectedBook.title)?.productionCost || 14);
        const estimatedBudget = Math.round(recommendedPrintRun * unitCost);

        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-gradient-to-l from-teal-50 to-indigo-50 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                    <Printer className="w-5 h-5 text-teal-600" /> סימולטור הדפסה מול מלאי קיים
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">תחזית אזילת מלאי לפי קצב מכירה יומי והמלצה לכמות הדפסה אופטימלית למהדורה הבאה</p>
                </div>
                <button onClick={() => setIsPrintPlannerOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50/90 p-4 rounded-2xl ring-1 ring-slate-200/70 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-600 mb-1">בחר ספר לבדיקה ותכנון מהדורה</label>
                    <select
                      value={selectedBook.id}
                      onChange={e => { setPrintPlannerBookId(e.target.value); setPrintPlannerDailyPace(''); }}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-bold text-sm"
                    >
                      {inventoryList.map(b => <option key={b.id} value={b.id}>{b.title} (מלאי כולל: {calculateTotalStock(b)})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">קצב מכירה יומי (עותקים/יום — נמדד: {observedPace})</label>
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={printPlannerDailyPace !== '' ? printPlannerDailyPace : observedPace}
                      onChange={e => setPrintPlannerDailyPace(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-bold text-center"
                      dir="ltr"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">יעד כיסוי (חודשים)</label>
                      <input type="number" min="1" max="36" value={printPlannerTargetMonths} onChange={e => setPrintPlannerTargetMonths(Number(e.target.value))} className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-bold text-center" dir="ltr" />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">זמן דפוס (ימים)</label>
                      <input type="number" min="0" max="120" value={printPlannerLeadDays} onChange={e => setPrintPlannerLeadDays(Number(e.target.value))} className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-bold text-center" dir="ltr" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  <div className={`p-4 rounded-2xl ring-1 ${daysUntilOut <= leadDays ? 'bg-rose-50 ring-rose-200' : 'bg-amber-50 ring-amber-200'}`}>
                    <span className="text-[11px] font-bold text-slate-600 block">ימים עד אזילת המלאי</span>
                    <span className={`text-3xl font-black mt-1 block ${daysUntilOut <= leadDays ? 'text-rose-700' : 'text-amber-800'}`}>{daysUntilOut}</span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">תאריך משוער: {stockoutDate}</span>
                  </div>
                  <div className="bg-indigo-50 p-4 rounded-2xl ring-1 ring-indigo-200">
                    <span className="text-[11px] font-bold text-indigo-700 block">כמות מומלצת להדפסה</span>
                    <span className="text-3xl font-black text-indigo-900 mt-1 block">{recommendedPrintRun.toLocaleString()}</span>
                    <span className="text-[11px] text-indigo-600 block mt-0.5">לכיסוי {targetMonths} חודשים קדימה</span>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-2xl ring-1 ring-emerald-200">
                    <span className="text-[11px] font-bold text-emerald-700 block">תקציב הדפסה משוער</span>
                    <span className="text-3xl font-black text-emerald-800 mt-1 block">₪{estimatedBudget.toLocaleString()}</span>
                    <span className="text-[11px] text-emerald-700 block mt-0.5">לפי ~₪{unitCost.toFixed(2)} לעותק</span>
                  </div>
                </div>

                {daysUntilOut <= leadDays && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>התראת תזמון: המלאי הקיים ({totalStock} עותקים) צפוי להספיק ל-{daysUntilOut} ימים בלבד — פחות מזמן האספקה מהדפוס ({leadDays} ימים). מומלץ להוציא הזמנת הדפסה בהקדם!</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setQuoteForm(prev => ({
                        ...prev,
                        projectTitle: selectedBook.title,
                        copies: recommendedPrintRun,
                        totalPrice: String(estimatedBudget)
                      }));
                      setIsPrintPlannerOpen(false);
                      setActiveTab('print_quotes');
                      setIsAddQuoteModalOpen(true);
                    }}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm"
                  >
                    <Scale className="w-4 h-4" /> פתח הצעת מחיר לדפוס עם כמות זו ({recommendedPrintRun.toLocaleString()})
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל תחקור מדדי דאשבורד לעומק (Interactive KPI Drill-Down) */}
      {kpiDrilldownModal && (() => {
        const titlesMap = {
          copies: { title: 'פירוט מלאי עותקים במערכת', sub: `סה"כ ${totalCopiesInSystem.toLocaleString()} עותקים (${totalWarehouseCopies.toLocaleString()} במחסן · ${totalSuppliersCopies.toLocaleString()} אצל ספקים)` },
          valuation: { title: 'שווי מלאי והערכת עלויות הדפסה', sub: `שווי לצרכן: ₪${totalRetailValue.toLocaleString()} · שווי הפקה: ₪${totalProductionValue.toLocaleString()}` },
          revenue: { title: 'פירוט הכנסות מתועדות ורווח נקי', sub: `ברוטו: ₪${Math.round(salesAnalytics.totalGrossRevenue).toLocaleString()} · רווח נקי משוער: ₪${Math.round(salesAnalytics.netProfitEstimate).toLocaleString()}` },
          debt: { title: 'פירוט יתרות חוב פתוחות וגבייה מספקים', sub: `סה"כ יתרה פתוחה לגבייה: ₪${totalOpenSupplierDebt.toLocaleString()}` }
        };
        const meta = titlesMap[kpiDrilldownModal] || titlesMap.copies;
        const now = Date.now();
        const dayMs = 24 * 60 * 60 * 1000;

        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4" onClick={() => setKpiDrilldownModal(null)}>
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-stone-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl" onClick={e => e.stopPropagation()}>
              <div className="p-5 border-b bg-[#FAF7F2] flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-editorial text-xl font-extrabold text-stone-900">{meta.title}</h3>
                  <p className="text-xs text-stone-500 mt-0.5">{meta.sub}</p>
                </div>
                <button onClick={() => setKpiDrilldownModal(null)} className="p-1.5 rounded-xl bg-white ring-1 ring-stone-200 text-stone-400"><X className="w-4 h-4" /></button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                {kpiDrilldownModal === 'copies' && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-slate-50/90 p-4 rounded-2xl ring-1 ring-slate-200/70 space-y-2">
                        <h4 className="font-extrabold text-slate-800 text-xs">מלאי במחסן הראשי מול ספקים לפי ספר</h4>
                        <div className="space-y-1.5 max-h-72 overflow-y-auto pl-1 text-xs">
                          {[...inventoryList].sort((a, b) => calculateTotalStock(b) - calculateTotalStock(a)).map(b => {
                            const sup = calculateSuppliersStock(b);
                            const tot = calculateTotalStock(b);
                            const isLow = tot < getEffectiveBookThreshold(b);
                            return (
                              <div key={b.id} className={`flex justify-between items-center p-2.5 rounded-xl bg-white ring-1 ${isLow ? 'ring-amber-300 bg-amber-50/40' : 'ring-slate-200/70'}`}>
                                <span className="font-bold text-slate-800 truncate pl-2">{b.title}</span>
                                <span className="shrink-0 text-[11px] font-bold">
                                  מחסן: <strong className="text-indigo-700">{b.publisherStock}</strong> · ספקים: <strong className="text-emerald-700">{sup}</strong> · סה"כ: <strong>{tot}</strong>
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-slate-50/90 p-4 rounded-2xl ring-1 ring-slate-200/70 space-y-2">
                        <h4 className="font-extrabold text-slate-800 text-xs">פירוט מלאי מוחזק אצל כל ספק / חנות</h4>
                        <div className="space-y-1.5 max-h-72 overflow-y-auto pl-1 text-xs">
                          {suppliersList.filter(s => getSupplierInventoryItems(s.name).length > 0).length === 0 ? (
                            <p className="text-slate-400 py-6 text-center">אין כרגע ספרים רשומים אצל ספקים.</p>
                          ) : suppliersList.map(s => {
                            const items = getSupplierInventoryItems(s.name);
                            if (items.length === 0) return null;
                            const totalSup = items.reduce((sum, x) => sum + x.amount, 0);
                            return (
                              <div key={s.id} className="p-2.5 bg-white rounded-xl ring-1 ring-slate-200/70 space-y-1">
                                <div className="flex justify-between font-extrabold text-slate-900">
                                  <span>{s.name}</span>
                                  <span className="text-emerald-700">{totalSup} עותקים</span>
                                </div>
                                <p className="text-[11px] text-slate-500">{items.map(it => `${it.title} (${it.amount})`).join(' · ')}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {kpiDrilldownModal === 'valuation' && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs border-collapse">
                      <thead className="bg-slate-100 text-slate-600">
                        <tr>
                          <th className="p-2.5 rounded-r-xl">שם הספר</th>
                          <th className="p-2.5 text-center">עותקים</th>
                          <th className="p-2.5 text-center">מחיר צרכן</th>
                          <th className="p-2.5 text-center">שווי מכירה</th>
                          <th className="p-2.5 text-center">עלות הפקה ליח׳</th>
                          <th className="p-2.5 text-center rounded-l-xl">שווי הפקה כולל</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {[...inventoryList]
                          .map(b => {
                            const qty = calculateTotalStock(b);
                            const retailUnit = Number(b.prices?.general || 0);
                            const prodUnit = Number(b.productionCost || 0);
                            return { ...b, qty, retailUnit, retailSum: qty * retailUnit, prodUnit, prodSum: qty * prodUnit };
                          })
                          .sort((a, b) => b.retailSum - a.retailSum)
                          .map(b => (
                            <tr key={b.id} className="hover:bg-slate-50">
                              <td className="p-2.5 font-bold text-slate-900">{b.title}</td>
                              <td className="p-2.5 text-center font-bold">{b.qty.toLocaleString()}</td>
                              <td className="p-2.5 text-center">₪{b.retailUnit}</td>
                              <td className="p-2.5 text-center font-extrabold text-emerald-700">₪{Math.round(b.retailSum).toLocaleString()}</td>
                              <td className="p-2.5 text-center text-rose-700">{b.prodUnit > 0 ? `₪${b.prodUnit.toFixed(2)}` : '—'}</td>
                              <td className="p-2.5 text-center font-bold text-rose-700">₪{Math.round(b.prodSum).toLocaleString()}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {kpiDrilldownModal === 'revenue' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-2xl text-xs">
                      {[
                        { id: 'summary', label: 'סיכום רווח והפסד' },
                        { id: 'pos', label: `מכירות דוכן (${filteredDashboardPosSales.length})` },
                        { id: 'web', label: `הזמנות אתר (${filteredDashboardOrders.length})` },
                        { id: 'suppliers', label: `חשבונות ספקים (${filteredDashboardSupplierLogs.length})` }
                      ].map(t => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setKpiRevenueTab(t.id)}
                          className={`px-3 py-1.5 rounded-xl font-bold transition-all ${kpiRevenueTab === t.id ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600'}`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {kpiRevenueTab === 'summary' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-4 bg-emerald-50/70 rounded-2xl ring-1 ring-emerald-200 space-y-2">
                          <h4 className="font-extrabold text-emerald-900 text-sm">פירוט הכנסות</h4>
                          <div className="flex justify-between"><span>הזמנות מאתר הישיבה:</span><strong>₪{liveStoreRevenue.toLocaleString()}</strong></div>
                          <div className="flex justify-between"><span>ספקים וחנויות:</span><strong>₪{liveSupplierRevenue.toLocaleString()}</strong></div>
                          <div className="flex justify-between"><span>קופת דוכן (POS):</span><strong>₪{livePosRevenue.toLocaleString()}</strong></div>
                          <div className="flex justify-between pt-2 border-t border-emerald-200 font-black text-emerald-900 text-sm">
                            <span>סה"כ הכנסות ברוטו:</span><span>₪{Math.round(salesAnalytics.totalGrossRevenue).toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="p-4 bg-rose-50/70 rounded-2xl ring-1 ring-rose-200 space-y-2">
                          <h4 className="font-extrabold text-rose-900 text-sm">עלויות, שיווק ותמלוגים</h4>
                          <div className="flex justify-between"><span>עלות הפקת ספרים שנמכרו:</span><strong className="text-rose-700">-₪{Math.round(salesAnalytics.totalBooksProductionCost).toLocaleString()}</strong></div>
                          <div className="flex justify-between"><span>הוצאות שיווק וקמפיינים:</span><strong className="text-rose-700">-₪{Math.round(salesAnalytics.totalMarketingSpent).toLocaleString()}</strong></div>
                          <div className="flex justify-between"><span>תמלוגים צבורים למחברים:</span><strong className="text-purple-700">-₪{salesAnalytics.totalRoyaltiesDue.toLocaleString()}</strong></div>
                          <div className="flex justify-between pt-2 border-t border-rose-200 font-black text-sm">
                            <span>אומדן רווח נקי:</span>
                            <span className={salesAnalytics.netProfitEstimate >= 0 ? 'text-emerald-700' : 'text-rose-700'}>₪{Math.round(salesAnalytics.netProfitEstimate).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {kpiRevenueTab === 'pos' && (
                      <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
                        {filteredDashboardPosSales.length === 0 ? <p className="text-center text-slate-400 py-8">אין עסקאות דוכן בטווח הנבחר.</p> : filteredDashboardPosSales.map(s => (
                          <div key={s.id} className="p-3 bg-slate-50 rounded-xl ring-1 ring-slate-200 flex justify-between items-center">
                            <div>
                              <p className="font-bold text-slate-900">{(s.items || []).map(i => `${i.title} ×${i.qty}`).join(', ')}</p>
                              <p className="text-slate-500">{s.date} · {s.paymentMethod} {s.buyerNote ? `· ${s.buyerNote}` : ''}</p>
                            </div>
                            <strong className="text-emerald-700 text-sm">₪{Number(s.totalAmount || 0).toLocaleString()}</strong>
                          </div>
                        ))}
                      </div>
                    )}

                    {kpiRevenueTab === 'web' && (
                      <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
                        {filteredDashboardOrders.length === 0 ? <p className="text-center text-slate-400 py-8">אין הזמנות אתר בטווח הנבחר.</p> : filteredDashboardOrders.map(o => (
                          <div key={o.id} className="p-3 bg-slate-50 rounded-xl ring-1 ring-slate-200 flex justify-between items-center">
                            <div>
                              <p className="font-bold text-slate-900">#{String(o.orderId || '').replace(/^#/, '')} — {o.customerName}</p>
                              <p className="text-slate-500">{o.date} · {(o.items || []).map(i => `${i.name} ×${i.quantity}`).join(', ')}</p>
                            </div>
                            <strong className="text-purple-700 text-sm">₪{Number(o.total || 0).toLocaleString()}</strong>
                          </div>
                        ))}
                      </div>
                    )}

                    {kpiRevenueTab === 'suppliers' && (
                      <div className="space-y-2 max-h-80 overflow-y-auto text-xs">
                        {filteredDashboardSupplierLogs.length === 0 ? <p className="text-center text-slate-400 py-8">אין תנועות ספקים בטווח הנבחר.</p> : filteredDashboardSupplierLogs.map(l => (
                          <div key={l.id} className="p-3 bg-slate-50 rounded-xl ring-1 ring-slate-200 flex justify-between items-center">
                            <div>
                              <p className="font-bold text-slate-900">{l.supplierName} — {l.action}</p>
                              <p className="text-slate-500">{l.date}</p>
                            </div>
                            <strong className="text-indigo-700 text-sm">₪{Number(l.totalAmount || 0).toLocaleString()}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {kpiDrilldownModal === 'debt' && (
                  <div className="space-y-2.5">
                    {(() => {
                      const debtors = suppliersList
                        .map(s => {
                          const openDebt = getSupplierOpenDebt(s.name);
                          const oldestUnpaid = supplierLogs
                            .filter(l => (l.supplierName || '').trim() === (s.name || '').trim() && getLogRemainingDebt(l) > 0)
                            .sort((a, b) => Number(a.timestamp || 0) - Number(b.timestamp || 0))[0];
                          const ageDays = oldestUnpaid ? Math.floor((now - Number(oldestUnpaid.timestamp || now)) / dayMs) : 0;
                          return { supplier: s, openDebt, ageDays };
                        })
                        .filter(x => x.openDebt > 0)
                        .sort((a, b) => b.openDebt - a.openDebt);

                      if (debtors.length === 0) {
                        return <div className="p-8 bg-emerald-50 rounded-2xl text-center text-emerald-800 font-bold text-sm">✅ אין כרגע יתרות חוב פתוחות מספקים!</div>;
                      }
                      return debtors.map(({ supplier, openDebt, ageDays }) => (
                        <div key={supplier.id} className="p-4 bg-slate-50/90 rounded-2xl ring-1 ring-slate-200 flex flex-wrap justify-between items-center gap-3 text-xs">
                          <div>
                            <p className="font-extrabold text-slate-900 text-sm">
                              {supplier.name}
                              {ageDays >= 30 && <span className="bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full text-[10px] mr-2">פיגור {ageDays} ימים</span>}
                            </p>
                            <p className="text-slate-500 mt-0.5">{supplier.contact || ''} {supplier.phone ? `· ${supplier.phone}` : ''} · גיל חוב: {ageDays} ימים</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-lg font-black text-rose-700 ml-2">₪{openDebt.toLocaleString()}</span>
                            <button
                              type="button"
                              onClick={() => handleSendDebtWhatsAppReminder(supplier)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl font-bold flex items-center gap-1"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> תזכורת וואטסאפ
                            </button>
                            {userRole === 'admin' && (
                              <button
                                type="button"
                                onClick={() => handleMarkAllSupplierDebtPaid(supplier.name)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-xl font-bold flex items-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" /> סמן כשולם
                              </button>
                            )}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* מודאל מחולל קישור תשלום מהיר להזמנה טלפונית / קופון בוגרים */}
      {isQuickPayLinkOpen && (() => {
        const resolved = quickPayItems.map(row => {
          const book = inventoryList.find(b => b.id === row.bookId);
          const qty = Math.max(1, Number(row.qty || 1));
          const unitPrice = book ? (getEffectiveBookPrices(book).yeshiva || getEffectiveBookPrices(book).general || 0) : 0;
          return { book, qty, unitPrice, lineTotal: unitPrice * qty };
        }).filter(r => r.book);

        const subtotal = resolved.reduce((s, r) => s + r.lineTotal, 0);
        const rawDisc = Math.max(0, Number(quickPayDiscountValue || 0));
        const discAmt = quickPayDiscountType === 'pct'
          ? Math.round((subtotal * Math.min(100, rawDisc)) / 100)
          : Math.min(subtotal, rawDisc);
        const finalTotal = Math.max(0, subtotal - discAmt);

        const firstName = (quickPayBuyerName || '').trim().split(/\s+/)[0];
        const waMsg =
          `📚 *קישור תשלום מהיר — הוצאת ספרי ישיבת ירוחם*\n` +
          `${firstName ? `שלום ${firstName} היקר,\n` : 'שלום רב,\n'}` +
          `להלן פירוט ההזמנה שלך:\n\n` +
          `${resolved.map(r => `• ${r.book.title} (×${r.qty}) — ₪${r.lineTotal.toLocaleString()}`).join('\n')}\n\n` +
          `${discAmt > 0 ? `סכום ביניים: ₪${subtotal.toLocaleString()}\nהנחת בוגר/ידיד: -₪${discAmt.toLocaleString()}\n` : ''}` +
          `*סה"כ לתשלום: ₪${finalTotal.toLocaleString()}*\n` +
          `${quickPayNotes.trim() ? `הערה: ${quickPayNotes.trim()}\n` : ''}\n` +
          `💳 *לתשלום באשראי / ביט:*\n${paymentLinks.creditBit || DEFAULT_CREDIT_BIT_LINK}\n\n` +
          `📱 *לתשלום בפייבוקס (PayBox):*\n${paymentLinks.paybox || DEFAULT_PAYBOX_LINK}\n\n` +
          `לאחר התשלום נשמח לעדכון ונצא לדרך!`;
        const phone = formatWhatsAppPhone(quickPayBuyerPhone);
        const waHref = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(waMsg)}` : `https://wa.me/?text=${encodeURIComponent(waMsg)}`;

        return (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-stone-200 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-[#FAF7F2] flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-editorial text-lg font-extrabold text-stone-900 flex items-center gap-2"><CreditCard className="w-5 h-5 text-emerald-600" /> מחולל קישור תשלום מהיר לבוגרים</h3>
                  <p className="text-xs text-stone-500 mt-0.5">הרכב הזמנה טלפונית, קבע הנחת בוגר ושלח הודעת וואטסאפ עם קישורי סליקה ישירים</p>
                </div>
                <button onClick={() => setIsQuickPayLinkOpen(false)} className="p-1.5 rounded-xl bg-white ring-1 ring-stone-200 text-stone-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-4 flex-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <input placeholder="שם הקונה / הבוגר" value={quickPayBuyerName} onChange={e => setQuickPayBuyerName(e.target.value)} className="p-2.5 border border-stone-200 rounded-xl" />
                  <input placeholder="טלפון לוואטסאפ" value={quickPayBuyerPhone} onChange={e => setQuickPayBuyerPhone(e.target.value)} className="p-2.5 border border-stone-200 rounded-xl" dir="ltr" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-extrabold text-stone-700">ספרים בהזמנה (לפי מחיר ישיבה/בוגר):</span>
                    <button
                      type="button"
                      onClick={() => setQuickPayItems(prev => [...prev, { bookId: inventoryList[0]?.id || '', qty: 1 }])}
                      className="text-xs font-bold text-[#3D4A26] hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> הוסף ספר
                    </button>
                  </div>
                  <div className="space-y-2 max-h-44 overflow-y-auto pl-1">
                    {quickPayItems.map((row, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-stone-50 p-2 rounded-xl ring-1 ring-stone-200/70 text-xs">
                        <select
                          value={row.bookId}
                          onChange={e => setQuickPayItems(prev => prev.map((it, i) => i === idx ? { ...it, bookId: e.target.value } : it))}
                          className="flex-1 p-2 border border-stone-200 rounded-xl bg-white font-medium"
                        >
                          {inventoryList.map(b => (
                            <option key={b.id} value={b.id}>{b.title} (₪{getEffectiveBookPrices(b).yeshiva || getEffectiveBookPrices(b).general})</option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="1"
                          value={row.qty}
                          onChange={e => setQuickPayItems(prev => prev.map((it, i) => i === idx ? { ...it, qty: Number(e.target.value) } : it))}
                          className="w-16 p-2 border border-stone-200 rounded-xl text-center font-bold bg-white"
                          dir="ltr"
                        />
                        {quickPayItems.length > 1 && (
                          <button type="button" onClick={() => setQuickPayItems(prev => prev.filter((_, i) => i !== idx))} className="p-1.5 text-stone-400 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-amber-50/70 border border-amber-200 p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-amber-900">הנחת בוגר / ידיד:</span>
                  <div className="flex items-center gap-1.5">
                    <select value={quickPayDiscountType} onChange={e => setQuickPayDiscountType(e.target.value)} className="p-1.5 border border-amber-200 rounded-xl bg-white font-bold">
                      <option value="pct">אחוזים (%)</option>
                      <option value="fixed">סכום (₪)</option>
                    </select>
                    <input type="number" min="0" value={quickPayDiscountValue} onChange={e => setQuickPayDiscountValue(e.target.value)} className="w-16 p-1.5 border border-amber-200 rounded-xl text-center font-bold bg-white" dir="ltr" />
                  </div>
                </div>

                <input placeholder="הערה להודעה (למשל: משלוח עד הבית / איסוף מהישיבה)" value={quickPayNotes} onChange={e => setQuickPayNotes(e.target.value)} className="w-full p-2.5 border border-stone-200 rounded-xl text-xs" />

                <div className="bg-emerald-50 ring-1 ring-emerald-200 p-4 rounded-2xl flex justify-between items-center">
                  <div>
                    <span className="text-xs font-bold text-emerald-800 block">סכום סופי לתשלום לאחר הנחה</span>
                    {discAmt > 0 && <span className="text-[11px] text-emerald-700">במקום ₪{subtotal.toLocaleString()} (חיסכון של ₪{discAmt.toLocaleString()})</span>}
                  </div>
                  <span className="text-3xl font-black text-emerald-800">₪{finalTotal.toLocaleString()}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(waMsg);
                      showToast('הודעת קישור התשלום הועתקה!', 'success');
                    }}
                    className="bg-stone-100 hover:bg-stone-200 text-stone-800 py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-4 h-4" /> העתק הודעה
                  </button>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" /> שלח קישור תשלום בוואטסאפ
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 1. מודאל מחולל שוברי מתנה / זיכוי דיגיטלי אישי (Digital Gift Vouchers) */}
      {isVouchersModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Ticket className="w-5 h-5 text-amber-600" /> מחולל שוברי מתנה וזיכוי אישי</h3>
                <p className="text-xs text-slate-500 mt-0.5">הנפקת קוד ייחודי לשליחה בוואטסאפ ומימוש בקופה עם ניכוי יתרה אוטומטי</p>
              </div>
              <button onClick={() => setIsVouchersModalOpen(false)} className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 overflow-y-auto space-y-5 flex-1">
              {userRole === 'admin' && (
                <form onSubmit={handleCreateVoucher} className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input required placeholder="שם מקבל השובר *" value={voucherForm.recipientName} onChange={e => setVoucherForm({ ...voucherForm, recipientName: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl bg-white" />
                    <input placeholder="טלפון (לוואטסאפ)" value={voucherForm.recipientPhone} onChange={e => setVoucherForm({ ...voucherForm, recipientPhone: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl bg-white" dir="ltr" />
                    <input required type="number" min="10" step="10" placeholder="סכום זיכוי ₪ *" value={voucherForm.amount} onChange={e => setVoucherForm({ ...voucherForm, amount: Number(e.target.value) })} className="p-2.5 border border-slate-200 rounded-xl bg-white font-bold" dir="ltr" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input placeholder="ברכה / הקדשה אישית על השובר..." value={voucherForm.message} onChange={e => setVoucherForm({ ...voucherForm, message: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl bg-white" />
                    <input placeholder="סיבת זיכוי / הערה פנימית..." value={voucherForm.notes} onChange={e => setVoucherForm({ ...voucherForm, notes: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl bg-white" />
                  </div>
                  <button type="submit" className="w-full bg-[#0F172A] hover:bg-slate-800 text-white py-2.5 rounded-xl font-bold">
                    הנפק שובר זיכוי חדש וצור קוד
                  </button>
                </form>
              )}

              <div className="space-y-2.5">
                {vouchersList.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-8">עדיין לא הונפקו שוברי מתנה במערכת.</p>
                ) : (
                  vouchersList.map(v => {
                    const bal = Number(v.remainingBalance || 0);
                    const waVoucherText =
                      `שובר מתנה אישי — הוצאת ספרי ישיבת ירוחם\n` +
                      `לכבוד: ${v.recipientName}\n` +
                      `קוד למימוש בדוכן/הזמנה: *${v.code}*\n` +
                      `סכום זיכוי זמין: *₪${bal.toLocaleString()}*\n` +
                      (v.message ? `\n"${v.message}"\n` : '') +
                      `\nנשמח לראותכם בדוכן הספרים או בהזמנה מול ההוצאה.`;
                    return (
                      <div key={v.id} className="p-3.5 bg-white border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black bg-slate-900 text-white px-2.5 py-0.5 rounded-md" dir="ltr">{v.code}</span>
                            <span className="font-extrabold text-slate-900">{v.recipientName}</span>
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${bal === 0 ? 'bg-slate-100 text-slate-500' : bal < Number(v.initialAmount) ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-700'}`}>
                              {bal === 0 ? 'מומש במלואו' : bal < Number(v.initialAmount) ? 'יתרה חלקית' : 'פעיל'}
                            </span>
                          </div>
                          <p className="text-slate-500">הונפק ב-{v.date} · סכום מקורי: ₪{Number(v.initialAmount || 0).toLocaleString()} {v.message ? `· "${v.message}"` : ''}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 tabular-nums">
                          <span className="text-base font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">יתרה: ₪{bal.toLocaleString()}</span>
                          {bal > 0 && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setPosVoucherCodeInput(v.code);
                                  handleApplyPosVoucher(v.code);
                                  setIsVouchersModalOpen(false);
                                  setActiveTab('pos');
                                }}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-1.5 rounded-xl font-bold"
                              >
                                החל בקופה
                              </button>
                              <a
                                href={`https://wa.me/${formatWhatsAppPhone(v.recipientPhone) || ''}?text=${encodeURIComponent(waVoucherText)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1"
                              >
                                <MessageCircle className="w-3.5 h-3.5" /> שלח
                              </a>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. מודאל יעדי גיוס והקדשות למהדורות חדשות (Fundraising & Dedications) */}
      {isDedicationsModalOpen && (() => {
        const currentProjKey = dedicationForm.projectKey || 'general';
        const targetAmount = Number(dedicationTargets[currentProjKey] || 25000);
        const projectDedications = dedicationsList.filter(d => currentProjKey === 'ALL' || d.projectKey === currentProjKey);
        const totalRaised = projectDedications.filter(d => d.paid).reduce((s, d) => s + Number(d.amount || 0), 0);
        const pct = Math.min(100, targetAmount > 0 ? Math.round((totalRaised / targetAmount) * 100) : 0);

        return (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
              <div className="p-5 border-b bg-slate-50 flex justify-between items-center shrink-0">
                <div>
                  <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Heart className="w-5 h-5 text-[#B91C1C]" /> יעדי גיוס והקדשות למהדורות חדשות</h3>
                  <p className="text-xs text-slate-500 mt-0.5">ניהול תורמים, הקדשות לעילוי נשמת / רפואה / זכות והגדרת יעד גיוס לכל ספר בהפקה</p>
                </div>
                <button onClick={() => setIsDedicationsModalOpen(false)} className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 overflow-y-auto space-y-5 flex-1">
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3 text-xs tabular-nums">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">ספר / פרויקט בהפקה:</label>
                      <select
                        value={currentProjKey}
                        onChange={e => setDedicationForm({ ...dedicationForm, projectKey: e.target.value })}
                        className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-bold"
                      >
                        <option value="general">קרן ההוצאה הכללית</option>
                        {tasksList.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">יעד גיוס לפרויקט (₪):</label>
                      <input
                        type="number"
                        min="0"
                        step="500"
                        value={targetAmount}
                        onChange={e => handleSaveDedicationTarget(currentProjKey, e.target.value)}
                        className="w-full p-2.5 border border-slate-200 rounded-xl bg-white font-bold"
                        dir="ltr"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-bold">
                      <span>גויס ושולם: ₪{totalRaised.toLocaleString()}</span>
                      <span>יעד: ₪{targetAmount.toLocaleString()} ({pct}%)</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-[#B91C1C] transition-all duration-300" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>

                {userRole === 'admin' && (
                  <form onSubmit={handleAddDedication} className="bg-white border border-slate-200 p-4 rounded-2xl space-y-2.5 text-xs">
                    <h4 className="font-extrabold text-slate-800">הוספת הקדשה ותרומה חדשה</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input required placeholder="שם התורם *" value={dedicationForm.donorName} onChange={e => setDedicationForm({ ...dedicationForm, donorName: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl" />
                      <input placeholder="טלפון התורם" value={dedicationForm.donorPhone} onChange={e => setDedicationForm({ ...dedicationForm, donorPhone: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl" dir="ltr" />
                      <input required type="number" min="50" step="50" placeholder="סכום תרומה ₪ *" value={dedicationForm.amount} onChange={e => setDedicationForm({ ...dedicationForm, amount: Number(e.target.value) })} className="p-2.5 border border-slate-200 rounded-xl font-bold" dir="ltr" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <select value={dedicationForm.dedicationType} onChange={e => setDedicationForm({ ...dedicationForm, dedicationType: e.target.value })} className="p-2.5 border border-slate-200 rounded-xl font-bold bg-slate-50">
                        <option value="לעילוי נשמת">לעילוי נשמת</option>
                        <option value="לרפואה שלמה">לרפואה שלמה</option>
                        <option value="לזכות והצלחה">לזכות והצלחה</option>
                        <option value="הקדשה כללית">הקדשה כללית</option>
                      </select>
                      <input placeholder="נוסח מדויק להדפסה (למשל פלוני בן אלמוני)..." value={dedicationForm.dedicationText} onChange={e => setDedicationForm({ ...dedicationForm, dedicationText: e.target.value })} className="sm:col-span-2 p-2.5 border border-slate-200 rounded-xl" />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={dedicationForm.paid} onChange={e => setDedicationForm({ ...dedicationForm, paid: e.target.checked })} className="w-4 h-4 rounded" />
                        שולם בפועל
                      </label>
                      <button type="submit" className="bg-[#0F172A] hover:bg-slate-800 text-white px-4 py-2 rounded-xl font-bold">
                        שמור הקדשה
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {projectDedications.length === 0 ? (
                    <p className="text-center text-xs text-slate-400 py-6">אין הקדשות רשומות עדיין לפרויקט זה.</p>
                  ) : (
                    projectDedications.map(d => (
                      <div key={d.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="bg-rose-50 text-[#B91C1C] border border-rose-200 px-2 py-0.5 rounded-md text-[10px] font-bold">{d.dedicationType}</span>
                            <span className="font-extrabold text-slate-900">{d.donorName}</span>
                            <span className="text-slate-500">({d.bookTitle})</span>
                          </div>
                          {d.dedicationText && <p className="text-slate-700 font-medium">נוסח להגהת דפוס: "{d.dedicationText}"</p>}
                        </div>
                        <div className="flex items-center gap-2 shrink-0 tabular-nums">
                          <span className="font-black text-slate-900">₪{Number(d.amount || 0).toLocaleString()}</span>
                          <button
                            type="button"
                            onClick={() => handleToggleDedicationPaid(d)}
                            className={`px-2.5 py-1 rounded-lg font-bold ${d.paid ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}
                          >
                            {d.paid ? 'שולם' : 'התחייבות פתוחה'}
                          </button>
                          <a
                            href={`https://wa.me/${formatWhatsAppPhone(d.donorPhone) || ''}?text=${encodeURIComponent(`שלום ${d.donorName}, תודה גדולה על תרומתך למהדורת "${d.bookTitle}".\nאנא אשר כי נוסח ההקדשה מדויק לדפוס:\n"${d.dedicationType} ${d.dedicationText}"`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-emerald-600 text-white px-2.5 py-1 rounded-lg font-bold"
                          >
                            אישור הגהה
                          </a>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 3. מודאל סגירת חשבון ארגז קהילתי והחזרות למחסן */}
      {closingBoxTarget && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[99] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold text-slate-900">סגירת חשבון — {closingBoxTarget.communityName}</h3>
                <p className="text-xs text-slate-500 mt-0.5">הזן כמה עותקים מכל ספר חזרו למחסן — המערכת תחשב מכירות ותזכה את המלאי</p>
              </div>
              <button onClick={() => setClosingBoxTarget(null)} className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleCloseCommunityBox} className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="space-y-2.5">
                {(closingBoxTarget.items || []).map(it => {
                  const retQty = Math.max(0, Math.min(it.sentQty, Number(closingBoxReturns[it.bookId] ?? 0)));
                  const soldQty = Math.max(0, it.sentQty - retQty);
                  return (
                    <div key={it.bookId} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-900">{it.title}</p>
                        <p className="text-slate-500">נשלחו: {it.sentQty} · נמכרו: <strong>{soldQty}</strong> (₪{(soldQty * Number(it.unitPrice || 0)).toLocaleString()})</p>
                      </div>
                      <div className="text-center">
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">חזרו למחסן:</label>
                        <input
                          type="number"
                          min="0"
                          max={it.sentQty}
                          value={retQty}
                          onChange={e => setClosingBoxReturns(prev => ({ ...prev, [it.bookId]: Number(e.target.value) }))}
                          className="w-16 p-1.5 border border-slate-200 rounded-lg text-center font-bold bg-white"
                          dir="ltr"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-700">אמצעי תשלום מהשגריר:</span>
                <select value={closingBoxPaymentMethod} onChange={e => setClosingBoxPaymentMethod(e.target.value)} className="p-2 border border-slate-200 rounded-lg bg-white font-bold">
                  <option value="ביט">ביט</option>
                  <option value="פייבוקס">פייבוקס</option>
                  <option value="מזומן">מזומן</option>
                  <option value="העברה בנקאית">העברה בנקאית</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-extrabold">
                אשר סגירת ארגז, זיכוי מלאי ותיעוד הכנסה
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. מודאל מצב ספירה קולית רציפה במחסן */}
      {isContinuousVoiceCountOpen && (
        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 bg-[#0F172A] text-white flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold flex items-center gap-2"><Mic className="w-5 h-5 text-rose-400" /> ספירה קולית רציפה במחסן</h3>
                <p className="text-xs text-slate-300 mt-0.5">הקרא ברצף שם ספר וכמות (לדוג׳: "מסילת ישרים 40, כעץ שתול 15, להשקות את הגן 22") לעדכון מרוכז</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (voiceCountListening) handleToggleContinuousVoiceCount();
                  setIsContinuousVoiceCountOpen(false);
                }}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 p-3.5 rounded-2xl">
                <button
                  type="button"
                  onClick={handleToggleContinuousVoiceCount}
                  className={`px-4 py-2.5 rounded-xl font-extrabold flex items-center gap-2 ${
                    voiceCountListening ? 'bg-[#B91C1C] text-white' : 'bg-[#0F172A] hover:bg-slate-800 text-white'
                  }`}
                >
                  {voiceCountListening ? <><MicOff className="w-4 h-4" /> עצור האזנה</> : <><Mic className="w-4 h-4" /> הפעל מיקרופון לספירה</>}
                </button>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-600">מצב עדכון:</span>
                  <select value={voiceCountMode} onChange={e => setVoiceCountMode(e.target.value)} className="p-2 border border-slate-200 rounded-xl bg-white font-bold">
                    <option value="set">קבע ככמות מדויקת במדף</option>
                    <option value="add">הוסף למלאי הקיים</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-slate-700">תמלול חי (ניתן גם להקליד או לתקן כאן ישירות):</label>
                  <button
                    type="button"
                    onClick={() => setVoiceCountQueue(parseContinuousVoiceStockText(voiceCountTranscript))}
                    className="font-bold text-indigo-700 hover:underline"
                  >
                    פענח שורות מהטקסט
                  </button>
                </div>
                <textarea
                  rows="3"
                  value={voiceCountTranscript}
                  onChange={e => {
                    setVoiceCountTranscript(e.target.value);
                    const parsed = parseContinuousVoiceStockText(e.target.value);
                    if (parsed.length > 0) setVoiceCountQueue(parsed);
                  }}
                  placeholder="דוגמה: אותך אבקש 35, ונהר יוצא מעדן 20, כעץ שתול 50"
                  className="w-full p-3 border border-slate-200 rounded-2xl bg-slate-50 focus:bg-white text-sm"
                />
              </div>

              <div className="space-y-2">
                <h4 className="font-extrabold text-slate-800">מדפים שזוהו לעדכון ({voiceCountQueue.length}):</h4>
                {voiceCountQueue.length === 0 ? (
                  <p className="text-center text-slate-400 bg-slate-50 border border-dashed border-slate-200 p-6 rounded-2xl">
                    התחל לדבר או להקליד שורות בפורמט "שם ספר + מספר עותקים" — הפריטים יופיעו כאן אוטומטית.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {voiceCountQueue.map((row, idx) => (
                      <div key={row.bookId} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-2 tabular-nums">
                        <div>
                          <p className="font-extrabold text-slate-900">{row.title}</p>
                          <p className="text-[11px] text-slate-500">נוכחי במחסן: {row.currentStock} ← חדש: <strong>{voiceCountMode === 'add' ? row.currentStock + row.qty : row.qty}</strong></p>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            value={row.qty}
                            onChange={e => setVoiceCountQueue(prev => prev.map((it, i) => i === idx ? { ...it, qty: Number(e.target.value) } : it))}
                            className="w-20 p-1.5 border border-slate-200 rounded-lg text-center font-bold"
                            dir="ltr"
                          />
                          <button type="button" onClick={() => setVoiceCountQueue(prev => prev.filter((_, i) => i !== idx))} className="p-1 text-slate-400 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={voiceCountQueue.length === 0}
                onClick={handleCommitVoiceCountQueue}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white py-3 rounded-xl font-extrabold flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" /> אשר ועדכן את כל המדפים בבת אחת ({voiceCountQueue.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. מודאל מפת חום גיאוגרפית של הקוראים והבוגרים */}
      {isGeoHeatmapOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[98] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden" dir="rtl">
            <div className="p-5 border-b bg-slate-50 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2"><Globe className="w-5 h-5 text-[#B91C1C]" /> מפת חום גיאוגרפית — ריכוזי קוראים ובוגרים בארץ</h3>
                <p className="text-xs text-slate-500 mt-0.5">ניתוח כתובות מלקוחות קבועים, הזמנות אתר, מנויים, חנויות וארגזי קהילות ({geoHeatmapData.totalTracked} נקודות מזוהות)</p>
              </div>
              <button onClick={() => setIsGeoHeatmapOpen(false)} className="p-1.5 rounded-xl bg-white border border-slate-200 text-slate-400"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-5 flex-1">
              {/* מפה סכמטית של ארץ ישראל עם נקודות חום לפי ריכוז קהל */}
              <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center">
                <svg viewBox="0 0 240 340" className="w-full max-w-[230px] h-auto">
                  <path
                    d="M148,18 L175,32 L170,92 L182,148 L174,195 L164,232 L148,278 L132,322 L116,320 L102,258 L84,218 L92,168 L104,118 L112,68 L128,32 Z"
                    fill="#E2E8F0"
                    stroke="#94A3B8"
                    strokeWidth="2"
                  />
                  {geoHeatmapData.regions.map(reg => {
                    const intensity = reg.totalTouchpoints / geoHeatmapData.maxTouchpoints;
                    const rSize = 8 + Math.round(intensity * 18);
                    const activeSel = geoSelectedRegion === reg.name;
                    return (
                      <g
                        key={reg.name}
                        onClick={() => setGeoSelectedRegion(activeSel ? 'ALL' : reg.name)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={reg.cx}
                          cy={reg.cy}
                          r={rSize}
                          fill={reg.totalTouchpoints === 0 ? '#94A3B8' : intensity > 0.6 ? '#B91C1C' : intensity > 0.25 ? '#D97706' : '#2563EB'}
                          fillOpacity={activeSel ? 0.92 : 0.68}
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text x={reg.cx} y={reg.cy + 3} textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="bold">
                          {reg.totalTouchpoints}
                        </text>
                      </g>
                    );
                  })}
                </svg>
                <p className="text-[11px] text-slate-500 text-center mt-2">לחץ על אזור במפה או ברשימה לסינון ערים</p>
              </div>

              {/* פירוט אזורים וערים מרכזיות */}
              <div className="md:col-span-7 space-y-2.5 tabular-nums">
                {geoHeatmapData.regions.map(reg => {
                  const pct = Math.round((reg.totalTouchpoints / geoHeatmapData.maxTouchpoints) * 100);
                  const isSel = geoSelectedRegion === reg.name;
                  return (
                    <div
                      key={reg.name}
                      onClick={() => setGeoSelectedRegion(isSel ? 'ALL' : reg.name)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                        isSel ? 'bg-rose-50/70 border-[#B91C1C]' : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-extrabold text-slate-900">{reg.name}</span>
                        <span className="font-black text-[#0F172A]">{reg.totalTouchpoints} נקודות קהל</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#B91C1C] rounded-full" style={{ width: `${Math.max(4, pct)}%` }} />
                      </div>
                      <div className="flex flex-wrap gap-2 text-[11px] text-slate-600">
                        <span>בוגרים/לקוחות: <strong>{reg.customers}</strong></span>·
                        <span>הזמנות אתר: <strong>{reg.orders}</strong></span>·
                        <span>מנויים: <strong>{reg.subscribers}</strong></span>·
                        <span>חנויות: <strong>{reg.suppliers}</strong></span>·
                        <span>ארגזי קהילה: <strong>{reg.boxes}</strong></span>
                      </div>
                      {reg.topCities.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {reg.topCities.map(([cityName, cnt]) => (
                            <span key={cityName} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-bold">
                              {cityName} ({cnt})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. מודאל קמפיין בזק לפי לוח השנה העברי */}
      {flashCampaignModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-[99] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden" dir="rtl">
            <div className="p-5 bg-[#0F172A] text-white flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">{flashCampaignModal.title}</h3>
                <p className="text-xs text-slate-300 mt-0.5">{flashCampaignModal.hebrewDateText}</p>
              </div>
              <button onClick={() => setFlashCampaignModal(null)} className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">נוסח הודעת קמפיין בזק (מוכן לעריכה ושליחה לוואטסאפ):</label>
                <textarea
                  rows="5"
                  value={flashCampaignModal.draftText}
                  onChange={e => setFlashCampaignModal(prev => ({ ...prev, draftText: e.target.value }))}
                  className="w-full p-3 border border-slate-200 rounded-2xl bg-slate-50 focus:bg-white text-sm leading-relaxed"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(flashCampaignModal.draftText);
                    showToast('נוסח קמפיין הבזק הועתק!', 'success');
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
                >
                  <Copy className="w-4 h-4" /> העתק הודעה
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(flashCampaignModal.draftText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" /> פתח וואטסאפ לשליחה
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
