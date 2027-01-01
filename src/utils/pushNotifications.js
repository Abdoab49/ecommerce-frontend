const API_URL = 'https://backend-3lyx.onrender.com';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

export async function enablePushNotifications(adminToken) {
  if (!adminToken) {
    throw new Error('Khasssek tlogin l Admin lwl.');
  }

  if (!window.isSecureContext) {
    throw new Error('Notifications khasshom site HTTPS.');
  }

  if (
    !('serviceWorker' in navigator) ||
    !('PushManager' in window) ||
    !('Notification' in window)
  ) {
    throw new Error('Had browser ma kayd3emch notifications.');
  }

  const userAgent = navigator.userAgent || '';
  const isIOS =
    /iPhone|iPad|iPod/i.test(userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  if (isIOS && !isStandalone) {
    throw new Error(
      'F iPhone, zid site l Home Screen w 7ellha men l-icon.'
    );
  }

  let permission = window.Notification.permission;

  if (permission === 'default') {
    permission = await window.Notification.requestPermission();
  }

  if (permission !== 'granted') {
    throw new Error(
      'Ma t3tatch permission. Khass notifications ykounou mفعّلين f Settings.'
    );
  }

  const keyResponse = await fetch(`${API_URL}/api/push/public-key`);
  const keyData = await keyResponse.json().catch(() => ({}));

  if (!keyResponse.ok || !keyData.publicKey) {
    throw new Error('Ma قدرناش njibou public key men backend.');
  }

  const registration = await navigator.serviceWorker.register('/sw.js', {
    scope: '/',
  });

  await navigator.serviceWorker.ready;

  const readyRegistration =
    (await navigator.serviceWorker.getRegistration('/')) || registration;

  let subscription = await readyRegistration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await readyRegistration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(keyData.publicKey),
    });
  }

  const saveResponse = await fetch(
    `${API_URL}/api/admin/push-subscribe`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        token: adminToken,
        subscription: subscription.toJSON(),
      }),
    }
  );

  const saveData = await saveResponse.json().catch(() => ({}));

  if (!saveResponse.ok || saveData.success === false) {
    throw new Error(
      saveData.message || 'Ma t7fedatch subscription f backend.'
    );
  }

  return subscription;
}