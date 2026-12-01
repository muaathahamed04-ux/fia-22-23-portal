/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "fd0a962af797e112d94a394c5b2d23fc"
  }, {
    "url": "pwa-512x512.png",
    "revision": "e8c24b79c70184768fc420b966d2efbf"
  }, {
    "url": "pwa-192x192.png",
    "revision": "577f7786c357fd32156b43f63f06cc0b"
  }, {
    "url": "index.html",
    "revision": "74f3c4669149485158dbb1fa40f0c255"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "a77ab3140165fe31c6662c72b752d8f4"
  }, {
    "url": "images/img_fia_hero.jpg",
    "revision": "0fd674da8d3bc7aa0268327d80e0a2bc"
  }, {
    "url": "images/img_candidate_male_2.jpg",
    "revision": "03bcdd9be749d9cd1d538e36b4c6127c"
  }, {
    "url": "images/img_candidate_male_1.jpg",
    "revision": "1ddcf1a4cb39664fe39c2964b423de5f"
  }, {
    "url": "images/img_candidate_female_1.jpg",
    "revision": "875e0f0378af739586d2760a41308103"
  }, {
    "url": "images/ic_fia_emblem_art.jpg",
    "revision": "c6e6ba143bb0028b17a86ee94fa47904"
  }, {
    "url": "fonts/plus_jakarta_sans.ttf",
    "revision": "45eb28d57b53083cfc23bbce76303e44"
  }, {
    "url": "fonts/playfair_display.ttf",
    "revision": "e40a0daebd86e82f61227f7f2dc18527"
  }, {
    "url": "fonts/jetbrains_mono.ttf",
    "revision": "0c0bbcf73a7a50314ac15bb5b1328fa9"
  }, {
    "url": "assets/workbox-window.prod.es5-BBnX5xw4.js",
    "revision": null
  }, {
    "url": "assets/react-Bm1nELlO.js",
    "revision": null
  }, {
    "url": "assets/plus_jakarta_sans-BZheTfX2.ttf",
    "revision": null
  }, {
    "url": "assets/playfair_display-DbCFTjJ2.ttf",
    "revision": null
  }, {
    "url": "assets/jetbrains_mono-DmH5w-W9.ttf",
    "revision": null
  }, {
    "url": "assets/index-n-8gZLpx.css",
    "revision": null
  }, {
    "url": "assets/index-DSYm8q2j.js",
    "revision": null
  }, {
    "url": "assets/firebase-KRJt7V9d.js",
    "revision": null
  }, {
    "url": "assets/fia_royal_crest_1796160568015-CFpNy_T6.jpg",
    "revision": null
  }, {
    "url": "assets/fia_royal_arch_hero_1796160568837-BS0zNd9C.jpg",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "a77ab3140165fe31c6662c72b752d8f4"
  }, {
    "url": "pwa-192x192.png",
    "revision": "577f7786c357fd32156b43f63f06cc0b"
  }, {
    "url": "pwa-512x512.png",
    "revision": "e8c24b79c70184768fc420b966d2efbf"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "fd0a962af797e112d94a394c5b2d23fc"
  }, {
    "url": "manifest.webmanifest",
    "revision": "f5849bf0e1dcafa133a58bd30156605c"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
