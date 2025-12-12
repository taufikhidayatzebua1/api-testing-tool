// ==================== PROXY MODE MANAGEMENT ====================
// Handle switching between Browser Mode and Proxy Mode (CORS bypass)
// Using PHP proxy - works on any shared hosting!

const PROXY_CONFIG = {
  enabled: false,
  serverUrl: window.location.origin + "/api-testing/proxy.php", // Auto-detect current domain
  customUrl: null, // Custom proxy URL (for cross-domain hosting)
  checkInterval: null,
  isServerRunning: false,
};

// Initialize proxy mode
function initProxyMode() {
  // Load saved custom proxy URL
  const savedProxyUrl = localStorage.getItem("customProxyUrl");
  if (savedProxyUrl) {
    PROXY_CONFIG.customUrl = savedProxyUrl;
    PROXY_CONFIG.serverUrl = savedProxyUrl;
    console.log("🔗 Using custom proxy URL:", savedProxyUrl);
  }

  // Load saved preference
  const savedMode = localStorage.getItem("apiProxyMode");
  if (savedMode === "proxy") {
    PROXY_CONFIG.enabled = true;
    updateProxyUI(true);
  }

  // Add event listeners
  document
    .getElementById("proxyModeToggle")
    .addEventListener("change", handleProxyToggle);
  document
    .getElementById("checkProxyBtn")
    .addEventListener("click", checkProxyServer);
  document
    .getElementById("proxySettingsBtn")
    .addEventListener("click", showProxySettings);

  // Initial server check
  checkProxyServer();

  // Periodic server check - only when proxy mode is NOT enabled
  // When enabled, we trust it's working unless a request fails
  setInterval(() => {
    if (!PROXY_CONFIG.enabled) {
      checkProxyServer();
    }
  }, 10000); // Check every 10 seconds when disabled
}

// Handle proxy mode toggle
function handleProxyToggle(e) {
  const isEnabled = e.target.checked;

  if (isEnabled && !PROXY_CONFIG.isServerRunning) {
    // Show warning if server is not running
    alert(
      "⚠️ Proxy server is not running!\n\nPlease click ⚙️ Settings to configure your proxy URL, or start the PHP proxy server first."
    );
    e.target.checked = false;
    return;
  }

  PROXY_CONFIG.enabled = isEnabled;
  localStorage.setItem("apiProxyMode", isEnabled ? "proxy" : "browser");
  updateProxyUI(isEnabled);

  // Show notification
  showNotification(
    isEnabled
      ? "🚀 Proxy Mode Enabled - CORS bypassed!"
      : "🌐 Browser Mode Enabled - CORS applies"
  );
}

// Check if proxy server is running
async function checkProxyServer() {
  const statusIndicator = document.getElementById("proxyServerStatus");
  const toggle = document.getElementById("proxyModeToggle");

  try {
    // Simple health check without forwarding to external API
    const response = await fetch(PROXY_CONFIG.serverUrl, {
      method: "GET",
      signal: AbortSignal.timeout(3000),
    });

    if (response.ok) {
      PROXY_CONFIG.isServerRunning = true;
      statusIndicator.className = "proxy-status online";
      statusIndicator.innerHTML = '<span class="status-dot"></span>Online';
      toggle.disabled = false;
    } else {
      throw new Error("Server returned non-200 status");
    }
  } catch (error) {
    PROXY_CONFIG.isServerRunning = false;
    statusIndicator.className = "proxy-status offline";
    statusIndicator.innerHTML = '<span class="status-dot"></span>Offline';

    // Disable toggle and reset to browser mode if server goes offline
    if (PROXY_CONFIG.enabled) {
      toggle.checked = false;
      PROXY_CONFIG.enabled = false;
      updateProxyUI(false);
      showNotification(
        "⚠️ Proxy server offline - switched to Browser Mode",
        "warning"
      );
    }
    toggle.disabled = true;
  }
}

// Update UI based on proxy mode
function updateProxyUI(isProxyMode) {
  const modeIndicator = document.getElementById("currentModeIndicator");
  const toggle = document.getElementById("proxyModeToggle");

  toggle.checked = isProxyMode;

  if (isProxyMode) {
    modeIndicator.className = "mode-indicator proxy-mode";
    modeIndicator.innerHTML = `
      <span class="mode-icon">🚀</span>
      <span class="mode-text">Proxy Mode</span>
      <span class="mode-description">CORS Bypassed</span>
    `;
  } else {
    modeIndicator.className = "mode-indicator browser-mode";
    modeIndicator.innerHTML = `
      <span class="mode-icon">🌐</span>
      <span class="mode-text">Browser Mode</span>
      <span class="mode-description">CORS Protected</span>
    `;
  }
}

// Show proxy settings
function showProxySettings() {
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.id = "proxySettingsModal"; // Add unique ID
  modal.style.display = "flex";
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3>⚙️ Proxy Settings</h3>
        <span class="close-modal" onclick="closeProxySettingsModal()">&times;</span>
      </div>
      <div class="modal-body">
        <div class="proxy-settings-content">
          <h4>🌐 Current Proxy Configuration</h4>
          <div class="info-box" style="margin-bottom: 20px;">
            <strong>Active URL:</strong>
            <p style="color: #10b981; font-weight: bold; margin: 8px 0;">
              ${PROXY_CONFIG.serverUrl}
            </p>
            <p style="font-size: 12px; color: #666; margin: 0;">
              ${
                PROXY_CONFIG.customUrl
                  ? "✅ Custom URL (manually configured)"
                  : "🔄 Auto-detect (same domain)"
              }
            </p>
          </div>

          <h4>🔧 Change Proxy URL</h4>
          <div style="margin-top: 15px;">
            <label style="display: block; font-weight: bold; margin-bottom: 8px;">
              Custom Proxy URL:
            </label>
            <input 
              type="text" 
              id="customProxyUrlSettings" 
              placeholder="https://your-server.com/path/to/proxy.php"
              value="${PROXY_CONFIG.customUrl || ""}"
              style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; margin-bottom: 10px;"
            />
            <p style="font-size: 12px; color: #666; margin: 0 0 15px 0;">
              💡 Leave empty to auto-detect (same domain as this page)
            </p>
            
            <div style="display: flex; gap: 10px;">
              <button 
                onclick="saveCustomProxyUrlFromSettings()" 
                style="flex: 1; padding: 10px 20px; background: #10b981; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;"
              >
                💾 Save & Check
              </button>
              <button 
                onclick="resetProxyUrlFromSettings()" 
                style="flex: 1; padding: 10px 20px; background: #ef4444; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;"
              >
                🔄 Reset to Auto
              </button>
            </div>
          </div>

          <h4 style="margin-top: 25px;">🎭 Custom Origin (CORS Testing)</h4>
          <div style="margin-top: 15px;">
            <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 12px; margin-bottom: 15px; border-radius: 4px;">
              <label style="display: flex; align-items: center; cursor: pointer; font-weight: bold;">
                <input 
                  type="checkbox" 
                  id="strictCorsTestMode" 
                  ${
                    localStorage.getItem("strictCorsTestMode") === "true"
                      ? "checked"
                      : ""
                  }
                  onchange="toggleStrictCorsTestMode(this.checked)"
                  style="width: 18px; height: 18px; margin-right: 10px; cursor: pointer;"
                />
                🧪 Strict CORS Testing Mode
              </label>
              <p style="font-size: 12px; color: #1e40af; margin: 8px 0 0 28px;">
                ⚠️ When enabled, proxy will send preflight OPTIONS request and check CORS policy like a real browser. This allows you to test if backend blocks specific origins properly.
              </p>
            </div>

            <label style="display: block; font-weight: bold; margin-bottom: 8px;">
              Custom Origin Header:
            </label>
            <input 
              type="text" 
              id="customOriginSettings" 
              placeholder="http://localhost:9100 (test blocked origin)"
              value="${localStorage.getItem("customOrigin") || ""}"
              style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; margin-bottom: 5px;"
            />
            <p style="font-size: 12px; color: #666; margin: 0 0 10px 0;">
              🎯 Test if this origin is allowed by backend CORS policy
            </p>
            
            <label style="display: block; font-weight: bold; margin-bottom: 8px;">
              Custom Referer Header (optional):
            </label>
            <input 
              type="text" 
              id="customRefererSettings" 
              placeholder="https://domain2.com/page"
              value="${localStorage.getItem("customReferer") || ""}"
              style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; margin-bottom: 10px;"
            />
            <p style="font-size: 12px; color: #666; margin: 0 0 15px 0;">
              📄 Set custom referer page
            </p>

            <div style="display: flex; gap: 10px;">
              <button 
                onclick="saveCustomOriginFromSettings()" 
                style="flex: 1; padding: 10px 20px; background: #8b5cf6; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;"
              >
                💾 Save Origin
              </button>
              <button 
                onclick="clearCustomOriginFromSettings()" 
                style="flex: 1; padding: 10px 20px; background: #6b7280; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;"
              >
                🗑️ Clear
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button onclick="closeProxySettingsModal()" class="modal-btn modal-btn-cancel">
          Close
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  // Close modal when clicking outside (on backdrop) - only for THIS modal
  modal.addEventListener("click", function (e) {
    if (e.target === modal) {
      closeProxySettingsModal();
    }
  });
}

// Helper function to close proxy settings modal
function closeProxySettingsModal() {
  const modal = document.getElementById("proxySettingsModal");
  if (modal) {
    modal.remove();
  }
}

// Save custom origin from settings modal
function saveCustomOriginFromSettings() {
  const originInput = document.getElementById("customOriginSettings");
  const refererInput = document.getElementById("customRefererSettings");
  const customOrigin = originInput.value.trim();
  const customReferer = refererInput.value.trim();

  let savedItems = [];

  if (customOrigin) {
    // Validate origin format
    try {
      new URL(customOrigin);
      localStorage.setItem("customOrigin", customOrigin);
      savedItems.push("origin");
      console.log("🎭 Custom origin set:", customOrigin);
    } catch (e) {
      alert(
        "❌ Invalid origin format. Use: http://localhost:3000 or https://domain.com"
      );
      return;
    }
  } else {
    localStorage.removeItem("customOrigin");
  }

  if (customReferer) {
    localStorage.setItem("customReferer", customReferer);
    savedItems.push("referer");
    console.log("📄 Custom referer set:", customReferer);
  } else {
    localStorage.removeItem("customReferer");
  }

  // Show single notification based on what was saved
  if (savedItems.length > 0) {
    showNotification("✅ Custom " + savedItems.join(" & ") + " saved!");
  } else {
    showNotification("✅ Custom headers cleared!");
  }

  // Close modal after save
  closeProxySettingsModal();
}

// Clear custom origin from settings modal
function clearCustomOriginFromSettings() {
  localStorage.removeItem("customOrigin");
  localStorage.removeItem("customReferer");

  const originInput = document.getElementById("customOriginSettings");
  const refererInput = document.getElementById("customRefererSettings");
  if (originInput) originInput.value = "";
  if (refererInput) refererInput.value = "";

  showNotification("🗑️ Custom headers cleared");
  console.log("🗑️ Custom origin and referer cleared");

  // Close modal after clear
  closeProxySettingsModal();
}

// Toggle Strict CORS Testing Mode
function toggleStrictCorsTestMode(enabled) {
  if (enabled) {
    localStorage.setItem("strictCorsTestMode", "true");
    showNotification("🧪 Strict CORS Testing Mode ENABLED", "success");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🧪 STRICT CORS TESTING MODE: ENABLED");
    console.log("   ✓ Preflight OPTIONS request will be sent");
    console.log("   ✓ CORS policy will be checked");
    console.log("   ✓ Blocked origins will fail like in browser");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  } else {
    localStorage.setItem("strictCorsTestMode", "false");
    showNotification("🔓 Strict CORS Testing Mode DISABLED", "success");
    console.log("🔓 Strict CORS Testing Mode: DISABLED (normal proxy bypass)");
  }
}

// Save custom proxy URL from settings modal
function saveCustomProxyUrlFromSettings() {
  const input = document.getElementById("customProxyUrlSettings");
  const customUrl = input.value.trim();

  if (customUrl) {
    // Validate URL format
    try {
      new URL(customUrl);
      PROXY_CONFIG.customUrl = customUrl;
      PROXY_CONFIG.serverUrl = customUrl;
      localStorage.setItem("customProxyUrl", customUrl);
      showNotification("✅ Custom proxy URL saved!");
      console.log("🔗 Custom proxy URL set:", customUrl);

      // Re-check server
      checkProxyServer();

      // Close modal
      closeProxySettingsModal();
    } catch (e) {
      alert(
        "❌ Invalid URL format. Please enter a valid URL like:\nhttps://your-server.com/proxy.php"
      );
    }
  } else {
    alert(
      '⚠️ Please enter a proxy URL or click "Reset to Auto" to use auto-detect'
    );
  }
}

// Reset proxy URL from settings modal
function resetProxyUrlFromSettings() {
  PROXY_CONFIG.customUrl = null;
  PROXY_CONFIG.serverUrl = window.location.origin + "/api-testing/proxy.php";
  localStorage.removeItem("customProxyUrl");

  const input = document.getElementById("customProxyUrlSettings");
  if (input) {
    input.value = "";
  }

  showNotification("🔄 Reset to auto-detect!");
  console.log("🔄 Proxy URL reset to auto-detect:", PROXY_CONFIG.serverUrl);

  // Re-check server
  checkProxyServer();

  // Close modal
  closeProxySettingsModal();
}

// Save custom proxy URL
function saveCustomProxyUrl() {
  const input = document.getElementById("customProxyUrl");
  const customUrl = input.value.trim();

  if (customUrl) {
    // Validate URL format
    try {
      new URL(customUrl);
      PROXY_CONFIG.customUrl = customUrl;
      PROXY_CONFIG.serverUrl = customUrl;
      localStorage.setItem("customProxyUrl", customUrl);
      showNotification("✅ Custom proxy URL saved: " + customUrl);
      console.log("🔗 Custom proxy URL set:", customUrl);

      // Re-check server
      checkProxyServer();
    } catch (e) {
      alert(
        "❌ Invalid URL format. Please enter a valid URL like:\nhttps://your-server.com/proxy.php"
      );
    }
  } else {
    alert("⚠️ Please enter a proxy URL");
  }
}

// Reset to auto-detect proxy URL
function resetProxyUrl() {
  PROXY_CONFIG.customUrl = null;
  PROXY_CONFIG.serverUrl = window.location.origin + "/api-testing/proxy.php";
  localStorage.removeItem("customProxyUrl");

  const input = document.getElementById("customProxyUrl");
  if (input) {
    input.value = "";
  }

  showNotification("🔄 Reset to auto-detect: " + PROXY_CONFIG.serverUrl);
  console.log("🔄 Proxy URL reset to auto-detect:", PROXY_CONFIG.serverUrl);

  // Re-check server
  checkProxyServer();
}

// Helper: Copy to clipboard
function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showNotification("📋 Copied to clipboard!");
  });
}

// Helper: Show notification
function showNotification(message, type = "success") {
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === "success" ? "#10b981" : "#f59e0b"};
    color: white;
    padding: 12px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 10000;
    animation: slideIn 0.3s ease;
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Get the appropriate URL for request (with or without proxy)
function getRequestUrl(originalUrl) {
  if (PROXY_CONFIG.enabled && PROXY_CONFIG.isServerRunning) {
    // Start with proxy URL
    let proxyUrl = `${PROXY_CONFIG.serverUrl}/?url=${encodeURIComponent(
      originalUrl
    )}`;

    // Add custom origin if set
    const customOrigin = localStorage.getItem("customOrigin");
    if (customOrigin) {
      proxyUrl += `&origin=${encodeURIComponent(customOrigin)}`;
      console.log("🎭 Using custom origin:", customOrigin);
    }

    // Add custom referer if set
    const customReferer = localStorage.getItem("customReferer");
    if (customReferer) {
      proxyUrl += `&referer=${encodeURIComponent(customReferer)}`;
      console.log("📄 Using custom referer:", customReferer);
    }

    // Add strict CORS test mode if enabled
    const strictCorsMode =
      localStorage.getItem("strictCorsTestMode") === "true";
    if (strictCorsMode) {
      proxyUrl += `&strict_cors=true`;
      console.log("🧪 Strict CORS Testing Mode: ENABLED");
      console.log("   → Proxy will send preflight OPTIONS request");
      console.log("   → CORS policy will be checked like a real browser");
    }

    console.log("🚀 Proxy Mode Active");
    console.log("📍 Original URL:", originalUrl);
    console.log("🔀 Proxied URL:", proxyUrl);
    return proxyUrl;
  }
  console.log("🌐 Browser Mode - Direct request to:", originalUrl);
  return originalUrl;
}

// Check if currently using proxy mode
function isProxyMode() {
  return PROXY_CONFIG.enabled && PROXY_CONFIG.isServerRunning;
}

// Export for use in other scripts
window.ProxyMode = {
  init: initProxyMode,
  getRequestUrl: getRequestUrl,
  isEnabled: isProxyMode,
  check: checkProxyServer,
};
