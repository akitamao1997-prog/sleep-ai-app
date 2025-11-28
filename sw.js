// キャッシュするアセットのリスト
// 画像を追加したのでバージョン名を更新
// sw.js の 1行目
const CACHE_NAME = 'sleep-ai-cache-v27-force-update'; // ← 名前を新しく変更！

const urlsToCache = [
    // --- 基本ファイル ---
    './', // index.html のエイリアス
    'index.html',
    'style.css',
    'script.js',
    'analysis.js',
    'manifest.json',

    // --- 外部ライブラリ ---
    'https://cdn.jsdelivr.net/npm/jsqr@1/dist/jsQR.min.js',
    
    // --- アイコン ---
    'icons/icon-192x192.png',
    'icons/icon-512x512.png',
    
    // --- サウンドファイル (既存BGM) ---
    'sounds/sample1.mp3',
    'sounds/sample2.mp3',
    'sounds/sample3.mp3',
    'sounds/gentle_rain.mp3',
    'sounds/campfire.mp3',
    'sounds/soft_piano.mp3',

    // --- サウンドファイル (新規追加BGM) ---
    'sounds/white_noise.mp3',
    'sounds/brown_noise.mp3',
    'sounds/pink_noise.mp3',
    'sounds/wind.mp3',
    'sounds/underwater.mp3',
    'sounds/lake.mp3',
    'sounds/meditation.mp3',
    'sounds/clock.mp3',
    'sounds/owl.mp3',
    'sounds/thunder.mp3',
    'sounds/wind_chime.mp3',
    'sounds/keyboard.mp3',
    'sounds/violin.mp3',
    
    // --- サウンドファイル (アラーム) ---
    'sounds/alarm.mp3',
    'sounds/alarm2.mp3',
    'sounds/alarm3.mp3',

    // --- 背景画像ファイル (新規追加) ---
    'images/night.jpg',
    'images/forest.jpg',
    'images/ocean.jpg',
    'images/rain.jpg',
    'images/fire.jpg',
    'images/piano.jpg',
    'images/white.jpg',
    'images/brown.jpg',
    'images/pink.jpg',
    'images/wind.jpg',
    'images/underwater.jpg',
    'images/lake.jpg',
    'images/meditation.jpg',
    'images/clock.jpg',
    'images/owl.jpg',
    'images/thunder.jpg',
    'images/chime.jpg',
    'images/keyboard.jpg',
    'images/violin.jpg'
];

// 1. インストールイベント (キャッシュの作成)
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Opened cache');
                return cache.addAll(urlsToCache);
            })
            .catch((err) => {
                console.error('Cache addAll failed:', err);
            })
    );
});

// 2. フェッチイベント (リクエストの傍受)
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                if (response) {
                    return response;
                }
                return fetch(event.request); 
            })
    );
});

// 3. アクティベートイベント (古いキャッシュの削除)
self.addEventListener('activate', (event) => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});