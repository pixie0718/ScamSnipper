// function scanLinksForScam() {
//     if (!document.body || document.body.innerText.trim() === "") {
//   chrome.runtime.sendMessage({
//     type: "notify",
//     message: "❗ This page failed to load or has no content to scan."
//   });
//   return;
// }
//   const links = Array.from(document.querySelectorAll('a'))
//     .map(link => link.href)
//     .filter(href => href.startsWith('http'));

//   if (links.length === 0) {
//     console.log("No links found on this page.");
//     chrome.runtime.sendMessage({
//       type: "notify",
//       status: "Legitimate",
//       message: "✅ This page contains no suspicious links."
//     });
//     return;
//   }

//   console.log(`Scanning ${links.length} links for scam detection...`);

//   let scamFound = false;
//   let scannedCount = 0;

//   links.forEach((link) => {
//     fetch("http://127.0.0.1:5000/predict", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({ text: link })
//     })
//     .then(res => res.json())
//     .then(data => {
//       scannedCount++;
//       if (data && data.prediction === "Phishing") {
//         console.warn("⚠️ Scam link detected:", link);
//         if (!scamFound) {
//           scamFound = true;
//           showScamBanner(`⚠️ This page contains suspicious links!`);
//           chrome.runtime.sendMessage({
//             type: "notify",
//             status: "Phishing",
//             message: "⚠️ Scam link detected on this page!"
//           });
//         }
//       }

//       // If all links scanned and no scam found
//       if (scannedCount === links.length && !scamFound) {
//         console.log("✅ All links look clean.");
//         chrome.runtime.sendMessage({
//           type: "notify",
//           status: "Legitimate",
//           message: "✅ All links on this page look safe."
//         });
//       }
    

//     })
//     .catch(err => {
//       scannedCount++;
//       console.error(`❌ Error scanning link ${link}:`, err);
//       if (scannedCount === links.length && !scamFound) {
//         chrome.runtime.sendMessage({
//           type: "notify",
//           status: "Legitimate",
//           message: "✅ All scanned links appear clean (some errors ignored)."
//         });
//       }
//     });
//   });
// }

// function removeAdElements() {
//   const selectors = [
//     'iframe[src*="ads"]',
//     '[class*="ad"]',
//     '[id*="ad"]',
//     '.sponsored',
//     '.adsbygoogle',
//     '.ad-banner',
//     'script[src*="doubleclick"]'
//   ];
//   selectors.forEach(selector => {
//     document.querySelectorAll(selector).forEach(el => el.remove());
//   });
//   console.log("🧹 Inline ads cleaned from DOM");
// }


function removeAdElements() {
  const selectors = [
    'iframe[src*="ads"]',
    '.sponsored',
    '.adsbygoogle',
    '#ad_banner',   
    '.ad-banner',
    'script[src*="doubleclick"]',
    'iframe[src*="doubleclick"]',
    '.ad-slot-header',
    '.ad-slot-header_wrapper',
    '.adSlotHeaderContainer',
    '.header_container',
    '.container_ribbon',
  ];
  selectors.forEach(selector => {
    document.querySelectorAll(selector).forEach(el => {
      // Remove the element
      el.remove();
      // Try to remove parent if it is a direct wrapper and now empty or very tall
      const parent = el.parentElement;
      if (parent && (parent.childElementCount === 0 || parent.offsetHeight > 100)) {
        parent.remove();
      }
    });
  });
  // Extra: Remove first large empty div at top of body (common ad placeholder)
  const firstDiv = document.body.querySelector('div');
  if (firstDiv && firstDiv.offsetHeight > 100 && firstDiv.childElementCount === 0) {
    firstDiv.remove();
  }
}

const currentAdCount = removeAdElements();

chrome.runtime.sendMessage({
  type: "adCountUpdate",
  count: currentAdCount
});

chrome.storage.local.set({ adCount: currentAdCount });
const analyzedLinks = new Set(); 
function scanJobPost(text) {
  fetch("http://127.0.0.1:5000/scan-job", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  })
  .then(res => res.json())
  .then(data => {
    console.log("📩 Job scan response:", data);
    if (data.result === "Fake") {
      showScamBanner("⚠️ Warning: This job post may be fake!");
      chrome.runtime.sendMessage({
        type: "notify",
        status: "Phishing",
        message: "⚠️ Fake job scam detected!"
      });
    } else {
      console.log("✅ Job looks safe.");
    }
  })
  .catch(err => {
    console.error("❌ Job scan error:", err);
  });
}
let alreadyNotified = new Set();

function notifyOnce(link, label) {
  if (bannerState.visible) return;
  if (alreadyNotified.has(link)) {
    console.log('[ScamSniper] Notification already shown for link:', link);
    return;
  }
  alreadyNotified.add(link);
  console.log('[ScamSniper] SPAM LINK DETECTED:', link); // Log the spam link
  chrome.runtime.sendMessage({
    type: "notify",
    status: label,
    message: `⚠️ Scam link detected dynamically: ${link}`
  });
  showScamBanner(`⚠️ Suspicious link found: ${link}`);
}
function analyzeLink(link) {
  if (link.match(/\.(jpg|jpeg|png|svg|gif|pdf|mp4|mp3|css|js|zip|woff|ttf)$/i)) return;
  if (analyzedLinks.has(link)) return;
  analyzedLinks.add(link);
  console.log('[ScamSniper] Analyzing link:', link);
  const dummyFeatures = {
    URLLength: link.length,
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
    IsHTTPS: link.startsWith("https") ? 1 : 0,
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
  fetch("http://127.0.0.1:5000/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: link, features: dummyFeatures })
  })
    .then(res => res.json())
    .then(data => {
      console.log("📦 Prediction response for", link, ":", data);
      if (data && data.final_label === "Phishing") {
        console.log('[ScamSniper] PHISHING DETECTED for link:', link);
        notifyOnce(link, "Phishing");
      } else {
        console.log('[ScamSniper] Link is safe:', link);
      }
    })
    .catch(err => {
      console.error("❌ Error during link analysis for", link, ":", err);
    });
}
function scanExistingLinks() {
  const links = document.querySelectorAll("a[href^='http']");
  console.log('[ScamSniper] Found', links.length, 'links to scan');
  links.forEach(link => analyzeLink(link.href));
}

function monitorDOMChanges() {
  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      const addedLinks = Array.from(mutation.addedNodes)
        .filter(node => node.nodeType === 1) // element node
        .flatMap(node => Array.from(node.querySelectorAll?.("a[href^='http']") || []));

      addedLinks.forEach(link => {
        analyzeLink(link.href);
      });
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  console.log("👀 MutationObserver started for dynamic link detection.");
}
// let scamBannerShown = false;

// Banner System

const bannerState = {
  visible: false,
  current: null
};

function showScamBanner(message = "ScamSniper is active") {
  // Remove any existing banner
  if (bannerState.current) {
    bannerState.current.remove();
  }
  bannerState.visible = true;

  // Create banner element
  const banner = document.createElement('div');
  banner.className = 'scam-sniper-banner';
  banner.textContent = message;
  Object.assign(banner.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    padding: '18px',
    background: 'linear-gradient(90deg, #ff4d4d 60%, #ffb347 100%)',
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: '18px',
    zIndex: '99999',
    boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
    opacity: '1',
    transition: 'opacity 0.7s',
    pointerEvents: 'none',
  });
  document.body.appendChild(banner);
  bannerState.current = banner;

  // Auto-hide banner after 3 seconds with fade-out
  setTimeout(() => {
    banner.style.opacity = '0';
    setTimeout(() => {
      banner.remove();
      bannerState.visible = false;
      bannerState.current = null;
    }, 700);
  }, 3000);
}

// Message Handling
chrome.runtime.onMessage.addListener((request) => {
  if (request.type === "scan_result") {
    showScamBanner(request.message);
  }
   return true; 
   
});


chrome.runtime.onMessage.addListener((request) => {
  if (request.type === "scan_result" && request.label === "Phishing") {
    showScamBanner(request.message);
  }
  if (request.type === "redirect_notice") {
    const banner = document.createElement("div");
    banner.innerText = `⚠️ Redirect from suspicious URL blocked: ${request.originalUrl}`;
    Object.assign(banner.style, {
      position: "fixed",
      top: "0",
      left: "0",
      width: "100%",
      padding: "15px",
      backgroundColor: "#4CAF50",
      color: "#fff",
      fontWeight: "bold",
      textAlign: "center",
      fontFamily: "Arial, sans-serif",
      zIndex: "9999",
      boxShadow: "0 2px 10px rgba(0,0,0,0.2)"
    });
    document.body.prepend(banner);
     setTimeout(() => {
    banner.remove();
    // scamBannerShown = false;
  }, 100);
  }
  
  
});
if (
  window.location.href.includes("naukri") ||
  document.body.innerText.toLowerCase().includes("apply now") ||
  document.body.innerText.toLowerCase().includes("job description")
) {
  const jobText = document.body.innerText;
  console.log("🕵️ Detected possible job post. Scanning...");
  scanJobPost(jobText);
}
// Block window.location redirects (safer approach)
try {
  const originalLocation = window.location;
  Object.defineProperty(window, 'location', {
    get: () => originalLocation,
    set: () => {
      console.warn('ScamSniper blocked a location redirect attempt');
      return originalLocation;
    }
  });
} catch (e) {
  console.warn('Could not redefine location property:', e);
}

// Block common redirect functions
const blockedFunctions = ['replace', 'assign', 'reload'];
blockedFunctions.forEach(func => {
  try {
    window.location[func] = () => {
      console.warn(`ScamSniper blocked a redirection attempt using location.${func}`);
    };
  } catch (e) {
    console.warn(`Could not block location.${func}:`, e);
  }
});

// Intercept setTimeout redirection tricks
const originalSetTimeout = window.setTimeout;
window.setTimeout = function(callback, delay) {
  if (typeof callback === 'string' && callback.includes('location')) {
    console.warn("ScamSniper blocked a redirection via setTimeout");
    return;
  }
  return originalSetTimeout(callback, delay);
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "getAdCount") {
    chrome.storage.local.get(["currentAdCount"], (result) => {
      sendResponse({ count: result.currentAdCount || 0 });
    });
    return true; // Required to use sendResponse asynchronously
  }
});
window.open = function() {
  console.warn("ScamSniper blocked a popup redirection.");
  return null;
};

// Remove ad elements immediately on script load
removeAdElements();

// Set up MutationObserver to remove ads dynamically
const adObserver = new MutationObserver(() => {
  removeAdElements();
});
adObserver.observe(document.body, { childList: true, subtree: true });

// Inject CSS to instantly hide ad elements and prevent white gaps
(function injectAdBlockCSS() {
  const style = document.createElement('style');
  style.textContent = `
    iframe[src*="ads"],
    .sponsored,
    .adsbygoogle,
    #ad_banner,
    .ad-banner,
    script[src*="doubleclick"],
    iframe[src*="doubleclick"],
    .ad-slot-header,
    .ad-slot-header_wrapper,
    .adSlotHeaderContainer,
    .header_container,
    .container_ribbon {
      display: none !important;
      height: 0 !important;
      min-height: 0 !important;
      max-height: 0 !important;
      padding: 0 !important;
      margin: 0 !important;
      border: none !important;
      background: none !important;
    }
  `;
  document.head.appendChild(style);
})();

function main() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initExtension);
  } else {
    initExtension();
  }
}

function initExtension() {
  if (window.scamSniperInitialized) return;
  window.scamSniperInitialized = true;
  
  console.log('ScamSniper initialized');
  showScamBanner("ScamSniper is protecting this page");
  scanExistingLinks();
  removeAdElements();
  monitorDOMChanges();
  
  new MutationObserver(() => {
    removeAdElements();
    scanExistingLinks(); // Also scan for new links in dynamic content
  }).observe(document.body, { childList: true, subtree: true });
}

main();
// function initExtension() {
//   console.log('Initializing ScamSniper content script');
  
//   // Only initialize once
//   if (window.scamSniperInitialized) return;
//   window.scamSniperInitialized = true;

//   // Wait for DOM to be interactive
//   if (document.readyState === 'loading') {
//     document.addEventListener('DOMContentLoaded', () => {
//       scanExistingLinks();
//       removeAdElements();
//     });
//   } else {
//     scanExistingLinks();
//     removeAdElements();
//   }

//   monitorDOMChanges();
  
//   // Initialize ad observer
//   const adObserver = new MutationObserver(() => {
//     removeAdElements();
//   });
//   adObserver.observe(document.body, { childList: true, subtree: true });
// }

// // Call initialization
// initExtension();
// scanExistingLinks();
// showScamBanner();
// removeAdElements();
// const adObserver = new MutationObserver(() => removeAdElements());
// adObserver.observe(document.body, { childList: true, subtree: true });


