# Perfect Design — لوحة تحكم الموبايل (PWA) — فرع تجريبي

كل حاجة هنا تحت `/admin/` بس. **مفيش أي تغيير على الموقع العام ولا على `main`.**

## الملفات
| ملف | وظيفته |
|---|---|
| `index.html` | التطبيق كله (HTML + CSS + JS) — hash routing: `#/projects`, `#/reviews`, `#/content`, `#/settings` |
| `manifest.webmanifest` | بيانات التثبيت (scope: `/admin/`) |
| `sw.js` | service worker — بيكاش الـ shell بس، مش بيعمل precache لـ `/` ولا `images/` |
| `icon-192.png` / `icon-512.png` | أيقونات (مش مرفوعة على الفرع لسه؛ المانيفست بيستخدم أيقونات الموقع) |

## الإعداد اللي اتعمل على Supabase (اتنفّذ فعلاً على المشروع `vliimjhqsabwilpvvukz`)
- Auth: مستخدم واحد `ahmed85abdallah115@gmail.com` (auto-confirm)، و**التسجيل مقفول** (`Allow new users to sign up = off`).
- `admin_users(user_id uuid pk → auth.users)` — صف واحد بمعرّف أحمد: `08c1d568-bec1-465a-9dea-083076939ed8`.
- `is_admin()` — دالة `security definer` بترجع true لو `auth.uid()` موجود في `admin_users`.
- جداول جديدة: `site_content(key, value jsonb, updated_at)`، `push_subscriptions`، `inquiries`.
- سياسات RLS مضافة (كلها additive — مش بتلمس RPCs الباسورد القديمة `add_project` / `delete_project` / `reviews_admin`):
  - `projects`: قراءة عامة زي ما هي + كتابة كاملة للأدمن بس.
  - `reviews`: إضافة عامة + قراءة الظاهر بس زي ما هي + تحكم كامل للأدمن.
  - `site_content`: قراءة عامة، كتابة للأدمن.
  - `push_subscriptions`, `inquiries`: الأدمن بس (و`inquiries` إضافة عامة).
  - `storage.objects` bucket `project-images`: قراءة عامة + رفع/تعديل/حذف للأدمن.

## لسه (المراحل الجاية)
1. **الإشعارات (مرحلة ج):** VAPID keys + Edge Function للإرسال + Database Webhook على `reviews` — و`schema` للاشتراك موجود.
2. **ربط الموقع العام (مرحلة د):** يقرأ `projects` + `site_content` مع fallback محلي — يتعمل على فرع، ويتنشر بعد موافقة أحمد.
3. **أيقونات 192/512** تترفع في `/admin/` بدل أيقونات الجذر.
4. **قفل RPCs الباسورد القديمة** بعد النقل الكامل وبعد موافقته.
5. **APK عبر TWA** (اختياري، لاحقاً).

## SQL المرحلة أ (اتنفّذ على المشروع)
```sql
-- admin_users + is_admin + site_content + push_subscriptions + inquiries + policies
-- (النسخة الكاملة محفوظة مع الفريق؛ ملخصها فوق في قسم الإعداد)
```
