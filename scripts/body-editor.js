// ==================== BODY EDITOR ====================

// Body type handling
function initializeBodyType() {
  const bodyTypeRadios = document.querySelectorAll('input[name="bodyType"]');
  const editorContainer = document.querySelector(".editor-container");
  const formDataContainer = document.getElementById("formDataContainer");
  const formatButtons = document.querySelector(".body-actions");

  bodyTypeRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      const value = e.target.value;
      editorContainer.style.display = "none";
      formDataContainer.style.display = "none";
      formatButtons.style.display = "none";

      if (value === "json" || value === "text") {
        editorContainer.style.display = "flex";
        const bodyJson = document.getElementById("bodyJson");
        if (value === "json") {
          bodyJson.placeholder = '{"key": "value"}';
          formatButtons.style.display = "flex";
        } else {
          bodyJson.placeholder = "Enter text content...";
        }
        updateLineNumbers();
      } else if (value === "form") {
        formDataContainer.style.display = "block";
      }
    });
  });
}

// Initialize body editor with advanced features
function initializeBodyEditor() {
  const textarea = document.getElementById("bodyJson");
  const lineNumbers = document.getElementById("lineNumbers");

  // Update line numbers
  function updateLineNumbersInternal() {
    const lines = textarea.value.split("\n").length;
    lineNumbers.innerHTML = Array.from(
      { length: lines },
      (_, i) => `<div>${i + 1}</div>`
    ).join("");
  }

  // Handle Tab key for indentation
  textarea.addEventListener("keydown", function (e) {
    // Tab key
    if (e.key === "Tab") {
      e.preventDefault();
      const start = this.selectionStart;
      const end = this.selectionEnd;
      const value = this.value;

      if (e.shiftKey) {
        // Shift+Tab: Remove indentation
        const lineStart = value.lastIndexOf("\n", start - 1) + 1;
        const lineEnd = value.indexOf("\n", start);
        const line = value.substring(
          lineStart,
          lineEnd === -1 ? value.length : lineEnd
        );

        if (line.startsWith("  ")) {
          this.value =
            value.substring(0, lineStart) +
            line.substring(2) +
            value.substring(lineEnd === -1 ? value.length : lineEnd);
          this.selectionStart = this.selectionEnd = Math.max(
            lineStart,
            start - 2
          );
        }
      } else {
        // Tab: Add indentation (2 spaces)
        this.value = value.substring(0, start) + "  " + value.substring(end);
        this.selectionStart = this.selectionEnd = start + 2;
      }
      updateLineNumbersInternal();
    }

    // Enter key with auto-indentation
    if (e.key === "Enter") {
      e.preventDefault();
      const start = this.selectionStart;
      const value = this.value;
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const line = value.substring(lineStart, start);
      const indent = line.match(/^\s*/)[0];

      // Check if previous character is opening bracket
      const prevChar = value.charAt(start - 1);
      const nextChar = value.charAt(start);
      const needsExtraIndent =
        (prevChar === "{" || prevChar === "[") &&
        (nextChar === "}" || nextChar === "]");

      if (needsExtraIndent) {
        // Add line with extra indent and closing bracket line
        const newText = "\n" + indent + "  \n" + indent;
        this.value =
          value.substring(0, start) + newText + value.substring(start);
        this.selectionStart = this.selectionEnd = start + indent.length + 3;
      } else if (prevChar === "{" || prevChar === "[") {
        // Add line with extra indent
        const newText = "\n" + indent + "  ";
        this.value =
          value.substring(0, start) + newText + value.substring(start);
        this.selectionStart = this.selectionEnd = start + newText.length;
      } else {
        // Normal enter with same indentation
        const newText = "\n" + indent;
        this.value =
          value.substring(0, start) + newText + value.substring(start);
        this.selectionStart = this.selectionEnd = start + newText.length;
      }
      updateLineNumbersInternal();
    }

    // Auto-close brackets and quotes
    const pairs = {
      "{": "}",
      "[": "]",
      '"': '"',
      "'": "'",
      "(": ")",
    };

    if (pairs[e.key]) {
      const start = this.selectionStart;
      const end = this.selectionEnd;
      const value = this.value;
      const hasSelection = start !== end;

      if (hasSelection) {
        // Wrap selection
        e.preventDefault();
        const selectedText = value.substring(start, end);
        this.value =
          value.substring(0, start) +
          e.key +
          selectedText +
          pairs[e.key] +
          value.substring(end);
        this.selectionStart = start + 1;
        this.selectionEnd = end + 1;
      } else if (e.key === '"' || e.key === "'") {
        // Smart quotes - don't auto-close if next char is alphanumeric
        const nextChar = value.charAt(start);
        if (!/[a-zA-Z0-9]/.test(nextChar)) {
          e.preventDefault();
          this.value =
            value.substring(0, start) +
            e.key +
            pairs[e.key] +
            value.substring(start);
          this.selectionStart = this.selectionEnd = start + 1;
        }
      } else {
        // Auto-close brackets
        e.preventDefault();
        this.value =
          value.substring(0, start) +
          e.key +
          pairs[e.key] +
          value.substring(start);
        this.selectionStart = this.selectionEnd = start + 1;
      }
      updateLineNumbersInternal();
    }

    // Delete pair if backspace on opening bracket
    if (e.key === "Backspace") {
      const start = this.selectionStart;
      const value = this.value;
      const prevChar = value.charAt(start - 1);
      const nextChar = value.charAt(start);

      if (pairs[prevChar] === nextChar) {
        e.preventDefault();
        this.value = value.substring(0, start - 1) + value.substring(start + 1);
        this.selectionStart = this.selectionEnd = start - 1;
        updateLineNumbersInternal();
      }
    }

    // Format JSON with Ctrl+Shift+F
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "F") {
      e.preventDefault();
      formatBodyJson();
    }

    // Save with Ctrl+S (prevent browser save dialog)
    if ((e.ctrlKey || e.metaKey) && e.key === "s") {
      e.preventDefault();
    }
  });

  // Update line numbers on input
  textarea.addEventListener("input", updateLineNumbersInternal);
  textarea.addEventListener("scroll", function () {
    lineNumbers.scrollTop = this.scrollTop;
  });

  // Initial line numbers
  updateLineNumbersInternal();
}

// Update line numbers (global function for external calls)
function updateLineNumbers() {
  const textarea = document.getElementById("bodyJson");
  const lineNumbers = document.getElementById("lineNumbers");
  const lines = textarea.value.split("\n").length;
  lineNumbers.innerHTML = Array.from(
    { length: lines },
    (_, i) => `<div>${i + 1}</div>`
  ).join("");
}

// Format JSON in body
function formatBodyJson() {
  const textarea = document.getElementById("bodyJson");
  const value = textarea.value.trim();

  if (!value) {
    alert("No content to format");
    return;
  }

  try {
    const parsed = JSON.parse(value);
    textarea.value = JSON.stringify(parsed, null, 2);
    updateLineNumbers();
  } catch (e) {
    alert("Invalid JSON: " + e.message);
  }
}

// Minify JSON in body
function minifyBodyJson() {
  const textarea = document.getElementById("bodyJson");
  const value = textarea.value.trim();

  if (!value) {
    alert("No content to minify");
    return;
  }

  try {
    const parsed = JSON.parse(value);
    textarea.value = JSON.stringify(parsed);
    updateLineNumbers();
  } catch (e) {
    alert("Invalid JSON: " + e.message);
  }
}

// Clear body content
function clearBody() {
  if (confirm("Clear all content in the body?")) {
    document.getElementById("bodyJson").value = "";
    updateLineNumbers();
  }
}
