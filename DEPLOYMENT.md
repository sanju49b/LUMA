# 🚀 LUMA Frontend Deployment Guide

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- OpenAI API key (for comparison feature)

## Quick Start (5 minutes)

### 1. Install Dependencies

```bash
npm install
```

This will install all required packages (~2-3 minutes).

### 2. Configure Environment

Create `.env.local` file in the root directory:

```bash
# Copy the example file
copy .env.example .env.local

# Or create manually with:
OPENAI_API_KEY=your-actual-openai-key-here
LUMA_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Important:** Replace `your-actual-openai-key-here` with your real OpenAI API key.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. You're Live! 🎉

The experience will:
1. Show cinematic intro sequence
2. Present main interface with mission stations
3. Allow exploration of research, comparison, missions, blog, and playground

---

## Features Status

| Feature | Status | Notes |
|---------|--------|-------|
| ✅ Intro Sequence | Working | Fully animated |
| ✅ Main Interface | Working | All sections accessible |
| ✅ Research Lab | Working | Story-driven architecture |
| ✅ Split Comparison | Working | Uses OpenAI API |
| ✅ High-Stakes Missions | Working | 5 domains with scenarios |
| ✅ Blog Section | Working | Static content |
| ✅ Playground | Working | Uses mock LUMA API |
| ⏳ LUMA Backend | Mock | Replace when ready |

---

## What's Mock vs Real

### Currently Mock (will replace when backend ready):
- `/api/luma` - Returns hardcoded validation
- Validation layers visualization
- Confidence scores (simulated)

### Currently Real:
- `/api/openai` - Uses actual OpenAI GPT-4 API
- All animations and UI
- Split-screen comparison UI
- Navigation and user experience

---

## Next Steps: Backend Integration

When your LUMA backend is ready:

### 1. Update API Route

Edit `app/api/luma/route.ts`:

```typescript
// Replace this:
// MOCK RESPONSE

// With this:
const response = await fetch(`${process.env.LUMA_API_URL}/validate`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query })
})
const data = await response.json()
return NextResponse.json(data)
```

### 2. Update .env.local

```bash
LUMA_API_URL=https://your-luma-backend.com/api
```

### 3. Backend Expected Format

Your LUMA API should return:

```json
{
  "response": "The validated answer text",
  "confidence": 0.92,
  "time": 2.3,
  "validation": {
    "decision": "ALLOW" | "WARN" | "BLOCK",
    "layers": [
      {
        "name": "LOS-Net Detection",
        "passed": true,
        "result": "No hallucination detected"
      },
      // ... other layers
    ]
  }
}
```

---

## Production Deployment

### Option 1: Vercel (Recommended - Easiest)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts:
# - Link to project
# - Add environment variables (OPENAI_API_KEY, etc.)
# - Deploy
```

Your site will be live at: `https://your-project.vercel.app`

### Option 2: Docker

```bash
# Build
docker build -t luma-frontend .

# Run
docker run -p 3000:3000 \
  -e OPENAI_API_KEY=your-key \
  -e LUMA_API_URL=your-backend-url \
  luma-frontend
```

### Option 3: Traditional Hosting

```bash
# Build for production
npm run build

# Start production server
npm start

# Or serve the .next/static folder with nginx/apache
```

---

## Customization

### Change Colors

Edit `tailwind.config.ts`:

```typescript
colors: {
  luma: {
    cyan: '#00fff2',    // Primary color
    pink: '#ff0055',    // Accent 1
    purple: '#a78bfa',  // Accent 2
    gold: '#ffd700',    // Accent 3
  }
}
```

### Add/Remove Missions

Edit `components/sections/HighStakesMissions.tsx`:

```typescript
const missions: Mission[] = [
  {
    id: 'your-mission',
    title: 'Your Mission Title',
    icon: '🎯',
    color: '#00fff2',
    // ... rest of mission data
  }
]
```

### Modify Research Scenes

Edit `components/sections/ResearchLab.tsx`:

```typescript
const scenes = [
  {
    id: 'your-scene',
    title: 'Scene Title',
    content: (
      // Your JSX content here
    )
  }
]
```

---

## Troubleshooting

### Issue: "Module not found" errors

```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

### Issue: Environment variables not working

- Make sure file is named `.env.local` (not `.env`)
- Restart dev server after changing env vars
- Check for typos in variable names

### Issue: OpenAI API not working

- Verify API key is correct
- Check OpenAI account has credits
- View errors in browser console (F12)

### Issue: Animations not smooth

- Try different browser (Chrome recommended)
- Disable browser extensions
- Check GPU acceleration is enabled

---

## Performance Optimization

### Before deploying to production:

1. **Optimize Images** (if you add any)
   ```bash
   npm install sharp
   # Next.js will auto-optimize images
   ```

2. **Enable Compression**
   - Vercel does this automatically
   - For custom hosting, enable gzip in nginx/apache

3. **Add Analytics** (optional)
   ```bash
   npm install @vercel/analytics
   ```

---

## Support & Resources

- **Next.js Docs:** https://nextjs.org/docs
- **Framer Motion:** https://www.framer.com/motion/
- **Tailwind CSS:** https://tailwindcss.com/docs

---

## Checklist Before Launch

- [ ] Install dependencies (`npm install`)
- [ ] Configure `.env.local` with API keys
- [ ] Test all sections work
- [ ] Test OpenAI comparison
- [ ] Replace mock LUMA API with real backend
- [ ] Test on mobile devices
- [ ] Run production build (`npm run build`)
- [ ] Deploy to Vercel/hosting
- [ ] Test live site
- [ ] Share with the world! 🚀

---

**Your LUMA frontend is ready to deploy!**

For questions, check the main README.md or console logs.
