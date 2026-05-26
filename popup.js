// document.getElementById("scanBtn").addEventListener("click", () => {
//   const resultMsg = document.getElementById("resultMsg");
//   resultMsg.textContent = "🔍 Scanning...";
//   resultMsg.style.borderLeft = "5px solid gray";

// chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
//   const tab = tabs[0];
//   const url = tab.url;

//   // Prevent scanning restricted pages like chrome://, chrome-extension://, etc.
//   if (url.startsWith('chrome://') || url.startsWith('chrome-extension://')) {
//     resultMsg.textContent = "❌ Cannot scan this page (restricted by Chrome).";
//     resultMsg.style.borderLeft = "5px solid orange";
//     return;
//   }
  
//   chrome.scripting.executeScript({
//     target: { tabId: tab.id },
//     func: () => document.body.innerText
//   }, async (results) => {
//     if (!results || !results[0]) {
//       resultMsg.textContent = "❌ Could not extract page content.";
//       resultMsg.style.borderLeft = "5px solid orange";
//       return;
//     }

//     const pageText = results[0].result;
//     const dummyFeatures = {
//       URLLength: pageText.length,
//       DomainLength: 12,
//       IsDomainIP: 0,
//       URLSimilarityIndex: 0.5,
//       CharContinuationRate: 0.2,
//       TLDLegitimateProb: 0.5,
//       URLCharProb: 0.5,
//       TLDLength: 3,
//       NoOfSubDomain: 1,
//       HasObfuscation: 0,
//       NoOfObfuscatedChar: 0,
//       ObfuscationRatio: 0,
//       NoOfLettersInURL: 10,
//       LetterRatioInURL: 0.4,
//       NoOfDegitsInURL: 2,
//       DegitRatioInURL: 0.1,
//       NoOfEqualsInURL: 0,
//       NoOfQMarkInURL: 1,
//       NoOfAmpersandInURL: 0,
//       NoOfOtherSpecialCharsInURL: 0,
//       SpacialCharRatioInURL: 0.1,
//       IsHTTPS: url.startsWith("https") ? 1 : 0,
//       LineOfCode: 150,
//       LargestLineLength: 80,
//       HasTitle: 1,
//       DomainTitleMatchScore: 0.5,
//       URLTitleMatchScore: 0.5,
//       HasFavicon: 1,
//       IsResponsive: 1,
//       NoOfURLRedirect: 0,
//       NoOfSelfRedirect: 0,
//       HasDescription: 1,
//       NoOfPopup: 0,
//       NoOfiFrame: 0,
//       HasExternalFormSubmit: 0,
//       HasSocialNet: 0,
//       HasSubmitButton: 1,
//       HasHiddenFields: 0,
//       HasPasswordField: 0,
//       Bank: 0,
//       Pay: 0,
//       Crypto: 0,
//       HasCopyrightInfo: 1,
//       NoOfImage: 2,
//       NoOfCSS: 1,
//       NoOfJS: 1,
//       NoOfSelfRef: 3,
//       NoOfEmptyRef: 0,
//       NoOfExternalRef: 2
//     };
    
//     try {
//       const response = await fetch("http://127.0.0.1:5000/predict", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           text: pageText,
//           features: dummyFeatures
//         })
//       });

//       let data;
//       try {
//         data = await response.json();
//       } catch (err) {
//         resultMsg.textContent = "❌ Invalid JSON received from server.";
//         console.error("Parse error:", err);
//         return;
//       }
//       const isScam = data.prediction === "Phishing";
//       if (isScam) {
//         chrome.tabs.sendMessage(tab.id, {
//           type: "scan_result",
//           label: "Phishing",
//           message: "⚠️ Scam content found on this page!"
//         });
//       }
//       resultMsg.textContent = isScam
//         ? "⚠️ Warning: Potential scam content detected!"
//         : "✅ This page looks clean.";
//       resultMsg.style.borderLeft = isScam ? "5px solid red" : "5px solid green";

//     } catch (err) {
//       resultMsg.textContent = "❌ Error contacting the server.";
//       console.error(err);
//       console.error("Fetch error:", err);
//     }
//   });
// });
// });
// chrome.runtime.onMessage.addListener((message) => {
//   if (message.type === "ads_blocked") {
//     const resultMsg = document.getElementById("resultMsg");
//     resultMsg.textContent = `🚫 Blocked ${message.count} ads on ${message.hostname}`;
//     resultMsg.style.borderLeft = "5px solid purple";
//   }
// });

document.addEventListener("DOMContentLoaded", () => {
  // Load saved counts
  chrome.storage.local.get(["adCount", "blockedCookiesCount"], (data) => {
    document.getElementById("ad-count").textContent = data.adCount || "0";
    document.getElementById("cookieCount").textContent = 
      `🍪 Blocked: ${data.blockedCookiesCount || "0"}`;
  });

  // Button handlers
  document.getElementById("scanBtn").addEventListener("click", handleScan);
  document.getElementById("testNotification").addEventListener("click", testNotification);
  document.getElementById("cookieToggle").addEventListener("change", toggleCookieControl);
});

async function handleScan() {
  const resultMsg = document.getElementById("resultMsg");
  resultMsg.textContent = "🔍 Scanning...";
  resultMsg.style.borderLeft = "5px solid gray";

  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    const tab = tabs[0];
    const url = tab.url;

    if (url.startsWith("chrome://") || url.startsWith("chrome-extension://")) {
      resultMsg.textContent = "❌ Cannot scan this page (restricted by Chrome).";
      resultMsg.style.borderLeft = "5px solid orange";
      return;
    }
    const injectionResults = await chrome.scripting.executeScript({
      target: {tabId: tab.id},
      func: () => {
        const count = removeAdElements();
        return {count, hostname: location.hostname};
      }
    });
  
    if (injectionResults[0]?.result) {
      const {count, hostname} = injectionResults[0].result;
      document.getElementById("ad-count").textContent = count;
      document.getElementById("resultMsg").textContent = 
        `🚫 Blocked ${count} ads on ${hostname}`;
      
      chrome.storage.local.set({ adCount: count });
    }
    
    // 🧹 Remove ads and get count
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const selectors = [
          'iframe[src*="ads"]',
          '#ad_banner',   
          '.sponsored',
          '.adsbygoogle',
          '.ad-banner',
          'script[src*="doubleclick"]', 'iframe[src*="doubleclick"]',
        ];
        let count = 0;
        selectors.forEach(selector => {
          const ads = document.querySelectorAll(selector);
          ads.forEach(el => {
            el.remove();
            count++;
          });
        });
        return {
          count,
          hostname: window.location.hostname
        };
      }
    }, (adResults) => {
      const result = adResults?.[0]?.result;
      if (result && result.count > 0) {
        resultMsg.textContent = `🚫 Blocked ${result.count} ads on ${result.hostname}`;
        resultMsg.style.borderLeft = "5px solid purple";
      }
    });
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      chrome.tabs.sendMessage(tabs[0].id, { type: "getAdCount" }, function (response) {
        if (response && response.count !== undefined) {
          document.getElementById("adCount").textContent = response.count + " ads blocked";
        }
      });
    });
    // 🕵️ Extract page text and send to backend
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => document.body.innerText
    }, async (results) => {
      if (!results || !results[0]) {
        resultMsg.textContent = "❌ Could not extract page content.";
        resultMsg.style.borderLeft = "5px solid orange";
        return;
      }

      const pageText = results[0].result;

      const dummyFeatures = {
        URLLength: pageText.length,
        DomainLength: 12,
        IsDomainIP: 0,
        URLSimilarityIndex: 0.5,
        CharContinuationRate: 0.2,
        TLDLegitimateProb: 0.5,
        URLCharProb: 0.5,
        TLDLength: 3,
        NoOfSubDomain: 1,
        HasObfuscation: 0,
        NoOfObfuscatedChar: 0,
        ObfuscationRatio: 0,
        NoOfLettersInURL: 10,
        LetterRatioInURL: 0.4,
        NoOfDegitsInURL: 2,
        DegitRatioInURL: 0.1,
        NoOfEqualsInURL: 0,
        NoOfQMarkInURL: 1,
        NoOfAmpersandInURL: 0,
        NoOfOtherSpecialCharsInURL: 0,
        SpacialCharRatioInURL: 0.1,
        IsHTTPS: url.startsWith("https") ? 1 : 0,
        LineOfCode: 150,
        LargestLineLength: 80,
        HasTitle: 1,
        DomainTitleMatchScore: 0.5,
        URLTitleMatchScore: 0.5,
        HasFavicon: 1,
        IsResponsive: 1,
        NoOfURLRedirect: 0,
        NoOfSelfRedirect: 0,
        HasDescription: 1,
        NoOfPopup: 0,
        NoOfiFrame: 0,
        HasExternalFormSubmit: 0,
        HasSocialNet: 0,
        HasSubmitButton: 1,
        HasHiddenFields: 0,
        HasPasswordField: 0,
        Bank: 0,
        Pay: 0,
        Crypto: 0,
        HasCopyrightInfo: 1,
        NoOfImage: 2,
        NoOfCSS: 1,
        NoOfJS: 1,
        NoOfSelfRef: 3,
        NoOfEmptyRef: 0,
        NoOfExternalRef: 2
      };

      try {
        const response = await fetch("http://127.0.0.1:5000/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: pageText, features: dummyFeatures })
        });

        const data = await response.json();
        const isScam = data.prediction === "Phishing";

        if (isScam) {
          chrome.tabs.sendMessage(tab.id, {
            type: "scan_result",
            label: "Phishing",
            message: "⚠️ Scam content found on this page!"
          });
        }

        resultMsg.textContent = isScam
          ? "⚠️ Warning: Potential scam content detected!"
          : "✅ This page looks clean.";
        resultMsg.style.borderLeft = isScam ? "5px solid red" : "5px solid green";
      } catch (err) {
        resultMsg.textContent = "❌ Error contacting the server.";
        console.error("Fetch error:", err);
      }
    });
  });
  // chrome.storage.local.get(["adCount"], (result) => {
  //   document.getElementById("ad-count").textContent = result.adCount || "0";
  // });
}
// document.getElementById("cookieToggle").addEventListener("change", function () {
//   chrome.storage.local.set({ cookieProtection: this.checked });
// });
// document.getElementById("enableCookiesControl").addEventListener("click", () => {
//   chrome.runtime.sendMessage({ action: "enable_cookie_control" });
// });
// chrome.storage.local.get("blockedCookiesCount", (data) => {
//   document.getElementById("cookieCount").textContent =
//     "🍪 Blocked 3rd-party cookies: " + (data.blockedCookiesCount || 0);
// });

chrome.permissions.request({
  permissions: ["cookies"],
  origins: ["<all_urls>"]
}, function (granted) {
  if (granted) {
    console.log("Permission granted to access cookies.");
  } else {
    console.warn("Permission denied for cookie access.");
  }
});
chrome.storage.local.get("cookieConsent", function(result) {
  if (!result.cookieConsent) {
    alert("ScamSniper wants to access and control cookies to enhance your privacy.");
    chrome.storage.local.set({ cookieConsent: true });
  }
});
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "ads_blocked") {
    console.log(`Blocked ${message.count} ads on ${message.hostname}`);
    // You can store or display this info as needed
  }
});
function testNotification() {
  chrome.runtime.sendMessage({type: "testNotification"});
}
function toggleCookieControl(e) {
  chrome.runtime.sendMessage({
    type: "enable_cookie_control",
    enabled: e.target.checked
  });
}
// // In popup.js
// document.getElementById('testNotification').addEventListener('click', () => {
//   chrome.runtime.sendMessage({type: "testNotification"}, (response) => {
//     console.log("Notification test response:", response);
//   });
// });