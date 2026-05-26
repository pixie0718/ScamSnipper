// const suspiciousPatterns =["free iphone", "verify account", "update password", "claim prize"];
// chrome.runtime.onInstalled.addListener(() => {
//   console.log("ScamSniper extension installed");
// });

// chrome.webNavigation.onBeforeNavigate.addListener((details) => {
//   const { url, tabId, frameId } = details;

//   // Only monitor main frame navigations (not iframes)  
//   if (frameId !== 0) return;

//   const lowerUrl = url.toLowerCase();
//   const isSuspicious = suspiciousPatterns.some(pattern => lowerUrl.includes(pattern));

//   if (isSuspicious) {
//     chrome.tabs.update(tabId, {
//       url: "https://www.google.com"
//     });

//     chrome.runtime.sendMessage({
//       type: "notify",
//       message: `🚫 Redirect blocked! Suspicious URL: ${url}`
//     });

//     console.warn(`Blocked redirect to suspicious URL: ${url}`);
//   }
// });
// chrome.webNavigation &&
// chrome.webNavigation.onBeforeNavigate &&
// chrome.webNavigation.onBeforeNavigate.addListener((details) => {
//   const { url, tabId, frameId } = details;

//   // Only act on top-level frame
//   if (frameId !== 0) return;

//   const lowerUrl = url.toLowerCase();
//   const isSuspicious = suspiciousPatterns.some(pattern => lowerUrl.includes(pattern));

// });

// chrome.declarativeNetRequest &&
// chrome.declarativeNetRequest.onRuleMatchedDebug &&
// chrome.declarativeNetRequest.onRuleMatchedDebug.addListener((info) => {
//   chrome.notifications.create({
//     type: "basic",
//     iconUrl: "icons/icon128.png",
//     title: "🚫 Redirect Blocked",
//     message: "ScamSniper blocked a suspicious redirect!",
//     priority: 2
//   });
// });
// chrome.runtime.onMessage.addListener((request, sender) => {
//   if (request.type === "notify") {
//     const isScam = request.status === "Phishing";
//     chrome.notifications.create({
//       type: "basic",
//       iconUrl: "icons/icon128.png",
//       title: isScam ? "🚨 ScamSniper Alert" : "✅ ScamSniper",
//       message: request.message,
//       priority: 2
//     });
//   }
// });

//background.js
chrome.notifications.onClicked.addListener((notificationId) => {
  chrome.notifications.clear(notificationId);
});

const suspiciousPatterns = ["free iphone", "verify account", "update password", "claim prize"];
chrome.runtime.onInstalled.addListener(() => {
  console.log("ScamSniper extension installed");

  chrome.storage.local.set({ 
    blockedCookiesCount: 0,
    cookiePrivacyEnabled: false 
  }); 
});

chrome.webNavigation.onBeforeNavigate.addListener((details) => {
  const { url, tabId, frameId } = details;
  if (frameId !== 0) return;

  const lowerUrl = url.toLowerCase();
  const isSuspicious = suspiciousPatterns.some(pattern => lowerUrl.includes(pattern));

  if (isSuspicious) {
    chrome.tabs.update(tabId, { url: "https://www.google.com" });
    sendNotification({
      title: "🚫 Redirect Blocked",
      message: `Suspicious URL: ${url}`,
      status: "Phishing"
    });
  }
});


// chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
//   chrome.action.setBadgeText({ text: "", tabId: tabId }); // Clear by default
// });
// chrome.runtime.onMessage.addListener((request, sender,sendResponse) => {

//   if (request.type === "notify") {
//     chrome.notifications.create({
//       type: "basic",
//       iconUrl: "icons/icon128.png",
//       title: request.title || (request.status === "Phishing" ? "🚨 ScamSniper Alert" : "✅ ScamSniper"),
//       message: request.message,
//       priority: 2,
//       buttons: [{ title: "Dismiss" }]
//     });
//     return true; // Keep the message channel open
//   }
 
  
//   if (request.type === "adCountUpdate") {
//     chrome.action.setBadgeText({
//       text: request.count.toString(),
//       tabId: sender.tab.id
//     });
//     chrome.action.setBadgeBackgroundColor({
//       color: "#000000",
//       tabId: sender.tab.id
//     });
//   }
//     // if (msg.action === "enable_cookie_control") {
//   //   chrome.storage.local.set({ cookiePrivacyEnabled: true });
//   //   console.log("🔐 Cookie privacy control enabled.");
//   // }
  
// });let blockedCookiesCount = 0;
// // Test notification function
// function testNotification() {
//   chrome.notifications.create({
//     type: "basic",
//     iconUrl: "icons/icon128.png",
//     title: "Test Notification",
//     message: "This is a test notification from ScamSniper",
//     priority: 2
//   });
// }

// // Expose for testing
// chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
//   if (request.type === "testNotification") {
//     testNotification();
//     sendResponse({success: true});
//   }
// });
// chrome.webRequest.onHeadersReceived.addListener(
//   function (details) {
//     const setCookieHeaders = details.responseHeaders.filter(header =>
//       header.name.toLowerCase() === "set-cookie"
//     );

//     const isThirdParty = new URL(details.initiator || "").hostname !== new URL(details.url).hostname;

//     if (isThirdParty && setCookieHeaders.length > 0) {
//       console.warn("🍪 Third-party cookie detected:", details.url);
//       blockedCookiesCount++;
//       chrome.storage.local.set({ blockedCookiesCount });

//       // Optional: notify the user
//       chrome.notifications.create({
//         type: "basic",
//         iconUrl: "icons/icon128.png",
//         title: "Privacy Alert",
//         message: "This site tried to set 3rd-party cookies.",
//       });
//     }

//     return { responseHeaders: details.responseHeaders };
//   },
//   { urls: ["<all_urls>"] },
//   ["blocking", "responseHeaders", "extraHeaders"]
// );
// chrome.permissions.request({
//   permissions: ["cookies"],
//   origins: ["<all_urls>"]
// }, function (granted) {
//   if (granted) {
//     console.log("Permission granted to access cookies.");
//   } else {
//     console.warn("Permission denied for cookie access.");
//   }
// });
// chrome.webRequest.onBeforeSendHeaders.addListener(
//   function(details) {
//     const isThirdParty = new URL(details.initiator).hostname !== new URL(details.url).hostname;
//     if (isThirdParty) {
//       details.requestHeaders = details.requestHeaders.filter(header => header.name.toLowerCase() !== 'cookie');
//       return { requestHeaders: details.requestHeaders };
//     }
//   },
//   { urls: ["<all_urls>"] },
//   ["blocking", "requestHeaders"]
// );
// chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
//   if (msg.action === "enable_cookie_control") {
//     chrome.storage.local.set({ cookiePrivacyEnabled: true });
//     console.log("🔐 Cookie privacy control enabled.");
//   }
  
// });

// Message Handling (updated)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch(request.type) {
    case "notify":
     sendNotification({
        title: request.title || "Scam Alert",
        message: request.message,
        status: request.status
      });
      break;
      
    case "adCountUpdate":
      updateBadge(request.count, sender.tab.id);
      break;
      
    case "testNotification":
      testNotification();
      sendResponse({success: true});
      break;
      
    case "enable_cookie_control":
      enableCookieControl();
      break;
    default:
      sendResponse({success: false});
  }
  return true; // Required for async sendResponse
});

// // Helper Functions
// function sendNotification({title, message, status}) {
//   chrome.notifications.create({
//     type: "basic",
//     iconUrl: "icons/icon128.png",
//     title: title || (status === "Phishing" ? "🚨 ScamSniper Alert" : "✅ ScamSniper"),
//     message: message,
//     priority: 2
//   });
// }
let lastNotificationTime = 0;
let cookieNotificationShown = false;

// Reset cookie notification flag on tab refresh or navigation
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading') {
    cookieNotificationShown = false;
  }
});

function sendNotification({title, message, status, type}) {
  const now = Date.now();
  // Only suppress scam notifications with cooldown
  if (type === 'scam') {
    if (now - lastNotificationTime < 60000) return; // 60-second cooldown
    lastNotificationTime = now;
  }
  // For cookies, only show once per session
  if (type === 'cookie') {
    if (cookieNotificationShown) return;
    cookieNotificationShown = true;
  }
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: title || (status === "Phishing" ? "🚨 Alert" : "✅ Safe"),
    message: message,
    priority: 2
  });
}
function updateBadge(count, tabId) {
  chrome.action.setBadgeText({ text: count.toString(), tabId });
  chrome.action.setBadgeBackgroundColor({ color: "#FF0000", tabId });
}

function testNotification() {
  sendNotification({
    title: "Test Notification",
    message: "ScamSniper is working correctly!",
    status: "info"
  });
}

function enableCookieControl() {
  chrome.storage.local.set({ cookiePrivacyEnabled: true });
  console.log("🔐 Cookie privacy control enabled");
}
let cookieCheckActive = true; // Enable by default

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.type === "enable_cookie_control") {
    cookieCheckActive = req.enabled;
    chrome.storage.local.set({ cookiePrivacyEnabled: req.enabled });
  }
});
// Cookie Monitoring (V3 Alternative)
chrome.cookies.onChanged.addListener((changeInfo) => {
  if (!cookieCheckActive || changeInfo.removed) return;
  
  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    if (!tabs[0]) return;
    
    const tabDomain = new URL(tabs[0].url).hostname;
    const cookieDomain = changeInfo.cookie.domain;
    
    if (!cookieDomain.includes(tabDomain.replace('www.', ''))) {
      blockCookie(changeInfo.cookie);
    }
  });
});

function blockCookie(cookie) {
  chrome.storage.local.get("blockedCookiesCount", (data) => {
    const count = (data.blockedCookiesCount || 0) + 1;
    chrome.storage.local.set({ blockedCookiesCount: count });
    
    chrome.cookies.remove({
      url: `${cookie.secure ? 'https' : 'http'}://${cookie.domain}${cookie.path}`,
      name: cookie.name
    });
    
    sendNotification({
      title: "🍪 Cookie Blocked",
      message: `Prevented 3rd-party cookie from ${cookie.domain}`,
      type: 'cookie'
    });
  });
}
// }
// function isThirdPartyCookie(cookie) {
//   return chrome.tabs.query({active: true, currentWindow: true}).then(tabs => {
//     if (!tabs[0]) return false;
//     const tabDomain = new URL(tabs[0].url).hostname;
//     return !cookie.domain.includes(tabDomain);
//   });
// }