// ==================== SERVICE WORKER v2.0.0 ====================
// Enhanced caching strategy with better performance

const VERSION = '2.0.0';
const CACHE_PREFIX = 'math-assistant';
const STATIC_CACHE = `${CACHE_PREFIX}-static-v${VERSION}`;
const DYNAMIC_CACHE = `${CACHE_PREFIX}-dynamic-v${VERSION}`;
const API_CACHE = `${CACHE_PREFIX}-api-v${VERSION}`;

// ملفات يجب تخزينها للعمل Offline
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/css/main.css',
    '/js/app.js',
    '/js/core/config.js',
    '/js/utils/helpers.js',
    '/js/utils/validation.js',
    '/js/utils/errorHandler.js'
];

// مكتبات CDN للتخزين
const CDN_ASSETS = [
    'https://cdnjs.cloudflare.com/ajax/libs/mathjs/11.11.0/math.min.js',
    'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js',
    'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css'
];

// استراتيجيات التخزين المؤقت
const CacheStrategies = {
    CACHE_FIRST: 'cache-first',
    NETWORK_FIRST: 'network-first',
    NETWORK_ONLY: 'network-only',
    CACHE_ONLY: 'cache-only',
    STALE_WHILE_REVALIDATE: 'stale-while-revalidate'
};

// تحديد الاستراتيجية بناءً على نوع الطلب
function getCacheStrategy(request) {
    const url = new URL(request.url);
    
    // Static assets: Cache First
    if (STATIC_ASSETS.includes(url.pathname)) {
        return CacheStrategies.CACHE_FIRST;
    }
    
    // CSS/JS: Stale While Revalidate
    if (url.pathname.match(/\.(css|js)$/)) {
        return CacheStrategies.STALE_WHILE_REVALIDATE;
    }
    
    // Images: Cache First
    if (url.pathname.match(/\.(png|jpg|jpeg|svg|gif|webp)$/)) {
        return CacheStrategies.CACHE_FIRST;
    }
    
    // API calls: Network First
    if (url.pathname.startsWith('/api/')) {
        return CacheStrategies.NETWORK_FIRST;
    }
    
    // Firebase: Network Only
    if (url.origin.includes('firebase') || url.origin.includes('googleapis')) {
        return CacheStrategies.NETWORK_ONLY;
    }
    
    // CDN assets: Cache First
    if (CDN_ASSETS.some(cdn => request.url.includes(cdn))) {
        return CacheStrategies.CACHE_FIRST;
    }
    
    // Default: Network First
    return CacheStrategies.NETWORK_FIRST;
}

// Install Event
self.addEventListener('install', (event) => {
    console.log(`[SW] Installing v${VERSION}`);
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('[SW] Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => {
                // تخزين مكتبات CDN
                return caches.open(DYNAMIC_CACHE)
                    .then(cache => {
                        return Promise.allSettled(
                            CDN_ASSETS.map(url => 
                                fetch(url)
                                    .then(response => cache.put(url, response))
                                    .catch(err => console.warn(`[SW] Failed to cache ${url}:`, err))
                            )
                        );
                    });
            })
            .then(() => self.skipWaiting())
            .catch(err => console.error('[SW] Install failed:', err))
    );
});

// Activate Event
self.addEventListener('activate', (event) => {
    console.log(`[SW] Activating v${VERSION}`);
    
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames
                        .filter(cacheName => {
                            return cacheName.startsWith(CACHE_PREFIX) && 
                                   !cacheName.includes(VERSION);
                        })
                        .map(cacheName => {
                            console.log('[SW] Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        })
                );
            })
            .then(() => self.clients.claim())
            .catch(err => console.error('[SW] Activation failed:', err))
    );
});

// Fetch Event
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const strategy = getCacheStrategy(request);
    
    event.respondWith(
        handleRequest(request, strategy)
            .catch(err => {
                console.error('[SW] Fetch failed:', err);
                return caches.match('/offline.html') || new Response('Offline');
            })
    );
});

// معالجة الطلب بناءً على الاستراتيجية
async function handleRequest(request, strategy) {
    switch (strategy) {
        case CacheStrategies.CACHE_FIRST:
            return cacheFirst(request);
        
        case CacheStrategies.NETWORK_FIRST:
            return networkFirst(request);
        
        case CacheStrategies.NETWORK_ONLY:
            return fetch(request);
        
        case CacheStrategies.CACHE_ONLY:
            return caches.match(request);
        
        case CacheStrategies.STALE_WHILE_REVALIDATE:
            return staleWhileRevalidate(request);
        
        default:
            return networkFirst(request);
    }
}

// Cache First Strategy
async function cacheFirst(request) {
    const cached = await caches.match(request);
    if (cached) {
        return cached;
    }
    
    const response = await fetch(request);
    const cache = await caches.open(DYNAMIC_CACHE);
    cache.put(request, response.clone());
    
    return response;
}

// Network First Strategy
async function networkFirst(request) {
    try {
        const response = await fetch(request);
        
        // تخزين الاستجابة الناجحة
        if (response.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, response.clone());
        }
        
        return response;
    } catch (error) {
        // العودة إلى Cache إذا فشلت الشبكة
        const cached = await caches.match(request);
        if (cached) {
            return cached;
        }
        throw error;
    }
}

// Stale While Revalidate Strategy
async function staleWhileRevalidate(request) {
    const cached = await caches.match(request);
    
    const fetchPromise = fetch(request)
        .then(response => {
            const cache = caches.open(DYNAMIC_CACHE);
            cache.then(c => c.put(request, response.clone()));
            return response;
        })
        .catch(() => cached);
    
    return cached || fetchPromise;
}

// Message Event للتحكم في Service Worker
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        event.waitUntil(
            caches.keys().then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => caches.delete(cacheName))
                );
            })
        );
    }
    
    if (event.data && event.data.type === 'GET_VERSION') {
        event.ports[0].postMessage({ version: VERSION });
    }
});

// Background Sync (إذا كان مدعومًا)
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-data') {
        event.waitUntil(syncData());
    }
});

async function syncData() {
    // TODO: مزامنة البيانات عندما يعود الاتصال
    console.log('[SW] Syncing data...');
}

// Push Notifications (إذا كان مدعومًا)
self.addEventListener('push', (event) => {
    const data = event.data ? event.data.json() : {};
    
    const options = {
        body: data.body || 'لديك إشعار جديد',
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-72.png',
        vibrate: [200, 100, 200],
        data: data
    };
    
    event.waitUntil(
        self.registration.showNotification(
            data.title || 'المستشار الرياضي',
            options
        )
    );
});

// Notification Click
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    event.waitUntil(
        clients.openWindow(event.notification.data.url || '/')
    );
});

console.log(`[SW] Service Worker v${VERSION} loaded`);
