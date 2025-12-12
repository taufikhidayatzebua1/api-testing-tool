// ==================== API REQUEST ====================

// Send API request
async function sendRequest() {
  const method = document.getElementById("method").value;
  let url = document.getElementById("url").value.trim();

  if (!url) {
    alert("Please enter a URL");
    return;
  }

  // Add protocol if missing
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    url = "https://" + url;
  }

  const sendBtn = document.getElementById("sendBtn");
  sendBtn.classList.add("loading");
  sendBtn.disabled = true;

  // Check if using proxy mode
  const isUsingProxy = window.ProxyMode && window.ProxyMode.isEnabled();
  console.log("🌐 Request Mode:", isUsingProxy ? "Proxy Mode" : "Browser Mode");

  try {
    // Collect params and append to URL
    const params = collectTableData("param-check", "param-key", "param-value");
    if (Object.keys(params).length > 0) {
      const urlObj = new URL(url);
      Object.entries(params).forEach(([key, value]) => {
        urlObj.searchParams.append(key, value);
      });
      url = urlObj.toString();
    }

    // Collect headers
    const headers = collectTableData(
      "header-check",
      "header-key",
      "header-value"
    );

    // Handle authorization
    const authType = document.querySelector(
      'input[name="authType"]:checked'
    ).value;
    if (authType === "bearer") {
      const token = document.getElementById("bearerToken").value.trim();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    } else if (authType === "basic") {
      const username = document.getElementById("basicUsername").value.trim();
      const password = document.getElementById("basicPassword").value.trim();
      if (username && password) {
        headers["Authorization"] = "Basic " + btoa(`${username}:${password}`);
      }
    } else if (authType === "apikey") {
      const keyName = document.getElementById("apiKeyName").value.trim();
      const keyValue = document.getElementById("apiKeyValue").value.trim();
      const keyLocation = document.getElementById("apiKeyLocation").value;
      if (keyName && keyValue) {
        if (keyLocation === "header") {
          headers[keyName] = keyValue;
        } else {
          const urlObj = new URL(url);
          urlObj.searchParams.append(keyName, keyValue);
          url = urlObj.toString();
        }
      }
    }

    // Prepare request options
    const options = {
      method: method,
      headers: headers,
    };

    // Handle body
    const bodyType = document.querySelector(
      'input[name="bodyType"]:checked'
    ).value;

    // Check if using proxy mode
    const isUsingProxy = window.ProxyMode && window.ProxyMode.isEnabled();

    // ⭐ FORCE PREFLIGHT: Add custom header when using proxy to trigger CORS check
    if (isUsingProxy) {
      headers["X-Requested-With"] = "XMLHttpRequest";
      console.log("🔧 Added X-Requested-With header to force CORS preflight");
    }

    if (["POST", "PUT", "PATCH"].includes(method) && bodyType !== "none") {
      if (bodyType === "json") {
        const bodyContent = document.getElementById("bodyJson").value.trim();
        if (bodyContent) {
          try {
            JSON.parse(bodyContent); // Validate JSON
            options.body = bodyContent;
            // Ensure Content-Type is set for JSON
            if (!headers["Content-Type"]) {
              headers["Content-Type"] = "application/json";
            }
          } catch (e) {
            alert("Invalid JSON in body");
            throw new Error("Invalid JSON");
          }
        }
      } else if (bodyType === "text") {
        options.body = document.getElementById("bodyJson").value.trim();
        if (!headers["Content-Type"]) {
          headers["Content-Type"] = "text/plain";
        }
      } else if (bodyType === "form") {
        const formDataObj = collectTableData(
          "formdata-check",
          "formdata-key",
          "formdata-value"
        );

        if (isUsingProxy) {
          // For proxy mode: Convert form data to JSON
          // Because FormData can't be serialized through proxy
          options.body = JSON.stringify(formDataObj);
          headers["Content-Type"] = "application/json";
          console.log("📦 Form Data converted to JSON for proxy:", formDataObj);
        } else {
          // For browser mode: Use native FormData
          const formData = new FormData();
          Object.entries(formDataObj).forEach(([key, value]) => {
            formData.append(key, value);
          });
          options.body = formData;
          delete headers["Content-Type"]; // Let browser set multipart/form-data
        }
      }
    }

    // Record start time
    const startTime = Date.now();

    // Use proxy if enabled (bypass CORS like Postman)
    const finalUrl = window.ProxyMode
      ? window.ProxyMode.getRequestUrl(url)
      : url;

    // Debug log
    console.log("📤 Sending Request:");
    console.log("  Method:", method);
    console.log("  URL:", finalUrl);
    console.log("  Headers:", headers);
    if (options.body) {
      console.log("  Body Type:", typeof options.body);
      console.log(
        "  Body:",
        options.body instanceof FormData ? "FormData object" : options.body
      );
    }

    // Make request
    const response = await fetch(finalUrl, options);
    const endTime = Date.now();
    const duration = endTime - startTime;

    // Get response data
    const responseHeaders = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    let responseBody;
    const contentType = response.headers.get("content-type");

    if (contentType && contentType.includes("application/json")) {
      responseBody = await response.json();
    } else {
      responseBody = await response.text();
    }

    // Display response
    displayResponse(
      response.status,
      response.statusText,
      duration,
      responseBody,
      responseHeaders
    );

    // Save to history with full details
    const requestHeaders = Object.entries(headers).map(([key, value]) => ({
      key,
      value,
    }));
    const requestBodyContent = options.body || null;

    const requestData = {
      method,
      url,
      headers: requestHeaders,
      body: typeof requestBodyContent === "string" ? requestBodyContent : null,
      authType: document.querySelector('input[name="authType"]:checked').value,
      authData: {}, // Could store auth details if needed
    };

    const responseData = {
      status: response.status,
      statusText: response.statusText,
      duration,
      headers: responseHeaders,
      body:
        typeof responseBody === "object"
          ? JSON.stringify(responseBody)
          : responseBody,
    };

    saveToHistory(requestData, responseData);
  } catch (error) {
    displayError(error);
  } finally {
    sendBtn.classList.remove("loading");
    sendBtn.disabled = false;
  }
}

// Display response
function displayResponse(status, statusText, duration, body, headers) {
  // Update response info
  const statusClass =
    status >= 200 && status < 300
      ? "status-success"
      : status >= 400
      ? "status-error"
      : "status-info";

  // Add proxy mode indicator
  const proxyInfo =
    window.ProxyMode && window.ProxyMode.isEnabled()
      ? '<span style="color: #10b981; font-weight: 600;">🚀 via Proxy</span>'
      : "";

  document.getElementById("responseInfo").innerHTML = `
        <span class="${statusClass}">Status: ${status} ${statusText}</span>
        <span>Time: ${duration}ms</span>
        <span>Size: ${JSON.stringify(body).length} bytes</span>
        ${proxyInfo}
    `;

  // Display body
  const responseBody = document.getElementById("responseBody");
  if (typeof body === "object") {
    responseBody.textContent = JSON.stringify(body, null, 2);
  } else {
    responseBody.textContent = body;
  }

  // Check if response is long
  setTimeout(() => checkResponseLength(), 100);

  // Display headers
  const responseHeaders = document.getElementById("responseHeaders");
  responseHeaders.textContent = JSON.stringify(headers, null, 2);

  // Cookies (from headers if available)
  const responseCookies = document.getElementById("responseCookies");
  const cookies = headers["set-cookie"] || "No cookies in response";
  responseCookies.textContent =
    typeof cookies === "object" ? JSON.stringify(cookies, null, 2) : cookies;

  // Add "Copy to Notes" button
  addCopyToNotesButton();
}

// Display error
function displayError(error) {
  document.getElementById("responseInfo").innerHTML = `
        <span class="status-error">Error: ${error.message}</span>
    `;

  document.getElementById(
    "responseBody"
  ).textContent = `Error occurred:\n\n${error.message}\n\nPlease check:\n- URL is correct\n- CORS is enabled on the server\n- Network connection is stable`;
}

// Format response (pretty/raw)
function formatResponse() {
  const format = document.getElementById("responseFormat").value;
  const responseBody = document.getElementById("responseBody");
  const currentText = responseBody.textContent;

  if (format === "pretty") {
    try {
      const parsed = JSON.parse(currentText);
      responseBody.textContent = JSON.stringify(parsed, null, 2);
    } catch (e) {
      // Already pretty or not JSON
    }
  } else {
    try {
      const parsed = JSON.parse(currentText);
      responseBody.textContent = JSON.stringify(parsed);
    } catch (e) {
      // Not JSON, leave as is
    }
  }
}

// Copy response to clipboard
function copyResponse() {
  const responseBody = document.getElementById("responseBody").textContent;
  navigator.clipboard.writeText(responseBody).then(() => {
    const btn = document.getElementById("copyResponseBtn");
    const originalText = btn.textContent;
    btn.textContent = "✓ Copied!";
    setTimeout(() => {
      btn.textContent = originalText;
    }, 2000);
  });
}

// Toggle response view (expand/collapse)
function toggleResponseView(containerId) {
  const container = document.getElementById(containerId);
  const isExpanded = container.classList.contains("expanded");

  if (isExpanded) {
    container.classList.remove("expanded");
    container.classList.add("collapsed");
  } else {
    container.classList.remove("collapsed");
    container.classList.add("expanded");
  }

  // Update button text if it exists
  const btnId = containerId.replace("Container", "") + "ToggleBtn";
  const toggleBtn = document.getElementById(btnId);
  if (toggleBtn) {
    const icon = toggleBtn.querySelector(".expand-icon");
    const text = toggleBtn.querySelector(".expand-text");
    if (isExpanded) {
      icon.textContent = "⬇️";
      text.textContent = "Expand";
    } else {
      icon.textContent = "⬆️";
      text.textContent = "Collapse";
    }
  }
}

// Check if response is long and show toggle button
function checkResponseLength() {
  const responseBody = document.getElementById("responseBody");
  const toggleBtn = document.getElementById("toggleViewBodyBtn");

  // Check if content is longer than 20 lines
  const lineCount = responseBody.textContent.split("\n").length;
  const contentHeight = responseBody.scrollHeight;

  if (lineCount > 20 || contentHeight > 400) {
    toggleBtn.style.display = "flex";
  } else {
    toggleBtn.style.display = "none";
    // Reset to collapsed state
    const container = document.getElementById("responseBodyContainer");
    container.classList.remove("expanded");
    container.classList.add("collapsed");
  }
}
