export type Lang = 'en' | 'ar'
export type Theme = 'light' | 'dark'

type Dict = Record<string, string>

const en: Dict = {
  tagline: 'QR codes, made here',
  mode_link: 'Link or text',
  mode_wifi: 'Wi-Fi',
  text_label: 'Content',
  text_placeholder: 'https://saiff.cyou',
  wifi_hint: 'Point the camera at the code and the phone joins the network.',
  ssid: 'Network name',
  password: 'Password',
  hidden: 'Hidden network',
  security: 'Security',
  size: 'Size',
  margin: 'Quiet zone',
  error: 'Error correction',
  colors: 'Colours',
  preset_ink: 'Ink',
  preset_invert: 'Inverted',
  preset_accent: 'Accent',
  download_png: 'Download PNG',
  download_svg: 'Download SVG',
  copy: 'Copy image',
  copied: 'Copied',
  empty: 'Type something and the code appears here.',
  local_note: 'Generated on this device',
  too_long: 'That is too much text for one code. Try a shorter version.',
  scan_hint: 'Scan it to check before you print.',
  theme: 'Theme',
  light: 'Light',
  dark: 'Dark',
  none: 'Open network'
}

const ar: Dict = {
  tagline: 'كود من هنا',
  mode_link: 'رابط أو نص',
  mode_wifi: 'واي فاي',
  text_label: 'المحتوى',
  text_placeholder: 'https://saiff.cyou',
  wifi_hint: 'وجّه الكاميرا على الكود والموبايل هيدخل الشبكة لوحده.',
  ssid: 'اسم الشبكة',
  password: 'الباسورد',
  hidden: 'شبكة مخفية',
  security: 'التأمين',
  size: 'المقاس',
  margin: 'الهامش',
  error: 'تصحيح الأخطاء',
  colors: 'الألوان',
  preset_ink: 'حبر',
  preset_invert: 'معكوس',
  preset_accent: 'أكسنت',
  download_png: 'نزّل PNG',
  download_svg: 'نزّل SVG',
  copy: 'انسخ الصورة',
  copied: 'اتنسخت',
  empty: 'اكتب حاجة والكود هيظهر هنا.',
  local_note: 'بيتعمل على الجهاز ده',
  too_long: 'النص طويل أوي لكود واحد. جرّب نسخة أقصر.',
  scan_hint: 'امسحه قبل ما تطبعه.',
  theme: 'الوضع',
  light: 'فاتح',
  dark: 'غامق',
  none: 'شبكة مفتوحة'
}

export const strings: Record<Lang, Dict> = { en, ar }
export type T = (key: string) => string
export const fmtInt = (_lang: Lang, n: number) => new Intl.NumberFormat('en-US').format(n)
