# AI CAD Model Generator

An AI-powered application that generates 3D CAD models from text descriptions using OpenAI's GPT-4.

## Features

- 🤖 AI-powered model generation from natural language descriptions
- 🎨 Real-time 3D preview using Three.js
- 📦 Multiple export formats (STL, OBJ, JSON)
- 🎯 Support for simple to complex geometries
- 💾 Download models in various formats

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- OpenAI API key

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm run install-all
   ```

3. The `.env` file is already configured with the API key

## Usage

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Open your browser to `http://localhost:3000`

3. Enter a description of the 3D model you want to create

4. Preview the generated model in the 3D viewer

5. Download in your preferred format (STL, OBJ, or JSON)

## Examples

Try these descriptions:
- "A simple cube with rounded edges"
- "A coffee mug with a handle"
- "A gear with 12 teeth"
- "A spiral staircase"
- "A phone stand with 45 degree angle"

## Tech Stack

- **Frontend**: React, Three.js, React Three Fiber
- **Backend**: Node.js, Express
- **AI**: OpenAI GPT-4
- **3D Processing**: Three.js geometry generation

## License

MIT
