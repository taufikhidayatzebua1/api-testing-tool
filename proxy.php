<?php
// ==================== CORS PROXY SERVER (PHP) ====================
// Simple proxy server to bypass CORS restrictions
// Works on any shared hosting with PHP support

// Error handling (for debugging, disable in production)
error_reporting(E_ALL);
ini_set('display_errors', 1); // Set to 1 for debugging - ENABLED FOR TERMINAL OUTPUT
ini_set('log_errors', 1);
ini_set('error_log', 'php://stderr'); // Send errors to stderr (visible in terminal)

// CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD');
header('Access-Control-Allow-Headers: *');
header('Access-Control-Expose-Headers: *');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Handle HEAD requests (for server check)
if ($_SERVER['REQUEST_METHOD'] === 'HEAD') {
    http_response_code(200);
    exit;
}

// Handle GET requests without URL (health check)
if ($_SERVER['REQUEST_METHOD'] === 'GET' && !isset($_GET['url'])) {
    http_response_code(200);
    header('Content-Type: application/json');
    echo json_encode([
        'status' => 'online',
        'message' => 'PHP Proxy Server is running',
        'version' => '1.0',
        'timestamp' => date('Y-m-d H:i:s')
    ]);
    exit;
}

// Get target URL from query parameter
$targetUrl = isset($_GET['url']) ? $_GET['url'] : '';

// Get custom origin (optional - for CORS bypass)
$customOrigin = isset($_GET['origin']) ? $_GET['origin'] : '';
$customReferer = isset($_GET['referer']) ? $_GET['referer'] : '';

// Get CORS test mode (strict = test CORS like a real browser)
$strictCorsTest = isset($_GET['strict_cors']) && $_GET['strict_cors'] === 'true';

// Debug: Log query parameters
error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
error_log("🔧 QUERY PARAMETERS:");
error_log("   url: " . substr($targetUrl, 0, 80));
if (!empty($customOrigin)) {
    error_log("   origin: $customOrigin  ⭐ CUSTOM ORIGIN SET!");
} else {
    error_log("   origin: (not set)");
}
if (!empty($customReferer)) {
    error_log("   referer: $customReferer");
} else {
    error_log("   referer: (not set)");
}
error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

if (empty($targetUrl)) {
    http_response_code(400);
    header('Content-Type: application/json');
    echo json_encode([
        'error' => 'Missing target URL',
        'usage' => 'proxy.php?url=YOUR_TARGET_URL&origin=CUSTOM_ORIGIN (optional)',
        'example' => 'proxy.php?url=http://localhost:8000/api/users&origin=http://localhost:3000'
    ]);
    exit;
}

// Log request (optional, comment out in production)
error_log("[{$_SERVER['REQUEST_METHOD']}] Proxying request to: {$targetUrl}");

// Special handling for localhost to avoid PHP built-in server blocking
$isLocalhost = (strpos($targetUrl, 'localhost') !== false || strpos($targetUrl, '127.0.0.1') !== false);
if ($isLocalhost) {
    error_log("⚠️  WARNING: Proxying to localhost. This may timeout if both servers use PHP built-in server.");
}

// Debug: Log incoming headers (comment out in production)
if (function_exists('getallheaders')) {
    $incomingHeaders = getallheaders();
    error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    error_log("📥 INCOMING HEADERS FROM BROWSER:");
    error_log("   Count: " . count($incomingHeaders));
    foreach ($incomingHeaders as $name => $value) {
        if (strtolower($name) === 'origin' || strtolower($name) === 'referer') {
            error_log("   → $name: $value  ⭐ IMPORTANT!");
        } else {
            error_log("   → $name: " . substr($value, 0, 50));
        }
    }
    error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

// Debug: Check if body exists in php://input
$rawInput = file_get_contents('php://input');
if (!empty($rawInput)) {
    error_log("📦 Raw body received: " . strlen($rawInput) . " bytes");
    error_log("📝 Body preview: " . substr($rawInput, 0, 200));
} else {
    error_log("⚠️  No body data received in php://input");
}

try {
    // Initialize cURL
    $ch = curl_init();
    
    // Set the target URL
    curl_setopt($ch, CURLOPT_URL, $targetUrl);
    
    // Return response instead of outputting
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    
    // Include headers in output
    curl_setopt($ch, CURLOPT_HEADER, true);
    
    // Follow redirects
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    
    // Set timeout - increased for localhost development
    curl_setopt($ch, CURLOPT_TIMEOUT, 60);
    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 10);
    
    // Set request method
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $_SERVER['REQUEST_METHOD']);
    
    // Special settings for localhost (development only!)
    if (strpos($targetUrl, 'localhost') !== false || strpos($targetUrl, '127.0.0.1') !== false) {
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
        
        // Use HTTP/1.1 with Connection: close to prevent hanging
        curl_setopt($ch, CURLOPT_HTTP_VERSION, CURL_HTTP_VERSION_1_1);
        curl_setopt($ch, CURLOPT_FRESH_CONNECT, true);
        curl_setopt($ch, CURLOPT_FORBID_REUSE, true);
    }
    
    // Get request headers from client
    $requestHeaders = [];
    
    // Fallback for getallheaders() if not available (PHP built-in server)
    if (!function_exists('getallheaders')) {
        function getallheaders() {
            $headers = [];
            foreach ($_SERVER as $name => $value) {
                if (substr($name, 0, 5) == 'HTTP_') {
                    $headers[str_replace(' ', '-', ucwords(strtolower(str_replace('_', ' ', substr($name, 5)))))] = $value;
                }
            }
            return $headers;
        }
    }
    
    // Handle request body FIRST for POST, PUT, PATCH, DELETE
    $body = '';
    $hasBody = false;
    if (in_array($_SERVER['REQUEST_METHOD'], ['POST', 'PUT', 'PATCH', 'DELETE'])) {
        // Read body from php://input (already read above for logging)
        if (!empty($rawInput)) {
            $body = $rawInput;
            curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
            $hasBody = true;
            
            // Log body for debugging (remove in production)
            error_log("✅ Forwarding body: " . strlen($body) . " bytes");
        } else {
            error_log("⚠️  Empty body for {$_SERVER['REQUEST_METHOD']} request");
        }
    }
    
    // Get and forward headers from client
    $originalOrigin = null;
    $originalReferer = null;
    
    foreach (getallheaders() as $name => $value) {
        $nameLower = strtolower($name);
        
        // Save original origin and referer before skipping
        if ($nameLower === 'origin') {
            $originalOrigin = $value;
        }
        if ($nameLower === 'referer') {
            $originalReferer = $value;
        }
        
        // Skip headers that shouldn't be forwarded
        $skipHeaders = ['host', 'connection', 'accept-encoding', 'origin', 'referer', 'content-length'];
        if (in_array($nameLower, $skipHeaders)) {
            continue;
        }
        
        $requestHeaders[] = "$name: $value";
    }
    
    // Determine which Origin to use (priority: custom > original)
    $finalOrigin = !empty($customOrigin) ? $customOrigin : $originalOrigin;
    if (!empty($finalOrigin)) {
        $requestHeaders[] = "Origin: $finalOrigin";
        if (!empty($customOrigin)) {
            error_log("🎭 Using CUSTOM Origin: $finalOrigin (original: $originalOrigin)");
        } else {
            error_log("� Forwarding original Origin: $finalOrigin");
        }
    } else {
        error_log("⚠️  No Origin header (backend may allow this!)");
    }
    
    // Determine which Referer to use (priority: custom > original)
    $finalReferer = !empty($customReferer) ? $customReferer : $originalReferer;
    if (!empty($finalReferer)) {
        $requestHeaders[] = "Referer: $finalReferer";
        if (!empty($customReferer)) {
            error_log("🎭 Using CUSTOM Referer: $finalReferer (original: $originalReferer)");
        } else {
            error_log("� Forwarding original Referer: $finalReferer");
        }
    }
    
    // Set Content-Length correctly based on actual body
    if ($hasBody) {
        $requestHeaders[] = "Content-Length: " . strlen($body);
    } elseif (in_array($_SERVER['REQUEST_METHOD'], ['POST', 'PUT', 'PATCH'])) {
        // For POST/PUT/PATCH with no body, explicitly set 0
        $requestHeaders[] = "Content-Length: 0";
    }
    
    // DEBUG: Log all headers being sent to backend
    error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    error_log("📤 HEADERS SENT TO BACKEND:");
    error_log("   Target: " . $targetUrl);
    error_log("   Method: " . $_SERVER['REQUEST_METHOD']);
    foreach ($requestHeaders as $header) {
        error_log("   → " . $header);
    }
    error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    
    // Add headers to request
    if (!empty($requestHeaders)) {
        curl_setopt($ch, CURLOPT_HTTPHEADER, $requestHeaders);
    }
    
    // =====================================================
    // STRICT CORS TESTING MODE
    // =====================================================
    // If strict CORS mode is enabled, send a preflight OPTIONS request first
    // This mimics browser behavior and allows testing CORS policies properly
    if ($strictCorsTest && $_SERVER['REQUEST_METHOD'] !== 'OPTIONS') {
        error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        error_log("🧪 STRICT CORS TEST MODE ENABLED");
        error_log("📋 Sending preflight OPTIONS request first...");
        error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        
        // Create a separate cURL handle for preflight
        $preflightCh = curl_init();
        curl_setopt($preflightCh, CURLOPT_URL, $targetUrl);
        curl_setopt($preflightCh, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($preflightCh, CURLOPT_HEADER, true);
        curl_setopt($preflightCh, CURLOPT_NOBODY, false);
        curl_setopt($preflightCh, CURLOPT_CUSTOMREQUEST, 'OPTIONS');
        curl_setopt($preflightCh, CURLOPT_TIMEOUT, 10);
        curl_setopt($preflightCh, CURLOPT_CONNECTTIMEOUT, 5);
        
        // Same localhost settings
        if (strpos($targetUrl, 'localhost') !== false || strpos($targetUrl, '127.0.0.1') !== false) {
            curl_setopt($preflightCh, CURLOPT_SSL_VERIFYPEER, false);
            curl_setopt($preflightCh, CURLOPT_SSL_VERIFYHOST, false);
            curl_setopt($preflightCh, CURLOPT_HTTP_VERSION, CURL_HTTP_VERSION_1_1);
            curl_setopt($preflightCh, CURLOPT_FRESH_CONNECT, true);
            curl_setopt($preflightCh, CURLOPT_FORBID_REUSE, true);
        }
        
        // Build preflight headers
        $preflightHeaders = [];
        
        // Add Origin (most important for CORS check)
        if (!empty($finalOrigin)) {
            $preflightHeaders[] = "Origin: $finalOrigin";
        }
        
        // Add Access-Control-Request-Method
        $preflightHeaders[] = "Access-Control-Request-Method: " . $_SERVER['REQUEST_METHOD'];
        
        // Add Access-Control-Request-Headers if there are custom headers
        $customHeaderNames = [];
        foreach ($requestHeaders as $header) {
            $headerParts = explode(':', $header, 2);
            $headerName = trim($headerParts[0]);
            $headerNameLower = strtolower($headerName);
            
            // Collect non-simple headers for CORS
            if (!in_array($headerNameLower, ['accept', 'accept-language', 'content-language', 'content-type'])) {
                $customHeaderNames[] = $headerName;
            }
        }
        if (!empty($customHeaderNames)) {
            $preflightHeaders[] = "Access-Control-Request-Headers: " . implode(', ', $customHeaderNames);
        }
        
        // Add other standard headers
        $preflightHeaders[] = "Accept: */*";
        $preflightHeaders[] = "Cache-Control: no-cache";
        
        curl_setopt($preflightCh, CURLOPT_HTTPHEADER, $preflightHeaders);
        
        error_log("🔍 Preflight headers:");
        foreach ($preflightHeaders as $header) {
            error_log("   → " . $header);
        }
        
        // Execute preflight request
        $preflightResponse = curl_exec($preflightCh);
        $preflightHttpCode = curl_getinfo($preflightCh, CURLINFO_HTTP_CODE);
        $preflightHeaderSize = curl_getinfo($preflightCh, CURLINFO_HEADER_SIZE);
        $preflightResponseHeaders = substr($preflightResponse, 0, $preflightHeaderSize);
        
        curl_close($preflightCh);
        
        error_log("✅ Preflight response: HTTP $preflightHttpCode");
        
        // Parse preflight response headers
        $allowOrigin = null;
        $allowMethods = null;
        $allowHeaders = null;
        
        $preflightHeaderLines = explode("\r\n", $preflightResponseHeaders);
        foreach ($preflightHeaderLines as $header) {
            $headerLower = strtolower($header);
            if (strpos($headerLower, 'access-control-allow-origin:') === 0) {
                $allowOrigin = trim(substr($header, strpos($header, ':') + 1));
            }
            if (strpos($headerLower, 'access-control-allow-methods:') === 0) {
                $allowMethods = trim(substr($header, strpos($header, ':') + 1));
            }
            if (strpos($headerLower, 'access-control-allow-headers:') === 0) {
                $allowHeaders = trim(substr($header, strpos($header, ':') + 1));
            }
        }
        
        error_log("📋 CORS Preflight Check Results:");
        error_log("   Allow-Origin: " . ($allowOrigin ?: "(not set)"));
        error_log("   Allow-Methods: " . ($allowMethods ?: "(not set)"));
        error_log("   Allow-Headers: " . ($allowHeaders ?: "(not set)"));
        
        // Check if preflight failed
        if ($preflightHttpCode < 200 || $preflightHttpCode >= 300) {
            error_log("❌ PREFLIGHT FAILED! Server rejected OPTIONS request");
            error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            
            // Return CORS error like a real browser would
            http_response_code(403);
            header('Content-Type: application/json');
            echo json_encode([
                'error' => 'CORS Preflight Failed',
                'message' => "Access to '$targetUrl' from origin '$finalOrigin' has been blocked by CORS policy",
                'details' => [
                    'preflight_status' => $preflightHttpCode,
                    'origin' => $finalOrigin,
                    'method' => $_SERVER['REQUEST_METHOD'],
                    'allow_origin' => $allowOrigin,
                    'allow_methods' => $allowMethods,
                    'reason' => 'Response to preflight request doesn\'t pass access control check'
                ]
            ], JSON_PRETTY_PRINT);
            exit;
        }
        
        // Check if origin is allowed
        if (empty($allowOrigin) || ($allowOrigin !== '*' && $allowOrigin !== $finalOrigin)) {
            error_log("❌ CORS CHECK FAILED! Origin not allowed");
            error_log("   Expected: $finalOrigin");
            error_log("   Got: " . ($allowOrigin ?: "(nothing)"));
            error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
            
            http_response_code(403);
            header('Content-Type: application/json');
            echo json_encode([
                'error' => 'CORS Policy Blocked',
                'message' => "Access to '$targetUrl' from origin '$finalOrigin' has been blocked by CORS policy",
                'details' => [
                    'origin_sent' => $finalOrigin,
                    'origin_allowed' => $allowOrigin ?: 'none',
                    'method' => $_SERVER['REQUEST_METHOD'],
                    'reason' => 'The origin is not in the server\'s allowed origins list'
                ]
            ], JSON_PRETTY_PRINT);
            exit;
        }
        
        // Check if method is allowed
        if (!empty($allowMethods)) {
            $allowedMethodsArray = array_map('trim', explode(',', strtoupper($allowMethods)));
            if (!in_array(strtoupper($_SERVER['REQUEST_METHOD']), $allowedMethodsArray)) {
                error_log("❌ CORS CHECK FAILED! Method not allowed");
                error_log("   Method: " . $_SERVER['REQUEST_METHOD']);
                error_log("   Allowed: $allowMethods");
                error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
                
                http_response_code(403);
                header('Content-Type: application/json');
                echo json_encode([
                    'error' => 'CORS Policy Blocked',
                    'message' => "Method '{$_SERVER['REQUEST_METHOD']}' is not allowed by CORS policy",
                    'details' => [
                        'method' => $_SERVER['REQUEST_METHOD'],
                        'allowed_methods' => $allowMethods,
                        'origin' => $finalOrigin
                    ]
                ], JSON_PRETTY_PRINT);
                exit;
            }
        }
        
        error_log("✅ PREFLIGHT PASSED! Proceeding with actual request...");
        error_log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    }
    
    // Execute request with verbose output for debugging
    curl_setopt($ch, CURLOPT_VERBOSE, false); // Set to true for debugging
    
    // Execute request
    $response = curl_exec($ch);
    
    // Check for errors
    if (curl_errno($ch)) {
        throw new Exception(curl_error($ch));
    }
    
    // Get response info
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $headerSize = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    
    // Split headers and body
    $responseHeaders = substr($response, 0, $headerSize);
    $responseBody = substr($response, $headerSize);
    
    // Close cURL
    curl_close($ch);
    
    // Set response code
    http_response_code($httpCode);
    
    // Forward response headers (excluding some that cause conflicts)
    $headerLines = explode("\r\n", $responseHeaders);
    foreach ($headerLines as $header) {
        if (empty($header) || strpos($header, 'HTTP/') === 0) continue;
        
        $headerLower = strtolower($header);
        // Skip headers that shouldn't be forwarded
        if (strpos($headerLower, 'transfer-encoding') !== false ||
            strpos($headerLower, 'connection') !== false) {
            continue;
        }
        
        header($header);
    }
    
    // Output response body
    echo $responseBody;
    
    // Log success (with body size for debugging)
    $responseSize = strlen($responseBody);
    error_log("✅ Response status: {$httpCode} | Size: {$responseSize} bytes");
    
} catch (Exception $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    
    $errorMessage = $e->getMessage();
    $errorDetails = [
        'error' => 'Proxy request failed',
        'details' => $errorMessage,
        'target_url' => $targetUrl,
        'method' => $_SERVER['REQUEST_METHOD']
    ];
    
    // Add helpful message for localhost timeout
    if (strpos($errorMessage, 'timed out') !== false && 
        (strpos($targetUrl, 'localhost') !== false || strpos($targetUrl, '127.0.0.1') !== false)) {
        $errorDetails['hint'] = 'Timeout connecting to localhost. If using PHP built-in server for both proxy and API, they cannot run on the same server. Please use Apache/Nginx or run your API on a different server.';
        $errorDetails['solution'] = 'Use XAMPP/Laragon for API (localhost:8000) and keep PHP built-in server for API Testing Tool (localhost:8080)';
    }
    
    echo json_encode($errorDetails, JSON_PRETTY_PRINT);
    error_log("Proxy error: " . $errorMessage . " | Target: " . $targetUrl);
}
?>
