// ==================== HISTORY MANAGEMENT - SPLIT VIEW ====================

let requestHistory = JSON.parse(localStorage.getItem("apiTestHistory")) || [];
let selectedHistoryIndex = null;

/**
 * Save request to history with full details
 */
function saveToHistory(requestData, responseData) {
  const historyItem = {
    // Request details
    method: requestData.method,
    url: requestData.url,
    headers: requestData.headers || [],
    body: requestData.body || null,
    authType: requestData.authType || "none",
    authData: requestData.authData || {},

    // Response details
    status: responseData.status,
    statusText: responseData.statusText,
    duration: responseData.duration,
    responseHeaders: responseData.headers || {},
    responseBody: responseData.body || null,

    // Metadata
    timestamp: new Date().toISOString(),
    timestampDisplay: new Date().toLocaleString(),
  };

  requestHistory.unshift(historyItem);

  // Keep only last 50 items
  if (requestHistory.length > 50) {
    requestHistory = requestHistory.slice(0, 50);
  }

  localStorage.setItem("apiTestHistory", JSON.stringify(requestHistory));
  loadHistory();

  // Auto-select the newly added item
  selectHistoryItem(0);
}

/**
 * Load history list (master view)
 */
function loadHistory() {
  const historyList = document.getElementById("historyList");
  const historyCount = document.querySelector(".history-count");

  if (requestHistory.length === 0) {
    historyList.innerHTML =
      '<p style="text-align: center; color: var(--text-tertiary); padding: 40px 20px;">No history yet<br><small>Send a request to see it here</small></p>';
    historyCount.textContent = "0 requests";
    hideHistoryDetail();
    return;
  }

  historyCount.textContent = `${requestHistory.length} request${
    requestHistory.length > 1 ? "s" : ""
  }`;

  historyList.innerHTML = requestHistory
    .map(
      (item, index) => `
        <div class="history-item ${
          selectedHistoryIndex === index ? "active" : ""
        }" onclick="selectHistoryItem(${index})">
            <div>
                <span class="history-item-method">${item.method}</span>
                <span class="history-item-url">${item.url}</span>
            </div>
            <div class="history-item-time">
                ${item.timestampDisplay}
            </div>
            <div class="history-item-time">
                <span style="color: ${getStatusColor(item.status)}">${
        item.status
      } ${item.statusText}</span>
                • ${item.duration}ms
            </div>
        </div>
    `
    )
    .join("");
}

/**
 * Select history item and show details
 */
function selectHistoryItem(index) {
  selectedHistoryIndex = index;
  const item = requestHistory[index];

  // Update active state in list
  document.querySelectorAll(".history-item").forEach((el, i) => {
    el.classList.toggle("active", i === index);
  });

  // Show detail view
  showHistoryDetail(item);
}

/**
 * Show history detail (detail view)
 */
function showHistoryDetail(item) {
  // Hide empty state, show content
  document.getElementById("historyDetailEmpty").style.display = "none";
  document.getElementById("historyDetailContent").style.display = "flex";

  // Update detail header
  document.getElementById("detailMethod").textContent = item.method;
  document.getElementById("detailUrl").textContent = item.url;

  // Request Tab
  updateRequestTab(item);

  // Response Tab
  updateResponseTab(item);

  // Switch to Request tab by default
  switchHistoryTab("request");
}

/**
 * Update Request Tab
 */
function updateRequestTab(item) {
  // URL
  document.getElementById("detailRequestUrl").textContent = item.url;

  // Headers
  const headersTable = document
    .getElementById("detailRequestHeaders")
    .querySelector("tbody");
  if (item.headers && item.headers.length > 0) {
    headersTable.innerHTML = item.headers
      .map(
        (h) => `
        <tr>
          <td><strong>${escapeHtml(h.key)}</strong></td>
          <td>${escapeHtml(h.value)}</td>
        </tr>
      `
      )
      .join("");
  } else {
    headersTable.innerHTML =
      '<tr><td colspan="2" style="text-align: center; color: var(--text-tertiary);">No headers</td></tr>';
  }

  // Body
  const bodySection = document.getElementById("detailBodySection");
  if (item.body && item.body.trim()) {
    bodySection.style.display = "block";
    const bodyElement = document.getElementById("detailRequestBody");
    try {
      // Try to format JSON
      const parsed = JSON.parse(item.body);
      bodyElement.textContent = JSON.stringify(parsed, null, 2);
    } catch {
      bodyElement.textContent = item.body;
    }
  } else {
    bodySection.style.display = "none";
  }

  // Authentication
  const authElement = document.getElementById("detailAuth");
  if (item.authType && item.authType !== "none") {
    authElement.textContent = `${item.authType.toUpperCase()}`;
  } else {
    authElement.textContent = "None";
  }
}

/**
 * Update Response Tab
 */
function updateResponseTab(item) {
  // Status
  const statusCode = document.getElementById("detailStatusCode");
  if (!statusCode) return;

  statusCode.textContent = item.status;
  statusCode.style.background = getStatusColor(item.status);

  const statusTextEl = document.getElementById("detailStatusText");
  const responseTimeEl = document.getElementById("detailResponseTime");

  if (statusTextEl) statusTextEl.textContent = item.statusText;
  if (responseTimeEl) responseTimeEl.textContent = `${item.duration}ms`;

  // Response Headers
  const respHeadersTable = document
    .getElementById("detailResponseHeaders")
    ?.querySelector("tbody");

  if (!respHeadersTable) return;

  const headers = item.responseHeaders;

  if (headers && Object.keys(headers).length > 0) {
    respHeadersTable.innerHTML = Object.entries(headers)
      .map(
        ([key, value]) => `
        <tr>
          <td><strong>${escapeHtml(key)}</strong></td>
          <td>${escapeHtml(value)}</td>
        </tr>
      `
      )
      .join("");
  } else {
    respHeadersTable.innerHTML =
      '<tr><td colspan="2" style="text-align: center; color: var(--text-tertiary);">No headers</td></tr>';
  }

  // Response Body
  const respBody = document.getElementById("detailResponseBody");
  if (!respBody) return;

  if (item.responseBody) {
    try {
      const parsed = JSON.parse(item.responseBody);
      respBody.textContent = JSON.stringify(parsed, null, 2);
    } catch (e) {
      respBody.textContent = item.responseBody;
    }
  } else {
    respBody.textContent = "No response body";
  }
}

/**
 * Hide history detail
 */
function hideHistoryDetail() {
  document.getElementById("historyDetailEmpty").style.display = "flex";
  document.getElementById("historyDetailContent").style.display = "none";
  selectedHistoryIndex = null;
}

/**
 * Switch between Request/Response tabs
 */
function switchHistoryTab(tabName) {
  // Update tab buttons
  document.querySelectorAll(".history-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === tabName);
  });

  // Update tab panes
  document
    .getElementById("requestTabPane")
    ?.classList.toggle("active", tabName === "request");
  document
    .getElementById("responseTabPane")
    ?.classList.toggle("active", tabName === "response");
}

/**
 * Load history item into editor
 */
function loadHistoryToEditor() {
  if (selectedHistoryIndex === null) return;

  const item = requestHistory[selectedHistoryIndex];

  // Load method and URL
  document.getElementById("method").value = item.method;
  document.getElementById("url").value = item.url;

  // Load headers
  const headersTable = document
    .getElementById("headersTable")
    .querySelector("tbody");
  headersTable.innerHTML = "";
  if (item.headers && item.headers.length > 0) {
    item.headers.forEach((header) => {
      addTableRow("headersTable", header.key, header.value);
    });
  }

  // Load body
  if (item.body) {
    document.getElementById("bodyContent").value = item.body;
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Show feedback
  showNotification("✅ Request loaded to editor!");
}

/**
 * Delete history item
 */
function deleteHistoryItem() {
  if (selectedHistoryIndex === null) return;

  if (confirm("Delete this request from history?")) {
    requestHistory.splice(selectedHistoryIndex, 1);
    localStorage.setItem("apiTestHistory", JSON.stringify(requestHistory));

    selectedHistoryIndex = null;
    loadHistory();
    hideHistoryDetail();

    showNotification("🗑️ Request deleted from history");
  }
}

/**
 * Clear all history
 */
function clearHistory() {
  if (confirm("Clear all history? This cannot be undone.")) {
    requestHistory = [];
    localStorage.removeItem("apiTestHistory");
    selectedHistoryIndex = null;
    loadHistory();
    hideHistoryDetail();
    showNotification("🗑️ History cleared");
  }
}

/**
 * Search history
 */
function searchHistory(searchTerm) {
  const term = searchTerm.toLowerCase();
  const items = document.querySelectorAll(".history-item");

  items.forEach((item) => {
    const text = item.textContent.toLowerCase();
    item.style.display = text.includes(term) ? "block" : "none";
  });
}

/**
 * Get status color based on status code
 */
function getStatusColor(status) {
  if (status >= 200 && status < 300) return "var(--success-color)";
  if (status >= 300 && status < 400) return "var(--info-color)";
  if (status >= 400 && status < 500) return "var(--warning-color)";
  if (status >= 500) return "var(--error-color)";
  return "var(--text-tertiary)";
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Show notification
 */
function showNotification(message) {
  const notification = document.createElement("div");
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--btn-bg);
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    z-index: 10000;
    animation: slideInRight 0.3s ease;
  `;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform = "translateX(100px)";
    setTimeout(() => notification.remove(), 300);
  }, 2500);
}

// Initialize event listeners
document.addEventListener("DOMContentLoaded", () => {
  // Tab switching
  document.querySelectorAll(".history-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      switchHistoryTab(tab.dataset.tab);
    });
  });

  // Detail actions
  document
    .getElementById("detailReloadBtn")
    ?.addEventListener("click", loadHistoryToEditor);
  document
    .getElementById("detailDeleteBtn")
    ?.addEventListener("click", deleteHistoryItem);

  // Search
  document.getElementById("historySearch")?.addEventListener("input", (e) => {
    searchHistory(e.target.value);
  });

  // Clear history button
  document
    .getElementById("clearHistoryBtn")
    ?.addEventListener("click", clearHistory);
});
