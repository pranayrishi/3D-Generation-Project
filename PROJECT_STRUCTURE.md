# Project Structure

## Overview
This is a full-stack AI-powered CAD model generator that uses OpenAI's GPT-4 to create 3D models from text descriptions.

## Directory Structure

```
3D Generation Project/
├── server/                      # Backend Node.js/Express server
│   └── index.js                # Main server file with OpenAI integration
├── client/                      # React frontend application
│   ├── public/                 # Static files
│   ├── src/
│   │   ├── components/         # React components
│   │   │   ├── ModelGenerator.js      # Input form for descriptions
│   │   │   ├── ModelGenerator.css
│   │   │   ├── ModelViewer.js         # 3D preview with Three.js
│   │   │   ├── ModelViewer.css
│   │   │   ├── ExportPanel.js         # Export functionality
│   │   │   └── ExportPanel.css
│   │   ├── App.js              # Main application component
│   │   ├── App.css             # Main styles
│   │   └── index.js            # React entry point
│   └── package.json            # Frontend dependencies
├── generated_models/           # Directory for generated model files (auto-created)
├── .env                        # Environment variables (API keys)
├── .gitignore                  # Git ignore rules
├── package.json                # Backend dependencies
├── start.sh                    # Quick start script
├── README.md                   # Project documentation
├── USAGE_GUIDE.md             # Detailed usage instructions
└── PROJECT_STRUCTURE.md       # This file

```

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **OpenAI API** - GPT-4 for code generation
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

### Frontend
- **React** - UI framework
- **Three.js** - 3D graphics library
- **React Three Fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers for R3F
- **Axios** - HTTP client (available but using fetch)

### 3D Export Libraries
- **STLExporter** - Export to STL format
- **OBJExporter** - Export to OBJ format
- **Three.js JSON** - Native Three.js format

## Key Files Explained

### Backend (`server/index.js`)
- Sets up Express server on port 5000
- Handles `/api/generate` endpoint
- Integrates with OpenAI GPT-4
- Generates Three.js geometry code from text descriptions
- Returns executable JavaScript code

### Frontend Components

**App.js**
- Main application container
- Manages state for model data, loading, and errors
- Coordinates between components

**ModelGenerator.js**
- Text input for model descriptions
- Example prompts for inspiration
- Submit button with loading state
- Error handling display

**ModelViewer.js**
- 3D canvas using React Three Fiber
- Executes generated code to create geometries
- Interactive controls (orbit, zoom, pan)
- Professional lighting setup
- Grid floor for reference

**ExportPanel.js**
- Export buttons for STL, OBJ, and JSON
- Creates Three.js scene from generated code
- Uses exporters to convert to different formats
- Triggers file downloads

## Data Flow

1. **User Input** → ModelGenerator component
2. **API Request** → Backend server at `/api/generate`
3. **OpenAI Processing** → GPT-4 generates Three.js code
4. **Code Return** → Backend sends code to frontend
5. **Code Execution** → ModelViewer executes code to create 3D objects
6. **3D Rendering** → Three.js renders the scene
7. **Export** → ExportPanel converts to various formats

## API Endpoints

### POST `/api/generate`
Generates 3D model code from text description.

**Request:**
```json
{
  "description": "A coffee mug with a handle"
}
```

**Response:**
```json
{
  "success": true,
  "code": "function createModel() { ... }",
  "description": "A coffee mug with a handle"
}
```

### GET `/api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "message": "AI CAD Generator API is running"
}
```

## Environment Variables

### `.env` file
```
OPENAI_API_KEY=your_api_key_here
PORT=5000
```

## Generated Code Format

The AI generates code in this format:

```javascript
function createModel() {
  return [
    {
      geometry: { type: 'BoxGeometry', args: [1, 1, 1] },
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      color: 0x00ff00
    },
    // More meshes...
  ];
}
```

## Supported Geometries

- BoxGeometry - Cubes and rectangular prisms
- SphereGeometry - Spheres and balls
- CylinderGeometry - Cylinders and tubes
- ConeGeometry - Cones and pyramids
- TorusGeometry - Rings and donuts
- TorusKnotGeometry - Complex knots
- PlaneGeometry - Flat surfaces
- RingGeometry - Flat rings
- TetrahedronGeometry - 4-sided polyhedron
- OctahedronGeometry - 8-sided polyhedron
- DodecahedronGeometry - 12-sided polyhedron
- IcosahedronGeometry - 20-sided polyhedron

## Export Formats

### STL (Stereolithography)
- Best for 3D printing
- Contains triangulated mesh data
- Binary or ASCII format
- No color information

### OBJ (Wavefront)
- Universal 3D format
- Text-based
- Contains vertices, normals, faces
- Widely supported by 3D software

### JSON (Three.js)
- Native Three.js scene format
- Contains full scene hierarchy
- Includes materials and geometry
- Can be loaded back into Three.js

## Development

### Running in Development Mode

**Option 1: Using the start script**
```bash
./start.sh
```

**Option 2: Manual start**
```bash
# Terminal 1 - Backend
npm start

# Terminal 2 - Frontend
cd client && npm start
```

### Building for Production

```bash
# Build frontend
cd client
npm run build

# The built files will be in client/build/
# The backend serves these files in production
```

## Security Notes

1. **API Key Protection**
   - API key is stored in `.env` file
   - `.env` is in `.gitignore`
   - Never commit API keys to version control

2. **Code Execution**
   - Generated code is executed using `Function` constructor
   - Only executes code from trusted OpenAI API
   - Sandboxed to Three.js geometry creation

3. **CORS**
   - Enabled for development
   - Configure appropriately for production

## Future Enhancements

Potential improvements:
- Add more export formats (GLTF, FBX, COLLADA)
- Implement model history/gallery
- Add texture and material customization
- Support for importing reference images
- Collaborative editing features
- Model versioning
- Advanced lighting controls
- Animation support
- VR/AR preview modes

## Troubleshooting

### Port Already in Use
If port 5000 or 3000 is already in use:
```bash
# Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Module Not Found
```bash
# Reinstall dependencies
npm run install-all
```

### OpenAI API Errors
- Check API key is valid
- Verify API key has sufficient credits
- Check OpenAI service status

## License

MIT License - See LICENSE file for details
