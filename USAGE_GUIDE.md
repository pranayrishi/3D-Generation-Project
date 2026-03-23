# AI CAD Model Generator - Usage Guide

## 🚀 Quick Start

Your AI CAD Model Generator is now running! The application is accessible at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 📋 How to Use

### 1. Describe Your Model
In the text area, describe the 3D object you want to create. Be as specific or general as you like:

**Simple Examples:**
- "A cube"
- "A sphere"
- "A cylinder"

**Complex Examples:**
- "A coffee mug with a cylindrical body and a curved handle"
- "A gear with 12 teeth"
- "A spiral staircase with 10 steps"
- "A phone stand at 45 degree angle"
- "A decorative vase with a narrow neck and wide base"

### 2. Generate the Model
Click the "Generate Model" button. The AI will:
- Process your description using GPT-4
- Generate Three.js geometry code
- Create the 3D model

### 3. Preview in 3D
Once generated, you'll see:
- **Interactive 3D viewer** - Rotate, zoom, and pan
  - **Left click + drag**: Rotate the model
  - **Scroll**: Zoom in/out
  - **Right click + drag**: Pan the view
- **Grid floor** for reference
- **Professional lighting** for better visualization

### 4. Export Your Model
Download your model in multiple formats:

- **STL** 🖨️ - Best for 3D printing
  - Compatible with slicing software (Cura, PrusaSlicer, etc.)
  - Industry standard for additive manufacturing

- **OBJ** 📦 - Universal 3D format
  - Compatible with most 3D software (Blender, Maya, 3ds Max)
  - Includes geometry data

- **JSON** 📄 - Three.js format
  - Can be loaded back into Three.js applications
  - Contains full scene data

## 💡 Tips for Best Results

### Writing Good Descriptions

1. **Be Specific About Shapes**
   - ✅ "A rectangular box 2 units wide and 1 unit tall"
   - ❌ "A thing"

2. **Mention Key Features**
   - ✅ "A mug with a handle on the side"
   - ❌ "A container"

3. **Include Proportions**
   - ✅ "A tall cylinder, 3 times taller than it is wide"
   - ❌ "A cylinder"

4. **Describe Arrangements**
   - ✅ "Three spheres arranged in a triangle"
   - ❌ "Some spheres"

### What Works Well

- **Geometric shapes**: cubes, spheres, cylinders, cones
- **Combinations**: "A cone on top of a cylinder"
- **Common objects**: mugs, gears, stands, brackets
- **Architectural elements**: stairs, columns, arches
- **Mechanical parts**: gears, brackets, mounts

### Current Limitations

- Complex organic shapes may be simplified
- Very intricate details might not be captured
- The AI uses basic geometric primitives
- Best for mechanical/architectural designs

## 🔧 Technical Details

### Supported Geometries
The system can generate:
- BoxGeometry (cubes, rectangular prisms)
- SphereGeometry (balls, rounded shapes)
- CylinderGeometry (tubes, columns)
- ConeGeometry (cones, pyramids)
- TorusGeometry (rings, donuts)
- TorusKnotGeometry (complex knots)
- PlaneGeometry (flat surfaces)
- And more...

### Export Formats Explained

**STL (Stereolithography)**
- Binary or ASCII format
- Contains triangulated surface geometry
- No color or texture information
- Perfect for 3D printing

**OBJ (Wavefront)**
- Text-based format
- Contains vertices, normals, and faces
- Widely supported
- Good for importing into other software

**JSON (Three.js)**
- Contains full scene hierarchy
- Includes materials and lighting
- Can be loaded directly into Three.js
- Best for web applications

## 🎨 Example Projects

### Beginner
1. "A simple cube"
2. "A red sphere"
3. "A green cylinder"

### Intermediate
1. "A coffee mug with a handle"
2. "A gear with 8 teeth"
3. "A simple house with a triangular roof"

### Advanced
1. "A spiral staircase with 12 steps rotating 360 degrees"
2. "A complex gear system with two interlocking gears"
3. "A decorative lamp base with multiple tiers"

## 🐛 Troubleshooting

### Model Doesn't Generate
- Check that the backend server is running (port 5000)
- Verify your OpenAI API key is valid
- Try a simpler description first

### Model Looks Wrong
- Try being more specific in your description
- Mention colors, sizes, and arrangements
- Break complex objects into simpler parts

### Export Fails
- Make sure the model has generated successfully
- Try a different export format
- Check browser console for errors

## 🔑 API Key Information

Your OpenAI API key is stored in the `.env` file. Keep this secure and never commit it to version control.

To update the API key:
1. Open `.env` file
2. Update the `OPENAI_API_KEY` value
3. Restart the backend server

## 📞 Need Help?

If you encounter issues:
1. Check the browser console (F12) for errors
2. Check the backend terminal for server errors
3. Try refreshing the page
4. Restart both servers if needed

## 🎉 Have Fun!

Experiment with different descriptions and see what the AI creates. The more specific you are, the better the results!
