const BACKEND_URL = 'https://backend-3lyx.onrender.com';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const output = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; i++) {
    output[i] = rawData.charCodeAt(i);
  }

  return output;
}

export async function subscribeAdminToPush(adminToken) {
  if (!adminToken) throw new Error('خاصك تدخل للأدمن الأول.');

  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    throw new Error('هاد المتصفح ما كيدعمش إشعارات المواقع.');
  }

  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  if (isIOS && !isStandalone) {
    throw new Error('فالآيفون: förstzid الموقع للشاشة الرئيسية (Add to Home Screen) وافتحو من الأيقونة.');
  }

  const permission = Notification.permission === 'granted'
    ? 'granted'
    : await Notification.requestPermission();

  if (permission !== 'granted') {
    throw new Error('خاصك تسمح بالإشعارات من إعدادات المتصفح.');
  }

  const keyResponse = await fetch(`${BACKEND_URL}/api/push/public-key`);
  const keyData = await keyResponse.json();

  if (!keyResponse.ok || !keyData.publicKey) {
    throw new Error(keyData.message || 'ما قدرناش نجيبو إعدادات الإشعارات.');
  }

  const registration = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;

  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(keyData.publicKey)
    });
  }

  const saveResponse = await fetch(`${BACKEND_URL}/api/admin/push-subscribe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    },
    body: JSON.stringify({ subscription: subscription.toJSON() })
  });

  const saveData = await saveResponse.json();

  if (!saveResponse.ok || !saveData.success) {
    throw new Error(saveData.message || 'ما قدر ناش نحفظو إعدادات هاد التليفون.');
  }

  return 'الإشعارات تفعلات فهاد التليفون.';
}