# NAMITA STORE & LADIES TAILOR — Razorpay পেমেন্ট মডিউল: সেটআপ গাইড

## ফাইলগুলো

| ফাইল | কী করে |
|---|---|
| `rak-pay-module.html` | ফ্রন্টএন্ড (সিঙ্গেল ফাইল): ফর্ম → Razorpay Checkout → সফল হলে ৩টি আইডি + সার্ভার ভেরিফাই; ব্যর্থ/বন্ধ হলে QR + UTR ফলব্যাক |
| `firebase-functions/index.js` + `package.json` | ব্যাকএন্ড (সুপারিশকৃত): `createOrder`, `verifyPayment`, `razorpayWebhook`, `submitUtr` |
| `firebase-functions/firestore.rules.snippet` | `pg_*` কালেকশন ব্রাউজার থেকে বন্ধ রাখার নিয়ম |
| `apps-script/Code.gs` | বিকল্প ব্যাকএন্ড (Google Sheet-এ লগ) |
| `app.js`, `index.html` | আপনার ERP — ড্যাশবোর্ডের ৮টি শর্টকাট বোতাম এখন রঙিন (বাকি কিছু বদলায়নি) |

## ১. কেন সরাসরি `upi://pay` লিংক নয়

"payment through a link is not allowed for this merchant" ত্রুটি সাধারণত তখন আসে যখন মার্চেন্ট UPI আইডিতে সরাসরি লিংক/ইনটেন্ট দিয়ে পেমেন্ট নেওয়ার অনুমতি থাকে না। তাই এই মডিউলে:

1. **প্রধান পথ:** Razorpay Checkout (কার্ড, UPI, নেট ব্যাংকিং) — সার্ভারে অর্ডার তৈরি হয়ে তারপর Checkout খোলে।
2. **ফলব্যাক:** Checkout ব্যর্থ হলে বা ইউজার বন্ধ করলে QR + ১২ সংখ্যার UTR জমা।

> আমি আপনার মার্চেন্ট অ্যাকাউন্টের ভেতরের সেটিং দেখতে পারি না। ত্রুটিটি স্থায়ীভাবে মেটাতে আপনার UPI/PSP প্রোভাইডার বা Razorpay সাপোর্টকে জিজ্ঞেস করুন কোন পেমেন্ট মেথড আপনার অ্যাকাউন্টে চালু আছে।

ফলব্যাক QR-এর জন্য সবচেয়ে নিরাপদ হলো **দোকানের নিজস্ব মার্চেন্ট QR-এর ছবি** (`STATIC_QR_URL`)। শুধু `UPI_ID` দিলে `upi://pay…` পেলোডযুক্ত QR তৈরি হবে — মার্চেন্ট সেটিংয়ে সেটিও আটকাতে পারে।

## ২. টেস্ট মোডে চালানো (প্রথমে এটাই)

1. Razorpay Dashboard → উপরে **Test Mode** → Settings → API Keys → **Generate Test Key**। পাবেন `rzp_test_…` (Key Id) ও Key Secret।
2. **Key Id** বসান `rak-pay-module.html`-এর `CONFIG.RAZORPAY_KEY_ID`-এ। **Key Secret** শুধু সার্ভারের secret-এ যাবে।
3. Firebase প্রজেক্টে (Blaze প্ল্যান লাগে):
   ```bash
   cd firebase-functions && npm install
   firebase functions:secrets:set RAZORPAY_KEY_ID            # rzp_test_...
   firebase functions:secrets:set RAZORPAY_KEY_SECRET        # test key secret
   firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET    # নিজে বানানো লম্বা র‍্যান্ডম স্ট্রিং
   ```
   `index.js`-এর `ALLOWED_ORIGINS`-এ আপনার সাইটের ডোমেইন দিন, তারপর `firebase deploy --only functions`।
4. ডিপ্লয়ের পর পাওয়া URL গুলো `CONFIG`-এ বসান: `CREATE_ORDER_ENDPOINT` (createOrder), `VERIFY_ENDPOINT` (verifyPayment), `UTR_ENDPOINT` (submitUtr)।
5. Razorpay Dashboard → Settings → **Webhooks** → Add: URL = `razorpayWebhook`-এর URL, Secret = ধাপ ৩-এর `RAZORPAY_WEBHOOK_SECRET`, Events = `payment.captured`, `payment.failed`, `order.paid`।
6. `firestore.rules.snippet`-এর তিনটি নিয়ম আপনার `firestore.rules`-এ যোগ করে ডিপ্লয় করুন।

**টেস্ট ডেটা** (Razorpay-র নথি অনুযায়ী — বদলে থাকলে Dashboard-এর "Test Card Details" দেখুন): কার্ড `4111 1111 1111 1111`, যেকোনো ভবিষ্যৎ মেয়াদ, যেকোনো CVV, OTP-র জন্য টেস্ট পেজে Success বেছে নিন। UPI-তে `success@razorpay` সফল, `failure@razorpay` ব্যর্থ।

**পরীক্ষার তালিকা:**
- সফল পেমেন্ট → ৩টি আইডি দেখাবে, "✅ সার্ভার ভেরিফিকেশন সম্পন্ন"।
- `failure@razorpay` → লাল এরর + QR/UTR ফর্ম খুলবে।
- Checkout উইন্ডো বন্ধ করা → "পেমেন্ট উইন্ডো বন্ধ করেছেন" + ফর্ম।
- একই UTR দুইবার → "আগে জমা হয়েছে"।
- `CREATE_ORDER_ENDPOINT` ফাঁকা রাখলে পরিষ্কার কনফিগ-এরর দেখাবে।

**ERP থেকে ব্যবহার:** `rak-pay-module.html?orderId=INV-001&amount=1500&name=Rina&mobile=9876543210` লিংকে ফর্ম আগে থেকে ভরা থাকবে। একই পেজে থাকলে `RakPay.open({orderId, amount, name, mobile})` কল করা যায়; সফল হলে `rakpay:success` ও UTR জমা হলে `rakpay:utr` ইভেন্ট আসে।

## ৩. নিরাপত্তা সতর্কতা

- **Key Secret ও Webhook Secret কোনো HTML/JS ফাইলে, গিটে বা চ্যাটে দেবেন না।** ফ্রন্টএন্ডে শুধু `rzp_test_…`/`rzp_live_…` Key Id। কখনো ফাঁস হলে Dashboard থেকে সাথে সাথে regenerate করুন।
- **ফ্রন্টএন্ডের "সফল" বার্তা বিশ্বাস করে অর্ডার paid করবেন না।** শুধু সার্ভারের `verifyPayment` বা webhook-এর ফল ধরুন। সিগনেচার = `HMAC_SHA256(order_id + "|" + payment_id, key_secret)`।
- **Amount সার্ভারে** paise-এ হিসাব হয় ও Razorpay API-র payment-এর সাথে মেলানো হয়। ক্লায়েন্টের amount-এর উপর ভরসা নেই।
- Webhook-এ **কাঁচা (raw) body-তে** HMAC ও সমান-সময়ের তুলনা; ফাংশন ব্যর্থ হলে non-2xx ফেরত, যাতে Razorpay আবার পাঠায়। হ্যান্ডলার idempotent।
- **UTR অর্থ প্রমাণ নয়।** জমা হওয়া UTR `pending_review` থাকে; ব্যাংক স্টেটমেন্টে amount ও UTR মিলিয়ে তবেই নিশ্চিত করুন। ভুয়া UTR-এর ঝুঁকি আছে।
- সবকিছু HTTPS-এ। `ALLOWED_ORIGINS` নিজের ডোমেইনে সীমিত রাখুন। স্প্যাম ঠেকাতে Firebase App Check বা reCAPTCHA যোগ করার কথা ভাবুন।
- **লাইভে যাওয়ার আগে:** Razorpay KYC সম্পূর্ণ → Live Keys তৈরি → secrets বদলান (`firebase functions:secrets:set …`) → Live webhook আলাদাভাবে যোগ → `CONFIG.RAZORPAY_KEY_ID` বদলান → ১টি ছোট (₹1–10) আসল পেমেন্ট দিয়ে পরীক্ষা করে রিফান্ড করুন।
- **Apps Script সংস্করণে** webhook header যাচাই সম্ভব নয় (প্ল্যাটফর্মের সীমা)। তাই কোড webhook-এর তথ্য না মেনে Razorpay API থেকে payment আবার এনে মেলায়। সবচেয়ে শক্ত সুরক্ষা চাইলে Firebase সংস্করণ নিন।
- আইনি/কর বিষয়ে (GST ইনভয়েস, রিফান্ড নীতি) আপনার হিসাবরক্ষককে জিজ্ঞেস করুন।

## ৪. ড্যাশবোর্ড বোতামের রং

| বোতাম | রং |
|---|---|
| POS Billing | নীল |
| Purchase Entry | সবুজ |
| Supplier Payment | কমলা |
| Customer Payment Receive | টিল → আকাশি |
| Hand Over Parcel | বেগুনি |
| Settle Delivery Boy | গোলাপি → আম্বার |
| Barcode Print | স্লেট → ইন্ডিগো |
| Store Settings | গাঢ় ধূসর-নীল |

প্রতিটিতে গ্রেডিয়েন্ট, গোল আইকন, সাদা বোল্ড টেক্সট (ছায়াসহ), hover-এ উঠে আসা + উজ্জ্বলতা, চাপলে ছোট হওয়া ও কিবোর্ড ফোকাস রিং আছে। রং বদলাতে `app.js`-এর `QC` তালিকা বদলান।
