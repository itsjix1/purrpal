import type {Lang} from '../model';

export type SafetyItem = {
  name: Record<Lang, string>;
  cat: 'foods' | 'plants' | 'home';
  status: 'safe' | 'toxic' | 'caution';
  desc: Record<Lang, string>;
};

export const safetyItems: SafetyItem[] = [
  {
    name: {en: 'Cooked chicken', ar: 'دجاج مطهو'},
    cat: 'foods',
    status: 'safe',
    desc: {
      en: 'Plain, boneless, unseasoned chicken is a good occasional treat.',
      ar: 'الدجاج المطهو دون عظم أو توابل مكافأة مناسبة أحياناً.',
    },
  },
  {
    name: {en: 'Lily', ar: 'الزنبق'},
    cat: 'plants',
    status: 'toxic',
    desc: {
      en: 'All parts can cause life-threatening kidney failure. Seek urgent veterinary help.',
      ar: 'كل أجزائه قد تسبب فشلاً كلوياً خطيراً. اطلب المساعدة البيطرية فوراً.',
    },
  },
  {
    name: {en: 'Onion & garlic', ar: 'البصل والثوم'},
    cat: 'foods',
    status: 'toxic',
    desc: {
      en: 'Can damage red blood cells, even in powdered form.',
      ar: 'قد يضران بخلايا الدم الحمراء حتى في صورة مسحوق.',
    },
  },
  {
    name: {en: 'Spider plant', ar: 'نبات العنكبوت'},
    cat: 'plants',
    status: 'safe',
    desc: {
      en: 'Non-toxic, though chewing may cause mild stomach upset.',
      ar: 'غير سام، لكن مضغه قد يسبب اضطراباً بسيطاً للمعدة.',
    },
  },
  {
    name: {en: 'Chocolate', ar: 'الشوكولاتة'},
    cat: 'foods',
    status: 'toxic',
    desc: {
      en: 'Theobromine and caffeine are dangerous to cats.',
      ar: 'الثيوبرومين والكافيين خطيران على القطط.',
    },
  },
  {
    name: {en: 'Essential oils', ar: 'الزيوت العطرية'},
    cat: 'home',
    status: 'caution',
    desc: {
      en: 'Many oils are irritating or toxic; avoid diffusing around cats.',
      ar: 'كثير من الزيوت مهيّج أو سام؛ تجنب نشرها قرب القطط.',
    },
  },
  {
    name: {en: 'Grapes & raisins', ar: 'العنب والزبيب'},
    cat: 'foods',
    status: 'toxic',
    desc: {
      en: 'Avoid completely; toxicity can be unpredictable.',
      ar: 'تجنبها تماماً؛ فقد تكون سميتها غير متوقعة.',
    },
  },
  {
    name: {en: 'Pothos', ar: 'البوتس'},
    cat: 'plants',
    status: 'toxic',
    desc: {
      en: 'Irritating crystals cause mouth pain and drooling.',
      ar: 'بلوراته المهيجة تسبب ألماً في الفم وسيلان اللعاب.',
    },
  },
  {
    name: {en: 'Household cleaners', ar: 'منظفات المنزل'},
    cat: 'home',
    status: 'caution',
    desc: {
      en: 'Store securely and keep cats away until surfaces are dry.',
      ar: 'احفظها بأمان وأبعد القطط حتى تجف الأسطح.',
    },
  },
];

export const SAFETY_SOURCES = {
  aspca: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants',
  vca: 'https://vcahospitals.com/know-your-pet/household-hazards-toxic-hazards-for-cats',
};
