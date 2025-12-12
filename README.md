# 🚀 API Testing Tool

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Language](https://img.shields.io/badge/language-JavaScript-yellow.svg)

> **Powerful, feature-rich API testing tool with built-in CORS proxy support**

A modern, user-friendly web application for testing REST APIs with advanced features including dual-mode requests (Browser/Proxy), request history, save/load functionality, and dark mode support.

## ✨ Features

### 🌐 **Dual Request Mode**
- **Browser Mode**: Direct requests from browser (CORS protected)
- **Proxy Mode**: Bypass CORS restrictions using PHP proxy server
- Real-time proxy server status indicator
- Automatic mode detection and switching

### 📝 **Request Configuration**
- **HTTP Methods**: GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS
- **URL Parameters**: Dynamic query string builder with enable/disable toggles
- **Custom Headers**: Add, edit, and manage request headers
- **Request Body Support**:
  - JSON with syntax validation
  - Form Data (multipart/form-data)
  - URL Encoded (application/x-www-form-urlencoded)
  - Raw text/XML
  - None (for GET/HEAD requests)

### 🔐 **Authentication Support**
- **Bearer Token**: JWT and OAuth 2.0 token support
- **Basic Auth**: Username/password authentication
- **API Key**: Header or query parameter placement
- **No Auth**: For public endpoints

### 💾 **Data Management**
- **Save Requests**: Store frequently used requests with custom names
- **Load Requests**: Quick access to saved configurations
- **Request History**: Automatic tracking of recent requests
- **IndexedDB Storage**: Persistent local storage
- **Export/Import**: Backup and restore functionality

### 🎨 **User Interface**
- **Dark/Light Theme**: Seamless theme switching with persistence
- **Responsive Design**: Mobile, tablet, and desktop optimized
- **Floating Notes**: Quick notes and documentation panel
- **Syntax Highlighting**: JSON response formatting
- **Collapsible Sections**: Clean, organized interface

### 📊 **Response Handling**
- **Response Body**: JSON, HTML, XML, plain text display
- **Response Headers**: View all response headers
- **Cookies**: Inspect received cookies
- **Status Code**: Visual status code indicator
- **Response Time**: Request duration tracking
- **Copy to Clipboard**: One-click response copying
- **Format/Minify**: JSON beautification tools

### 🛠️ **Advanced Features**
- **Body Editor**: Format, minify, and validate JSON
- **Table-based Input**: Organized parameter/header management
- **Bulk Enable/Disable**: Quick toggle for multiple params/headers
- **Auto-save State**: Preserve work between sessions
- **Error Handling**: Detailed error messages and debugging info

## 🏗️ Project Structure

```
api-testing/
├── index.html                 # Main application page
├── proxy.php                  # PHP CORS proxy server
├── scripts/
│   ├── main.js               # Application initialization
│   ├── api-request.js        # HTTP request handling
│   ├── auth.js               # Authentication logic
│   ├── body-editor.js        # Request body editor
│   ├── database.js           # IndexedDB operations
│   ├── floating-notes.js     # Notes panel functionality
│   ├── history.js            # Request history management
│   ├── proxy-mode.js         # Proxy mode controller
│   ├── save-load.js          # Save/load requests
│   ├── tables.js             # Dynamic table management
│   ├── tabs.js               # Tab navigation
│   └── theme-switcher.js     # Theme toggling
├── styles/
│   ├── variables.css         # CSS custom properties
│   ├── base.css              # Base styles
│   ├── components.css        # UI components
│   ├── editor.css            # Editor styles
│   ├── modals.css            # Modal dialogs
│   ├── theme-light.css       # Light theme
│   ├── theme-dark.css        # Dark theme
│   ├── theme-toggle.css      # Theme switcher
│   ├── floating-notes.css    # Notes panel
│   └── responsive.css        # Media queries
└── README.md                 # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- For proxy mode: PHP 7.0+ enabled web server

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/api-tester-pro.git
   cd api-tester-pro
   ```

2. **Open in browser**
   
   **Option A: Direct File Access (Browser Mode Only)**
   ```bash
   # Simply open index.html in your browser
   open index.html  # macOS
   start index.html # Windows
   xdg-open index.html # Linux
   ```

   **Option B: Local Web Server (Full Features)**
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using PHP
   php -S localhost:8000
   
   # Using Node.js (with http-server)
   npx http-server -p 8000
   ```

3. **Access the application**
   ```
   http://localhost:8000
   ```

### PHP Proxy Setup (Optional - for CORS bypass)

1. **Local Development**
   ```bash
   php -S localhost:8080 proxy.php
   ```

2. **Shared Hosting**
   - Upload `proxy.php` to your hosting
   - Update proxy URL in application settings
   - Ensure PHP is enabled

3. **Configuration**
   - Click proxy settings button (⚙️)
   - Enter your proxy server URL
   - Test connection

## 📖 Usage Guide

### Making Your First Request

1. **Select HTTP Method**: Choose from GET, POST, PUT, PATCH, DELETE, etc.
2. **Enter URL**: Type or paste your API endpoint
3. **Add Parameters** (optional):
   - Go to "Params" tab
   - Add query parameters with key-value pairs
   - Toggle checkboxes to enable/disable
4. **Set Headers** (optional):
   - Go to "Headers" tab
   - Add custom headers (Content-Type is pre-filled)
5. **Configure Body** (for POST/PUT/PATCH):
   - Go to "Body" tab
   - Select body type (JSON, Form Data, etc.)
   - Enter request payload
6. **Add Authentication** (if needed):
   - Go to "Authorization" tab
   - Choose auth type and enter credentials
7. **Send Request**: Click "Send" button
8. **View Response**: Check body, headers, cookies, and status

### Saving Requests

1. Click "💾 Save Request" button
2. Enter a descriptive name
3. Request is saved to IndexedDB
4. Load anytime using "📂 Load Request"

### Using Proxy Mode

1. Toggle proxy mode switch
2. Verify proxy server status (green = online)
3. Configure proxy URL if needed (click ⚙️)
4. Send requests without CORS restrictions

### Keyboard Shortcuts

- **Ctrl/Cmd + S**: Save current request
- **Ctrl/Cmd + L**: Load saved request
- **Ctrl/Cmd + Enter**: Send request
- **Ctrl/Cmd + K**: Clear response

## 🔧 Configuration

### Proxy Server Settings

Edit `proxy.php` to customize:
```php
// Allowed origins (security)
$allowedOrigins = ['*']; // Change to specific domains in production

// Timeout settings
$timeout = 30; // seconds

// Max redirects
$maxRedirects = 5;
```

### Theme Customization

Edit `styles/variables.css`:
```css
:root {
  --primary-color: #007bff;
  --background-color: #ffffff;
  /* ... more variables */
}
```

## 🌟 Advanced Features

### Request History
- Automatically tracks last 50 requests
- Click history items to reload configuration
- Clear history with one click

### Floating Notes
- Toggle notes panel (bottom-right icon)
- Add documentation, API keys, or reminders
- Auto-saved to localStorage

### Response Formatting
- Auto-detect JSON responses
- Format/beautify with one click
- Minify for compact view
- Copy formatted output

### Bulk Operations
- Check "Select All" to toggle all params/headers
- Disable parameters without deleting
- Quickly test different configurations

## 🐛 Troubleshooting

### CORS Errors
**Problem**: "Access-Control-Allow-Origin" error
**Solution**: Enable proxy mode or configure CORS on your API

### Proxy Not Working
**Problem**: Proxy status shows offline
**Solution**: 
- Verify PHP server is running
- Check proxy.php URL in settings
- Ensure PHP version 7.0+

### JSON Syntax Error
**Problem**: "Invalid JSON in request body"
**Solution**: Use "Format" button to validate JSON syntax

### Response Not Showing
**Problem**: Request completes but no response
**Solution**: 
- Check browser console for errors
- Verify response format
- Try different response format (JSON/Text/Raw)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

### Development Guidelines
- Follow existing code style
- Add comments for complex logic
- Test across browsers
- Update documentation

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Taufik Hidayat Zebua**

- 💼 Portfolio: [Your Portfolio URL]
- 🐙 GitHub: [@yourusername]
- 📧 Email: your.email@example.com
- 🔗 LinkedIn: [Your LinkedIn]

## 🙏 Acknowledgments

- Inspired by Postman and Insomnia
- Built with vanilla JavaScript for maximum compatibility
- No external dependencies required
- Open source and free to use

## 📚 Resources

- [REST API Tutorial](https://restfulapi.net/)
- [HTTP Methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods)
- [CORS Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [JSON Format](https://www.json.org/)

## 🔮 Roadmap

- [ ] GraphQL support
- [ ] WebSocket testing
- [ ] Environment variables
- [ ] Collection runner
- [ ] Code generation (curl, Python, JS)
- [ ] Team collaboration features
- [ ] API documentation generator
- [ ] Mock server integration

## 📊 Browser Support

| Browser | Version |
|---------|---------|
| Chrome  | 90+     |
| Firefox | 88+     |
| Safari  | 14+     |
| Edge    | 90+     |
| Opera   | 76+     |

---

⭐ **If you find this project useful, please consider giving it a star!**

🐛 **Found a bug?** [Open an issue](https://github.com/yourusername/api-tester-pro/issues)

💡 **Have a feature idea?** [Start a discussion](https://github.com/yourusername/api-tester-pro/discussions)
