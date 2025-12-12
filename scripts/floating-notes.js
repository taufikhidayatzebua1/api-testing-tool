// ==================== FLOATING NOTES ====================

/**
 * Floating Notes Feature
 * - Draggable floating button
 * - Auto-save to localStorage
 * - Copy from response
 */

let notesPanel = null;
let notesTextarea = null;
let notesButton = null;
let saveTimeout = null;
let hasUnsavedChanges = false;
let isDragging = false;
let dragOffset = { x: 0, y: 0 };
let currentCorner = "bottom-right"; // Default corner

// Storage key
const NOTES_STORAGE_KEY = "api_tester_notes";
const NOTES_POSITION_KEY = "api_tester_notes_corner"; // Changed to store corner instead of pixels

// Corner positions (gap from edges)
const CORNER_GAP = 30;
const CORNER_GAP_MOBILE = 20;

/**
 * Initialize floating notes
 */
function initializeFloatingNotes() {
  notesButton = document.getElementById("floatingNotesBtn");
  notesPanel = document.getElementById("notesPanel");
  notesTextarea = document.getElementById("notesTextarea");

  // Load saved notes
  loadNotes();

  // Load saved position
  loadButtonPosition();

  // Toggle panel
  notesButton.addEventListener("click", (e) => {
    if (!isDragging) {
      toggleNotesPanel();
    }
  });

  // Dragging functionality
  notesButton.addEventListener("mousedown", startDrag);
  document.addEventListener("mousemove", drag);
  document.addEventListener("mouseup", stopDrag);

  // Touch support for mobile
  notesButton.addEventListener("touchstart", startDragTouch);
  document.addEventListener("touchmove", dragTouch);
  document.addEventListener("touchend", stopDrag);

  // Reposition on window resize (keep in corner)
  window.addEventListener("resize", () => {
    positionButtonAtCorner(currentCorner);
  });

  // Auto-save on input (debounced 3 seconds)
  notesTextarea.addEventListener("input", handleNotesInput);

  // Save on blur (when user leaves textarea) - HYBRID APPROACH
  notesTextarea.addEventListener("blur", handleNotesBlur);

  // Save before window close/reload
  window.addEventListener("beforeunload", handleBeforeUnload);

  // Close panel when clicking outside
  document.addEventListener("click", (e) => {
    if (
      !notesPanel.contains(e.target) &&
      !notesButton.contains(e.target) &&
      notesPanel.classList.contains("active")
    ) {
      toggleNotesPanel();
    }
  });

  // Quick action buttons
  document
    .getElementById("clearNotesBtn")
    .addEventListener("click", clearNotes);
  document
    .getElementById("copyNotesBtn")
    .addEventListener("click", copyNotesToClipboard);
  document
    .getElementById("downloadNotesBtn")
    .addEventListener("click", downloadNotes);

  // Update character count
  updateCharCount();
}

/**
 * Toggle notes panel
 */
function toggleNotesPanel() {
  notesPanel.classList.toggle("active");
  if (notesPanel.classList.contains("active")) {
    notesTextarea.focus();
  }
}

/**
 * Load notes from localStorage
 */
function loadNotes() {
  const savedNotes = localStorage.getItem(NOTES_STORAGE_KEY);
  if (savedNotes) {
    notesTextarea.value = savedNotes;
    updateCharCount();
  }
}

/**
 * Save notes to localStorage
 * @param {string} saveType - Type of save: 'manual', 'auto', 'blur', or 'beforeunload'
 */
function saveNotes(saveType = "manual") {
  const notes = notesTextarea.value;
  localStorage.setItem(NOTES_STORAGE_KEY, notes);
  hasUnsavedChanges = false;

  // Show appropriate save status
  if (saveType === "blur") {
    showSaveStatus("saved", "Saved on blur");
  } else if (saveType === "auto") {
    showSaveStatus("saved", "Auto-saved");
  } else if (saveType === "beforeunload") {
    showSaveStatus("saved", "Saved before close");
  } else {
    showSaveStatus("saved", "Saved");
  }
}

/**
 * Handle notes input with debounced auto-save (3 seconds)
 * HYBRID APPROACH: Save will also trigger on blur
 */
function handleNotesInput() {
  hasUnsavedChanges = true;
  showSaveStatus("typing");
  updateCharCount();

  // Clear existing timeout
  if (saveTimeout) {
    clearTimeout(saveTimeout);
  }

  // Auto-save after 3000ms (3 seconds) of no typing
  // This is a backup in case user doesn't unfocus
  saveTimeout = setTimeout(() => {
    saveNotes("auto");
  }, 3000);
}

/**
 * Handle blur event - save when user leaves textarea
 * HYBRID APPROACH: Primary save trigger
 */
function handleNotesBlur() {
  if (hasUnsavedChanges) {
    // Clear the debounced timeout since we're saving now
    if (saveTimeout) {
      clearTimeout(saveTimeout);
    }
    saveNotes("blur");
  }
}

/**
 * Handle before unload - save before window closes
 * HYBRID APPROACH: Safety save
 */
function handleBeforeUnload() {
  if (hasUnsavedChanges) {
    saveNotes("beforeunload");
  }
}

/**
 * Show save status
 * @param {string} status - Status type: 'typing', 'saving', or 'saved'
 * @param {string} customText - Optional custom text to display
 */
function showSaveStatus(status, customText = null) {
  const statusEl = document.getElementById("notesStatus");
  const iconEl = document.querySelector(".notes-status-icon");

  if (status === "typing") {
    statusEl.textContent = customText || "Typing...";
    statusEl.className = "notes-status typing";
    iconEl.textContent = "✏️";
  } else if (status === "saving") {
    statusEl.textContent = customText || "Saving...";
    statusEl.className = "notes-status saving";
    iconEl.textContent = "⏳";
  } else if (status === "saved") {
    statusEl.textContent = customText || "Saved";
    statusEl.className = "notes-status saved";
    iconEl.textContent = "✓";
  }
}

/**
 * Update character count
 */
function updateCharCount() {
  const count = notesTextarea.value.length;
  document.getElementById("notesCharCount").textContent = `${count} characters`;
}

/**
 * Clear notes
 */
function clearNotes() {
  if (confirm("Clear all notes? This cannot be undone.")) {
    notesTextarea.value = "";
    saveNotes("manual");
    updateCharCount();
  }
}

/**
 * Copy notes to clipboard
 */
function copyNotesToClipboard() {
  notesTextarea.select();
  document.execCommand("copy");
  alert("Notes copied to clipboard!");
}

/**
 * Download notes as text file
 */
function downloadNotes() {
  const notes = notesTextarea.value;
  const blob = new Blob([notes], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `api-notes-${new Date().toISOString().split("T")[0]}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Copy text to notes (from response)
 */
function copyToNotes(text) {
  const currentNotes = notesTextarea.value;
  const timestamp = new Date().toLocaleString();
  const separator = currentNotes ? "\n\n---\n\n" : "";

  notesTextarea.value = `${currentNotes}${separator}[${timestamp}]\n${text}`;
  saveNotes();
  updateCharCount();

  // Show notes panel
  if (!notesPanel.classList.contains("active")) {
    toggleNotesPanel();
  }

  // Show feedback
  showNotification("Copied to notes!");
}

/**
 * Show notification
 */
function showNotification(message) {
  const notification = document.createElement("div");
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    bottom: 120px;
    right: 30px;
    background: var(--btn-bg);
    color: white;
    padding: 10px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    z-index: 9999;
    animation: slideUpFade 0.3s ease;
  `;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform = "translateY(-10px)";
    setTimeout(() => notification.remove(), 300);
  }, 2000);
}

// ==================== DRAGGING FUNCTIONALITY ====================

/**
 * Start dragging (mouse)
 */
function startDrag(e) {
  if (e.target !== notesButton) return;

  isDragging = false; // Will become true if moved
  const rect = notesButton.getBoundingClientRect();
  dragOffset.x = e.clientX - rect.left;
  dragOffset.y = e.clientY - rect.top;

  notesButton.classList.add("dragging");
}

/**
 * Drag (mouse)
 */
function drag(e) {
  if (!notesButton.classList.contains("dragging")) return;

  isDragging = true;
  e.preventDefault();

  const x = e.clientX - dragOffset.x;
  const y = e.clientY - dragOffset.y;

  // Keep button within viewport
  const maxX = window.innerWidth - notesButton.offsetWidth;
  const maxY = window.innerHeight - notesButton.offsetHeight;

  const boundedX = Math.max(0, Math.min(x, maxX));
  const boundedY = Math.max(0, Math.min(y, maxY));

  notesButton.style.left = `${boundedX}px`;
  notesButton.style.top = `${boundedY}px`;
  notesButton.style.right = "auto";
  notesButton.style.bottom = "auto";
}

/**
 * Stop dragging
 */
function stopDrag() {
  if (notesButton.classList.contains("dragging")) {
    notesButton.classList.remove("dragging");

    // Snap to nearest corner
    snapToNearestCorner();

    // Reset isDragging after a short delay to prevent click
    setTimeout(() => {
      isDragging = false;
    }, 100);
  }
}

/**
 * Start dragging (touch)
 */
function startDragTouch(e) {
  if (e.target !== notesButton) return;

  isDragging = false;
  const touch = e.touches[0];
  const rect = notesButton.getBoundingClientRect();
  dragOffset.x = touch.clientX - rect.left;
  dragOffset.y = touch.clientY - rect.top;

  notesButton.classList.add("dragging");
}

/**
 * Drag (touch)
 */
function dragTouch(e) {
  if (!notesButton.classList.contains("dragging")) return;

  isDragging = true;
  e.preventDefault();

  const touch = e.touches[0];
  const x = touch.clientX - dragOffset.x;
  const y = touch.clientY - dragOffset.y;

  const maxX = window.innerWidth - notesButton.offsetWidth;
  const maxY = window.innerHeight - notesButton.offsetHeight;

  const boundedX = Math.max(0, Math.min(x, maxX));
  const boundedY = Math.max(0, Math.min(y, maxY));

  notesButton.style.left = `${boundedX}px`;
  notesButton.style.top = `${boundedY}px`;
  notesButton.style.right = "auto";
  notesButton.style.bottom = "auto";
}

/**
 * Snap to nearest corner
 * Like Next.js error button - smart positioning!
 */
function snapToNearestCorner() {
  const rect = notesButton.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  // Calculate which corner is nearest
  const isLeft = centerX < viewportWidth / 2;
  const isTop = centerY < viewportHeight / 2;

  let corner;
  if (isTop && isLeft) {
    corner = "top-left";
  } else if (isTop && !isLeft) {
    corner = "top-right";
  } else if (!isTop && isLeft) {
    corner = "bottom-left";
  } else {
    corner = "bottom-right";
  }

  // Position at corner with animation
  positionButtonAtCorner(corner, true);

  // Save corner preference
  currentCorner = corner;
  localStorage.setItem(NOTES_POSITION_KEY, corner);
}

/**
 * Position button at specific corner
 * @param {string} corner - 'top-left', 'top-right', 'bottom-left', 'bottom-right'
 * @param {boolean} animate - Whether to animate the transition
 */
function positionButtonAtCorner(corner, animate = false) {
  const gap = window.innerWidth <= 768 ? CORNER_GAP_MOBILE : CORNER_GAP;

  // Add transition for smooth snap
  if (animate) {
    notesButton.style.transition = "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)";
  }

  // Reset all position properties
  notesButton.style.left = "auto";
  notesButton.style.right = "auto";
  notesButton.style.top = "auto";
  notesButton.style.bottom = "auto";

  // Set position based on corner
  switch (corner) {
    case "top-left":
      notesButton.style.left = `${gap}px`;
      notesButton.style.top = `${gap}px`;
      break;
    case "top-right":
      notesButton.style.right = `${gap}px`;
      notesButton.style.top = `${gap}px`;
      break;
    case "bottom-left":
      notesButton.style.left = `${gap}px`;
      notesButton.style.bottom = `${gap}px`;
      break;
    case "bottom-right":
    default:
      notesButton.style.right = `${gap}px`;
      notesButton.style.bottom = `${gap}px`;
      break;
  }

  // Remove transition after animation
  if (animate) {
    setTimeout(() => {
      notesButton.style.transition = "";
    }, 300);
  }

  // Update notes panel position
  updateNotesPanelPosition(corner);
}

/**
 * Update notes panel position based on button corner
 */
function updateNotesPanelPosition(corner) {
  const gap = window.innerWidth <= 768 ? CORNER_GAP_MOBILE : CORNER_GAP;

  // Reset all positions
  notesPanel.style.left = "auto";
  notesPanel.style.right = "auto";
  notesPanel.style.top = "auto";
  notesPanel.style.bottom = "auto";

  // Position panel near button but not blocking it
  if (corner.includes("right")) {
    notesPanel.style.right = `${gap}px`;
  } else {
    notesPanel.style.left = `${gap}px`;
  }

  if (corner.includes("top")) {
    notesPanel.style.top = `${gap + 70}px`; // 70px = button height + gap
  } else {
    notesPanel.style.bottom = `${gap + 70}px`;
  }
}

/**
 * Save button position (now saves corner)
 */
function saveButtonPosition() {
  localStorage.setItem(NOTES_POSITION_KEY, currentCorner);
}

/**
 * Load button position (now loads corner)
 */
function loadButtonPosition() {
  const savedCorner = localStorage.getItem(NOTES_POSITION_KEY);
  if (savedCorner) {
    currentCorner = savedCorner;
    positionButtonAtCorner(savedCorner);
  } else {
    // Default: bottom-right
    positionButtonAtCorner("bottom-right");
  }
}

// ==================== HELPER: Extract Token from Response ====================

/**
 * Add "Copy to Notes" button to response
 * Call this after displaying response
 */
function addCopyToNotesButton() {
  const responseDisplay = document.getElementById("responseBody");

  // Remove existing button if any
  const existingBtn = document.querySelector(".copy-to-notes-btn");
  if (existingBtn) {
    existingBtn.remove();
  }

  // Create button
  const btn = document.createElement("button");
  btn.className = "copy-to-notes-btn";
  btn.innerHTML = "📋 Copy to Notes";
  btn.onclick = () => {
    const responseText = responseDisplay.textContent;
    copyToNotes(responseText);
  };

  // Insert before response display
  responseDisplay.parentElement.insertBefore(btn, responseDisplay);
}

/**
 * Smart Token Detection Patterns
 * Regex patterns to match various token field naming conventions
 */
const TOKEN_PATTERNS = [
  // Exact matches (case-insensitive)
  /^token$/i,
  /^access[-_]?token$/i,
  /^accesstoken$/i,
  /^refresh[-_]?token$/i,
  /^refreshtoken$/i,
  /^id[-_]?token$/i,
  /^idtoken$/i,
  /^auth[-_]?token$/i,
  /^authtoken$/i,
  /^bearer[-_]?token$/i,
  /^bearertoken$/i,
  /^jwt$/i,
  /^jwttoken$/i,
  /^api[-_]?token$/i,
  /^apitoken$/i,
  /^api[-_]?key$/i,
  /^apikey$/i,
  /^key$/i,
  /^session[-_]?token$/i,
  /^sessiontoken$/i,
  /^csrf[-_]?token$/i,
  /^csrftoken$/i,
  /^xsrf[-_]?token$/i,
  /^xsrftoken$/i,
  // Partial matches (contains)
  /token/i,
  /bearer/i,
  /jwt/i,
  /key/i,
  /auth/i,
  /session/i,
];

/**
 * Deep search for token-like values in JSON object
 * @param {Object} obj - The object to search
 * @param {String} path - Current path (for nested objects)
 * @param {Array} results - Accumulated results
 * @param {Number} depth - Current depth level
 * @returns {Array} Array of found tokens with their paths
 */
function deepSearchTokens(obj, path = "", results = [], depth = 0) {
  // Prevent infinite recursion
  if (depth > 10) return results;

  // If not an object, return
  if (typeof obj !== "object" || obj === null) return results;

  // Search in current object
  for (const [key, value] of Object.entries(obj)) {
    const currentPath = path ? `${path}.${key}` : key;

    // Check if key matches token pattern
    const isTokenKey = TOKEN_PATTERNS.some((pattern) => pattern.test(key));

    if (isTokenKey && typeof value === "string" && value.length > 0) {
      // Calculate confidence score (higher = more likely to be a token)
      let confidence = 0;

      // Exact matches get higher score
      if (/^(token|access[-_]?token|jwt|bearer)$/i.test(key)) {
        confidence = 100;
      } else if (/^(refresh[-_]?token|id[-_]?token|api[-_]?key)$/i.test(key)) {
        confidence = 90;
      } else if (/token|bearer|jwt/i.test(key)) {
        confidence = 70;
      } else if (/key|auth|session/i.test(key)) {
        confidence = 50;
      }

      // Longer values are more likely to be real tokens
      if (value.length > 20) confidence += 10;
      if (value.length > 50) confidence += 10;
      if (value.length > 100) confidence += 10;

      // JWT format detection (xxx.yyy.zzz)
      if (/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/.test(value)) {
        confidence += 20;
      }

      // Base64-like format
      if (/^[A-Za-z0-9+/]+=*$/.test(value) && value.length > 20) {
        confidence += 10;
      }

      results.push({
        key: key,
        path: currentPath,
        value: value,
        confidence: Math.min(confidence, 100),
        type: detectTokenType(key, value),
      });
    }

    // Recursively search nested objects
    if (typeof value === "object" && value !== null) {
      deepSearchTokens(value, currentPath, results, depth + 1);
    }
  }

  return results;
}

/**
 * Detect token type based on key name and value format
 */
function detectTokenType(key, value) {
  key = key.toLowerCase();

  if (key.includes("refresh")) return "Refresh Token";
  if (key.includes("id_token") || key.includes("idtoken")) return "ID Token";
  if (key.includes("csrf") || key.includes("xsrf")) return "CSRF Token";
  if (key.includes("session")) return "Session Token";
  if (key.includes("api")) return "API Key";

  // JWT detection
  if (/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/.test(value)) {
    return "JWT";
  }

  if (key.includes("access") || key.includes("bearer")) return "Access Token";
  if (key.includes("auth")) return "Auth Token";

  return "Token";
}

/**
 * Format token value for display (truncate long tokens)
 */
function formatTokenPreview(value, maxLength = 50) {
  if (value.length <= maxLength) return value;
  return value.substring(0, maxLength) + "...";
}

/**
 * Quick extract token helper with smart detection
 */
function quickExtractToken() {
  try {
    const responseText = document.getElementById("responseBody").textContent;

    // Check if response is empty or default message
    if (
      !responseText ||
      responseText.includes("No response yet") ||
      responseText.trim() === ""
    ) {
      showTokenDialog(
        "⚠️ No Response",
        "Please send a request first to extract tokens.",
        []
      );
      return;
    }

    // Try to parse as JSON
    let jsonResponse;
    try {
      jsonResponse = JSON.parse(responseText);
    } catch (e) {
      showTokenDialog(
        "⚠️ Invalid JSON",
        "Response is not valid JSON. Cannot extract tokens.",
        []
      );
      return;
    }

    // Deep search for tokens
    const foundTokens = deepSearchTokens(jsonResponse);

    if (foundTokens.length === 0) {
      showTokenDialog(
        "🔍 No Tokens Found",
        "Could not find any token-like values in the response.\n\nSearched for common patterns like: token, access_token, jwt, api_key, bearer, etc.",
        []
      );
      return;
    }

    // Sort by confidence (highest first)
    foundTokens.sort((a, b) => b.confidence - a.confidence);

    // Show selection dialog
    showTokenDialog("🔑 Tokens Found", null, foundTokens);
  } catch (error) {
    showTokenDialog(
      "❌ Error",
      `An error occurred while extracting tokens:\n${error.message}`,
      []
    );
  }
}

/**
 * Show token selection dialog
 */
function showTokenDialog(title, message, tokens) {
  // Remove existing dialog if any
  const existing = document.getElementById("tokenDialog");
  if (existing) existing.remove();

  // Create dialog
  const dialog = document.createElement("div");
  dialog.id = "tokenDialog";
  dialog.className = "token-dialog-overlay";

  let content = `
    <div class="token-dialog">
      <div class="token-dialog-header">
        <h3>${title}</h3>
        <button class="token-dialog-close" onclick="closeTokenDialog()">×</button>
      </div>
      <div class="token-dialog-body">
  `;

  if (message) {
    content += `<p class="token-dialog-message">${message}</p>`;
  }

  if (tokens.length > 0) {
    content += `
      <p class="token-dialog-subtitle">Found ${tokens.length} token${
      tokens.length > 1 ? "s" : ""
    }. Click to copy:</p>
      <div class="token-list">
    `;

    tokens.forEach((token, index) => {
      const confidenceClass =
        token.confidence >= 80
          ? "high"
          : token.confidence >= 60
          ? "medium"
          : "low";

      content += `
        <div class="token-item" onclick="copyTokenFromDialog(${index})">
          <div class="token-item-header">
            <span class="token-type">${token.type}</span>
            <span class="token-confidence confidence-${confidenceClass}">${
        token.confidence
      }%</span>
          </div>
          <div class="token-path">${token.path}</div>
          <div class="token-value">${formatTokenPreview(token.value, 60)}</div>
        </div>
      `;
    });

    content += `</div>`;
  }

  content += `
      </div>
      <div class="token-dialog-footer">
        <button class="token-dialog-btn" onclick="closeTokenDialog()">Close</button>
      </div>
    </div>
  `;

  dialog.innerHTML = content;
  document.body.appendChild(dialog);

  // Store tokens for copying
  window._extractedTokens = tokens;

  // Close on overlay click
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      closeTokenDialog();
    }
  });
}

/**
 * Copy token from dialog
 */
function copyTokenFromDialog(index) {
  const token = window._extractedTokens[index];
  if (!token) return;

  // Format for notes
  const noteText = `${token.type} (${token.path}):\n${token.value}\n`;

  copyToNotes(noteText);
  closeTokenDialog();
}

/**
 * Close token dialog
 */
function closeTokenDialog() {
  const dialog = document.getElementById("tokenDialog");
  if (dialog) {
    dialog.remove();
  }
  window._extractedTokens = null;
}
