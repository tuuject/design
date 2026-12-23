import type { Catalog } from '../catalog';
import type { status as source } from '../zh-CN/status';

export const status: Catalog<typeof source> = {
  oauthConsent: {
    description: 'الصفحة التي يعرضها تطبيق من طرف ثالث عند طلب الوصول إلى حساب.',
    appTitle: 'التطبيق الطالب',
    thirdParty: 'تطبيق من طرف ثالث',
    request: 'يطلب «{{app}}» الوصول إلى حساب Koi الخاص بك',
    requestBody:
      'بعد المنح، يمكنه قراءة البيانات المدرجة أدناه. تُطبَّق الأذونات الأساسية دائمًا، أما الأذونات الإضافية فتقررها أنت. ويمكنك إلغاء الوصول في أي وقت من إعدادات الحساب.',
    developer: 'المطوّر',
    website: 'الموقع',
    basicTitle: 'الأذونات الأساسية',
    basicDescription: 'ضرورية لعمل التطبيق، وتُطبَّق دائمًا بعد المنح.',
    extraTitle: 'الأذونات الإضافية',
    extraDescription: 'اختيارية، ولا تُمنح إلا عند تحديدها.',
    cancel: 'إلغاء',
    approve: 'الموافقة',
  },
  scopes: {
    profile: { label: 'الاسم والصورة الرمزية', description: 'يعرض اسم حسابك وصورتك الرمزية.' },
    email: {
      label: 'عنوان البريد الإلكتروني',
      description: 'يرسل إشعارات الطلبات ويساعدك على استعادة حسابك.',
    },
    orders: { label: 'قراءة الطلبات', description: 'يعرض حالة كل طلب ومبلغه ومعلومات التسليم.' },
    customers: {
      label: 'قراءة بيانات العملاء',
      description: 'يعرض أسماء العملاء وبيانات تواصلهم وسجل طلباتهم.',
    },
    webhooks: {
      label: 'استقبال إشعارات الأحداث',
      description: 'يستقبل إشعارات تغيّر الطلبات على خادمك.',
    },
  },
  oauthSuccess: {
    message: 'أصبح «{{app}}» قادرًا على الوصول إلى حسابك.',
    grantedTitle: 'الأذونات الممنوحة',
    done: 'العودة إلى الرئيسية',
  },
};
