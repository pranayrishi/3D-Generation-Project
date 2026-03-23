# Troubleshooting Guide

## 🔍 How to Identify Errors

### Step 1: Check What's Running

```bash
# Check if backend is running
curl http://localhost:5000/api/health

# Expected output: {"status":"ok","message":"AI CAD Generator API is running"}
```

```bash
# Check if frontend is running
curl http://localhost:3000

# Should return HTML
```

### Step 2: Check Browser Console

1. Open http://localhost:3000
2. Press **F12** (or Cmd+Option+I on Mac)
3. Click **Console** tab
4. Look for red error messages

**Common Errors:**

❌ **"Failed to fetch"**
- Backend not running
- CORS issue
- Wrong port

❌ **"Unexpected token"**
- JavaScript syntax error in generated code
- Check Network tab for response

❌ **"Cannot read property 'geometry'"**
- Generated code format issue
- Model data structure problem

### Step 3: Check Backend Logs

Look at the terminal where you ran `node server/index.js`

**What to look for:**

✅ **Good:**
```
=== Generating Professional CAD Model ===
Description: 1989 Batmobile...
[1/3] Analyzing and creating specifications...
Specifications generated: ...
[2/3] Generating advanced Three.js code...
Initial code generated
[3/3] Refining model...
Model refined
=== Generation Complete ===
```

❌ **Bad:**
```
Error generating model: ...
NotFoundError: ...
TypeError: ...
```

### Step 4: Test Simple Generation

Try this simple test:

**Description:** "A red cube"
**Refinement:** OFF

This should complete in ~15 seconds. If this fails, there's a fundamental issue.

## 🐛 Common Issues & Fixes

### Issue 1: "Failed to generate model"

**Symptoms:**
- 500 error in browser
- Error in backend logs

**Possible Causes:**

1. **OpenAI API Key Invalid**
   ```bash
   # Check .env file
   cat .env
   # Should show: OPENAI_API_KEY=sk-proj-...
   ```
   
   **Fix:** Verify API key is correct and has credits

2. **OpenAI API Rate Limit**
   ```
   Error: Rate limit exceeded
   ```
   
   **Fix:** Wait a few minutes, try again

3. **Model Not Available**
   ```
   Error: Model 'gpt-4o' not found
   ```
   
   **Fix:** Check if your API key has access to GPT-4o

### Issue 2: "Cannot execute generated code"

**Symptoms:**
- Model generates but doesn't display
- Console error about THREE or geometry

**Possible Causes:**

1. **Generated code has syntax errors**
   
   **Check:**
   - Open browser console
   - Look for "SyntaxError" or "ReferenceError"
   
   **Fix:**
   - Try simpler description
   - Disable refinement
   - Check backend logs for generated code

2. **THREE.js not loaded**
   
   **Check:**
   - Console should not show "THREE is not defined"
   
   **Fix:**
   - Refresh page
   - Clear cache (Cmd+Shift+R)

### Issue 3: "Model looks wrong or incomplete"

**Symptoms:**
- Model generates but looks simple
- Not enough detail

**Not an error!** This means:
- Description wasn't specific enough
- Refinement was disabled
- AI needs more guidance

**Fixes:**
- Add more detail to description
- Enable refinement
- Upload reference image
- Try multiple times (AI varies)

### Issue 4: Frontend won't load

**Symptoms:**
- http://localhost:3000 shows error
- "Cannot GET /"

**Fixes:**

```bash
# Restart frontend
cd client
npm start
```

### Issue 5: Backend won't start

**Symptoms:**
- "Error: listen EADDRINUSE :::5000"
- Port already in use

**Fix:**

```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Restart backend
node server/index.js
```

## 🧪 Diagnostic Tests

### Test 1: API Connection

```bash
curl -X POST http://localhost:5000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"description":"A simple red cube","enableRefinement":false}'
```

**Expected:** JSON response with `success: true` and `code` field

### Test 2: Frontend to Backend

1. Open http://localhost:3000
2. Open Console (F12)
3. Type:
   ```javascript
   fetch('http://localhost:5000/api/health').then(r => r.json()).then(console.log)
   ```
4. Should see: `{status: "ok", message: "..."}`

### Test 3: Model Generation

1. Enter: "A red cube"
2. Disable refinement
3. Click Generate
4. Watch console and backend logs
5. Should complete in ~15 seconds

## 📊 Error Codes

| Code | Meaning | Fix |
|------|---------|-----|
| 400 | Bad Request | Check description is provided |
| 404 | Not Found | Check API endpoint URL |
| 500 | Server Error | Check backend logs for details |
| CORS | Cross-Origin | Backend CORS not configured |
| ECONNREFUSED | Connection Refused | Backend not running |

## 🔧 Reset Everything

If nothing works, try a complete reset:

```bash
# 1. Stop all processes
pkill -f "node server/index.js"
lsof -ti:3000 | xargs kill -9

# 2. Reinstall dependencies
npm install
cd client && npm install && cd ..

# 3. Restart backend
node server/index.js &

# 4. Restart frontend (in new terminal)
cd client && npm start

# 5. Wait for both to start, then test
```

## 📝 Collecting Error Information

If you need help, collect this information:

1. **Backend logs** (copy from terminal)
2. **Browser console errors** (screenshot or copy)
3. **Network tab** (F12 → Network → look for failed requests)
4. **Description used** (what you typed)
5. **Settings** (refinement on/off, reference image yes/no)

## 🆘 Still Having Issues?

Check these files for detailed logs:

1. **Backend:** Terminal where `node server/index.js` is running
2. **Frontend:** Browser Console (F12)
3. **Network:** Browser Network tab (F12 → Network)

Look for:
- Red error messages
- Failed HTTP requests (status 400, 500)
- JavaScript errors
- OpenAI API errors

## ✅ System Health Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] API health check returns OK
- [ ] OpenAI API key is valid
- [ ] No errors in backend logs
- [ ] No errors in browser console
- [ ] Simple test ("red cube") works

If all checked, system is healthy!
