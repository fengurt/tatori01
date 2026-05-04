# Satori Playground - Overall Functions Summary

## ✅ Repository Location
`/Users/af/cpro01/ksaclaude01/tatori01/tableai-satori`

## 📦 Core Features Available

### 1. **Image Support** ✅
Satori natively supports images in multiple ways:

#### A. `<img>` Tag
```jsx
<img 
  src="https://via.placeholder.com/150" 
  width="150" 
  height="150"
/>
```

#### B. Background Images
```jsx
<div style={{
  backgroundImage: 'url(https://via.placeholder.com/400)',
  backgroundSize: 'cover'
}} />
```

#### C. Supported Image Formats
- PNG ✓
- JPEG ✓
- GIF ✓
- SVG ✓
- AVIF ✓
- WEBP ✓

#### D. Supported Image Sources
- Remote URLs: `https://example.com/image.png`
- Data URIs: `data:image/png;base64,...`
- ArrayBuffer: Direct binary data
- SVG (inline or external)

### 2. **HTML/JSX Support** ✅
Satori converts JSX/HTML-like structures to SVG:

```jsx
<div style={{ display: 'flex', flexDirection: 'column' }}>
  <h1>Title</h1>
  <p>Content</p>
  <img src="..." />
</div>
```

### 3. **Dynamic Content Modification** ✅
You can change content in multiple ways:

#### A. Direct JSX
```jsx
const content = "Hello, World!"
<div>{content}</div>
```

#### B. Conditional Rendering
```jsx
{condition ? <div>A</div> : <div>B</div>}
```

#### C. Dynamic Styles
```jsx
<div style={{
  backgroundColor: darkMode ? '#000' : '#fff',
  color: darkMode ? '#fff' : '#000'
}} />
```

### 4. **CSS Properties Supported** ✅
- Flexbox layout
- Background images/gradients
- Border radius, borders
- Shadows (box-shadow, text-shadow)
- Transforms
- Opacity
- Masks
- Tailwind CSS (experimental)

### 5. **Font Handling** ✅
- Custom fonts (WOFF, TTF)
- Multiple weights
- Multiple styles
- Font embedding
- Multi-language support
- Emoji support

## 🎮 Enhanced Tester Features

### New Additions
1. **Example Templates**:
   - Basic example
   - Image example (with `<img>` tag)
   - Background image example

2. **Quick Load Buttons**: One-click to load examples

3. **Image Test Cases**: Pre-built examples showing:
   - Remote image loading
   - Image positioning
   - Background images with overlay text

## 🔧 How to Use Images & Change Content

### Example 1: Load External Image
```jsx
<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
  <img 
    src="https://picsum.photos/200/300" 
    width="200" 
    height="300"
  />
  <div style={{ marginTop: 20 }}>My Photo</div>
</div>
```

### Example 2: Background with Dynamic Text
```jsx
const userName = "John Doe"
const userBio = "Developer"

<div style={{
  height: '100%',
  width: '100%',
  backgroundImage: 'url(https://picsum.photos/400/200)',
  backgroundSize: 'cover',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-end',
  padding: 20
}}>
  <div style={{ 
    backgroundColor: 'rgba(0,0,0,0.8)', 
    padding: 10,
    borderRadius: 8
  }}>
    <div style={{ fontSize: 24, color: 'white' }}>{userName}</div>
    <div style={{ fontSize: 14, color: '#ccc' }}>{userBio}</div>
  </div>
</div>
```

### Example 3: Data URI Image
```jsx
<img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCI+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDAiIGZpbGw9InJlZCIvPjwvc3ZnPg==" />
```

## 📊 What You Can Build

1. **Social Media Cards** (Twitter/OG Images)
2. **Dynamic Certificates**
3. **Personalized Images** (with user data)
4. **Data Visualizations** (charts, graphs)
5. **Branded Graphics**
6. **Profile Cards**
7. **Event Posters**
8. **Product Cards**

## 🚀 Testing in Playground

### Access URLs:
- **Main**: http://localhost:3000
- **Tester**: http://localhost:3000/tester

### In Tester:
1. Switch to "Playground" tab
2. Click "Image" or "Background" to load examples
3. Modify the code
4. Click "Render" to see results
5. Adjust width/height as needed
6. Export SVG when ready

## 💡 Pro Tips

1. **Image Loading**: Satori fetches and caches images automatically
2. **Performance**: Images are converted to base64 data URIs
3. **CORS**: Remote images must allow cross-origin requests
4. **Size**: Pre-optimize large images for faster rendering
5. **Fallback**: Provide width/height for better layout

---

**Current Status**: ✅ All features working with Node.js v25!