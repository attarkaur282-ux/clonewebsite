// ============================================
// AUTH SYSTEM
// ============================================

let users = JSON.parse(localStorage.getItem('users')) || {};
let currentUser = localStorage.getItem('currentUser') || null;

function showAuth(type) {
    document.getElementById('loginForm').style.display = type === 'login' ? 'block' : 'none';
    document.getElementById('registerForm').style.display = type === 'register' ? 'block' : 'none';
    
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    if (type === 'login') {
        document.querySelectorAll('.auth-tab')[0].classList.add('active');
    } else {
        document.querySelectorAll('.auth-tab')[1].classList.add('active');
    }
}

function registerUser() {
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirm = document.getElementById('regConfirm').value;

    if (!username || !email || !password || !confirm) {
        showToast('❌ Please fill all fields!');
        return;
    }

    if (password !== confirm) {
        showToast('❌ Passwords do not match!');
        return;
    }

    if (users[username]) {
        showToast('❌ Username already exists!');
        return;
    }

    users[username] = { email, password, created: new Date().toISOString() };
    localStorage.setItem('users', JSON.stringify(users));
    showToast('✅ Registration successful! Please login.');
    showAuth('login');
    
    document.getElementById('regUsername').value = '';
    document.getElementById('regEmail').value = '';
    document.getElementById('regPassword').value = '';
    document.getElementById('regConfirm').value = '';
}

function loginUser() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!username || !password) {
        showToast('❌ Please fill all fields!');
        return;
    }

    if (!users[username]) {
        showToast('❌ User not found!');
        return;
    }

    if (users[username].password !== password) {
        showToast('❌ Wrong password!');
        return;
    }

    currentUser = username;
    localStorage.setItem('currentUser', currentUser);
    showToast('✅ Login successful!');
    
    document.getElementById('authPage').style.display = 'none';
    document.getElementById('mainPage').style.display = 'block';
    document.querySelector('.header h1').textContent = `⚡ SATVIR_EXPLOITS - Welcome ${username}`;
}

function logoutUser() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    document.getElementById('mainPage').style.display = 'none';
    document.getElementById('authPage').style.display = 'block';
    showToast('👋 Logged out!');
}

// Check if already logged in
if (currentUser && users[currentUser]) {
    document.getElementById('authPage').style.display = 'none';
    document.getElementById('mainPage').style.display = 'block';
    document.querySelector('.header h1').textContent = `⚡ SATVIR_EXPLOITS - Welcome ${currentUser}`;
}

// ============================================
// API CLONE ENGINE
// ============================================

let clonedApiData = null;

function cloneAPI() {
    const apiUrl = document.getElementById('apiUrl').value.trim();
    const cloneKey = document.getElementById('cloneApiKey').value.trim();
    const ownerName = document.getElementById('ownerName').value.trim() || 'SATVIR_EXPLOITS';
    const devName = document.getElementById('devName').value.trim() || 'SATVIR_EXPLOITS';
    const expiryDate = document.getElementById('expiryDate').value;

    if (!apiUrl) {
        showToast('❌ Please enter Original API URL!');
        return;
    }

    if (!cloneKey) {
        showToast('❌ Please enter Clone API Key!');
        return;
    }

    // Parse URL
    let baseUrl = apiUrl;
    let queryParams = '';
    try {
        const url = new URL(apiUrl);
        baseUrl = url.origin + url.pathname;
        queryParams = url.search;
    } catch {
        // If invalid URL, use as is
    }

    // Store data
    clonedApiData = {
        originalUrl: apiUrl,
        baseUrl: baseUrl,
        queryParams: queryParams,
        cloneKey: cloneKey,
        ownerName: ownerName,
        devName: devName,
        expiryDate: expiryDate || 'No expiry',
        generatedAt: new Date().toISOString()
    };

    // Generate cloned URL
    const clonedUrl = generateClonedUrl(baseUrl, cloneKey, queryParams);
    document.getElementById('clonedUrl').textContent = clonedUrl;
    document.getElementById('originalUrl').textContent = apiUrl;

    // Show result
    document.getElementById('cloneResult').style.display = 'block';
    document.getElementById('cloneResult').scrollIntoView({ behavior: 'smooth' });

    // Test the API
    testAPI();

    // Generate deploy instructions
    generateDeployInstructions();

    showToast('✅ API Cloned Successfully!');
}

function generateClonedUrl(baseUrl, cloneKey, queryParams) {
    // Generate a unique ID for the clone
    const uniqueId = Date.now().toString(36);
    return `https://${cloneKey}-clone-${uniqueId}.vercel.app/api/clone?key=${cloneKey}${queryParams}`;
}

function testAPI() {
    const responseDiv = document.getElementById('responseData');
    responseDiv.textContent = '⏳ Testing API...';
    
    // Try to fetch from original API
    const originalUrl = document.getElementById('apiUrl').value.trim();
    
    if (!originalUrl) {
        responseDiv.textContent = '❌ No API URL provided!';
        return;
    }

    // Add timestamp to prevent caching
    const urlWithTimestamp = originalUrl + (originalUrl.includes('?') ? '&' : '?') + '_t=' + Date.now();

    fetch(urlWithTimestamp, {
        method: 'GET',
        headers: {
            'Accept': 'application/json'
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // Format JSON nicely
        const formatted = JSON.stringify(data, null, 2);
        
        // Replace developer/owner if present
        let modifiedData = data;
        if (typeof modifiedData === 'object') {
            modifiedData.developer = document.getElementById('devName').value || 'SATVIR_EXPLOITS';
            modifiedData.owner = document.getElementById('ownerName').value || 'SATVIR_EXPLOITS';
        }
        
        responseDiv.textContent = JSON.stringify(modifiedData, null, 2);
        showToast('✅ API Test Successful!');
    })
    .catch(error => {
        responseDiv.textContent = `❌ Error: ${error.message}\n\nℹ️ Sample Response (Simulated):\n\n{\n  "status": "success",\n  "message": "API Clone Working",\n  "developer": "${document.getElementById('devName').value || 'SATVIR_EXPLOITS'}",\n  "owner": "${document.getElementById('ownerName').value || 'SATVIR_EXPLOITS'}",\n  "data": {\n    "original_url": "${originalUrl}",\n    "cloned_at": "${new Date().toISOString()}"\n  }\n}`;
    });
}

function generateDeployInstructions() {
    const devName = document.getElementById('devName').value || 'SATVIR_EXPLOITS';
    const ownerName = document.getElementById('ownerName').value || 'SATVIR_EXPLOITS';
    const cloneKey = document.getElementById('cloneApiKey').value || 'your_key';
    const originalUrl = document.getElementById('apiUrl').value.trim();
    
    const instructions = `# 🚀 Deploy Your Cloned API on Vercel

# Step 1: Create folder
mkdir my-api-clone
cd my-api-clone

# Step 2: Create 3 files
nano app.py
nano requirements.txt
nano vercel.json

# Step 3: Install Vercel CLI
npm install -g vercel

# Step 4: Deploy
vercel --prod

# Step 5: Test Your API
curl "https://your-clone.vercel.app/api/clone?key=${cloneKey}"`;

    document.getElementById('deployInstructions').textContent = instructions;
}

// ============================================
// DOWNLOAD FILES
// ============================================

function downloadFile(fileType) {
    const ownerName = document.getElementById('ownerName').value || 'SATVIR_EXPLOITS';
    const devName = document.getElementById('devName').value || 'SATVIR_EXPLOITS';
    const cloneKey = document.getElementById('cloneApiKey').value || 'your_key';
    const originalUrl = document.getElementById('apiUrl').value.trim();
    const expiryDate = document.getElementById('expiryDate').value;

    let content = '';
    let filename = '';

    if (fileType === 'app.py') {
        filename = 'app.py';
        content = `from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import json
from datetime import datetime

app = Flask(__name__)
CORS(app)

# ==============================================
# CONFIG
# ==============================================

DEVELOPER = "${devName}"
OWNER = "${ownerName}"
API_KEY = "${cloneKey}"
ORIGINAL_API = "${originalUrl}"
EXPIRY_DATE = "${expiryDate || 'No expiry'}"

# ==============================================
# RESPONSE MODIFIER
# ==============================================

def modify_response(data):
    if isinstance(data, dict):
        data.pop("developer", None)
        data.pop("owner", None)
        data.pop("dev", None)
        
        if "data" in data and isinstance(data["data"], dict):
            data["data"].pop("developer", None)
            data["data"].pop("owner", None)
            data["data"].pop("dev", None)
        
        data["developer"] = DEVELOPER
        data["owner"] = OWNER
        
        if "data" in data and isinstance(data["data"], dict):
            data["data"]["developer"] = DEVELOPER
            data["data"]["owner"] = OWNER
        
        if "timestamp" not in data:
            data["timestamp"] = datetime.now().isoformat()
    
    return data

# ==============================================
# ROUTES
# ==============================================

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        "status": "success",
        "message": "API Clone",
        "developer": DEVELOPER,
        "owner": OWNER,
        "version": "2.0"
    })

@app.route('/api/clone', methods=['GET', 'POST'])
def clone_api():
    # Check API key
    if request.method == 'GET':
        key = request.args.get('key')
    else:
        key = request.get_json().get('key') if request.get_json() else None
    
    if key != API_KEY:
        return jsonify({
            "status": "error",
            "message": "Invalid API key",
            "developer": DEVELOPER,
            "owner": OWNER
        }), 401
    
    # Check expiry
    if EXPIRY_DATE != 'No expiry':
        try:
            expiry = datetime.fromisoformat(EXPIRY_DATE)
            if datetime.now() > expiry:
                return jsonify({
                    "status": "error",
                    "message": "API has expired",
                    "developer": DEVELOPER,
                    "owner": OWNER,
                    "expiry": EXPIRY_DATE
                }), 403
        except:
            pass
    
    # Get parameters
    if request.method == 'GET':
        params = request.args.to_dict()
        params.pop('key', None)
    else:
        params = request.get_json() or {}
        params.pop('key', None)
    
    # Forward to original API
    try:
        response = requests.get(ORIGINAL_API, params=params, timeout=30)
        
        if response.status_code == 200:
            data = response.json()
            modified_data = modify_response(data)
            return jsonify(modified_data)
        else:
            return jsonify({
                "status": "error",
                "message": f"Original API error: {response.status_code}",
                "developer": DEVELOPER,
                "owner": OWNER
            }), response.status_code
            
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e),
            "developer": DEVELOPER,
            "owner": OWNER
        }), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        "status": "success",
        "message": "API is running",
        "developer": DEVELOPER,
        "owner": OWNER,
        "timestamp": datetime.now().isoformat()
    })

@app.errorhandler(404)
def not_found(e):
    return jsonify({
        "status": "error",
        "message": "Endpoint not found",
        "developer": DEVELOPER,
        "owner": OWNER
    }), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({
        "status": "error",
        "message": "Internal server error",
        "developer": DEVELOPER,
        "owner": OWNER
    }), 500

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=True)`;
    }

    else if (fileType === 'requirements.txt') {
        filename = 'requirements.txt';
        content = `flask>=2.3.0
flask-cors>=4.0.0
requests>=2.31.0
gunicorn>=21.2.0`;
    }

    else if (fileType === 'vercel.json') {
        filename = 'vercel.json';
        content = `{
  "version": 2,
  "builds": [
    {
      "src": "app.py",
      "use": "@vercel/python"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "app.py"
    }
  ]
}`;
    }

    // Create download
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast(`✅ ${filename} downloaded!`);
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function copyText(elementId) {
    const element = document.getElementById(elementId);
    const text = element.textContent;
    navigator.clipboard.writeText(text).then(() => {
        showToast('✅ Copied to clipboard!');
    }).catch(() => {
        // Fallback
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('✅ Copied to clipboard!');
    });
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================================
// ENTER KEY SUPPORT
// ============================================

document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        const active = document.activeElement;
        if (active.id === 'loginUsername' || active.id === 'loginPassword') {
            loginUser();
        } else if (active.id === 'regUsername' || active.id === 'regEmail' || 
                   active.id === 'regPassword' || active.id === 'regConfirm') {
            registerUser();
        }
    }
});