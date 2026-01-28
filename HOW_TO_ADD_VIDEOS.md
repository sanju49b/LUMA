# 🎬 How to Add Videos to LUMA

The intro now has **4 story scenes** instead of boring text. You can make it even cooler by adding background videos.

---

## 📥 Step 1: Download Free Videos

### Recommended Sources:

**Pexels (Best for tech/medical):**
- https://pexels.com/videos
- Search: "hospital", "medical technology", "AI", "data visualization", "emergency room"

**Pixabay:**
- https://pixabay.com/videos
- Search: "hospital night", "medical scan", "technology", "futuristic"

**Coverr:**
- https://coverr.co
- Category: Technology, Healthcare

### Recommended Videos:

1. **Scene 1 (Hospital)**: Hospital corridor, ER room, medical monitors
2. **Scene 2 (Danger)**: Alert screens, warning lights, dramatic visuals
3. **Scene 3 (Solution)**: Technology, AI visualization, data flowing
4. **Scene 4 (Mission)**: Abstract tech, neural networks, futuristic city

---

## 📁 Step 2: Add Videos to Project

1. Create `public/videos/` folder in your project
2. Download 4 videos and rename:
   - `scene1-hospital.mp4`
   - `scene2-danger.mp4`
   - `scene3-solution.mp4`
   - `scene4-mission.mp4`

---

## 💻 Step 3: Update IntroSequence.tsx

I've already prepared the code structure. Just uncomment and update:

### Find this line in `components/IntroSequence.tsx`:

```tsx
{/* Optional: Add video here when you have one */}
{/* <video className="absolute inset-0 w-full h-full object-cover opacity-30" autoPlay loop muted playsInline>
  <source src="/videos/medical-bg.mp4" type="video/mp4" />
</video> */}
```

### Replace with scene-specific videos:

```tsx
{/* SCENE 1: Hospital video */}
{scene === 1 && (
  <video 
    className="absolute inset-0 w-full h-full object-cover opacity-40" 
    autoPlay 
    loop 
    muted 
    playsInline
  >
    <source src="/videos/scene1-hospital.mp4" type="video/mp4" />
  </video>
)}

{/* SCENE 2: Danger video */}
{scene === 2 && (
  <video 
    className="absolute inset-0 w-full h-full object-cover opacity-40" 
    autoPlay 
    loop 
    muted 
    playsInline
  >
    <source src="/videos/scene2-danger.mp4" type="video/mp4" />
  </video>
)}

{/* Continue for scenes 3 and 4... */}
```

---

## 🎨 Video Styling Tips

### Opacity Control:
```tsx
opacity-20  // Very subtle (20%)
opacity-30  // Subtle (30%)
opacity-40  // Visible but not overpowering (40%)
opacity-50  // Balanced (50%)
```

### Video Effects:
```tsx
// Blur the video
className="blur-sm opacity-30"

// Grayscale + blur
className="grayscale blur-sm opacity-40"

// Just corners visible
className="opacity-20 scale-110"
```

---

## 🎯 Example: Complete Scene with Video

```tsx
{/* SCENE 1: Hospital Emergency */}
{scene === 1 && (
  <>
    {/* Background video */}
    <video 
      className="absolute inset-0 w-full h-full object-cover opacity-30 grayscale" 
      autoPlay 
      loop 
      muted 
      playsInline
    >
      <source src="/videos/hospital.mp4" type="video/mp4" />
    </video>

    {/* Content over video */}
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative z-10 text-left space-y-6"
    >
      <div className="flex items-center gap-4 mb-8">
        <div className="text-6xl">🏥</div>
        <div>
          <p className="text-sm text-cyan-400 uppercase tracking-wider">Emergency Room</p>
          <p className="text-gray-400">2:47 AM</p>
        </div>
      </div>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="text-3xl text-white leading-relaxed"
      >
        A 65-year-old patient arrives.
      </motion.p>
    </motion.div>
  </>
)}
```

---

## 🎬 Recommended Video Specs

- **Format:** MP4 (H.264)
- **Resolution:** 1920x1080 (Full HD) - will auto-scale
- **Length:** 10-30 seconds (set to loop)
- **Size:** Under 5MB per video (compress if needed)
- **Frame rate:** 30fps or 60fps

### To compress videos:
- Online: https://www.freeconvert.com/video-compressor
- Or use Handbrake (free software)

---

## 🚀 Quick Test

1. Add ONE video to `public/videos/test.mp4`
2. Update intro code:
```tsx
<video className="absolute inset-0 w-full h-full object-cover opacity-30" autoPlay loop muted playsInline>
  <source src="/videos/test.mp4" type="video/mp4" />
</video>
```
3. Refresh page
4. Video should play in background!

---

## ✨ Pro Tips

1. **Use grayscale** - Makes video subtle, text readable
2. **Keep opacity low** - 30-40% max
3. **Loop seamlessly** - Find videos that loop naturally
4. **Mobile-friendly** - Always add `playsInline` attribute
5. **Fallback** - Gradient background shows if video fails to load

---

**Videos will make the intro 10x more engaging!**
