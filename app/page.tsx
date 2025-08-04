"use client";

import { useState } from 'react';
import SequentialFBXViewer from '../components/SequentialFBXViewer';

export default function FBXTestPage() {
  const [inputText, setInputText] = useState("hi hello bye");
  const [modelPaths, setModelPaths] = useState([
    "/hi.fbx",
    "/hello.fbx", 
    "/bye.fbx"
  ]);

  // Function to convert text input to FBX model paths
  const handleInputChange = (text: string) => {
    setInputText(text);
    
    // Split text into words and convert to FBX paths
    const words = text
      .toLowerCase()
      .trim()
      .split(/\s+/) // Split by whitespace
      .filter(word => word.length > 0) // Remove empty strings
      .map(word => word.replace(/[^a-zA-Z0-9]/g, '')); // Remove special characters
    
    const newModelPaths = words.map(word => `/${word}.fbx`);
    setModelPaths(newModelPaths);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleInputChange(inputText);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          Dynamic FBX Model Viewer - Text to Animation
        </h1>

        {/* Input Section */}
        <div className="bg-white rounded-lg shadow-xl p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Enter Text to Convert to Animations
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label htmlFor="textInput" className="block text-sm font-medium text-gray-700 mb-2">
                  Text Input (words will be converted to .fbx files)
                </label>
                <input
                  id="textInput"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Enter words separated by spaces (e.g., 'hi hello bye again')"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="flex items-end">
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition-colors"
                >
                  Update Models
                </button>
              </div>
            </div>
            
            <div className="text-sm text-gray-600">
              <p className="mb-1">
                <strong>Current input:</strong> "{inputText}"
              </p>
              <p>
                <strong>Generated models:</strong> {modelPaths.map(path => path.split('/').pop()).join(', ')}
              </p>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">
              3D Animation Viewer
            </h2>
            <div className="text-sm text-gray-600">
              {modelPaths.length} model{modelPaths.length !== 1 ? 's' : ''} loaded
            </div>
          </div>
          
          <div className="h-[600px] w-full">
            <SequentialFBXViewer
              modelPaths={modelPaths}
              playAnimation={true}
              transitionDuration={6}
              autoTransition={true}
            />
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Current Models ({modelPaths.length})
              </h3>
              <div className="max-h-40 overflow-y-auto">
                <ul className="text-sm text-gray-600 space-y-1">
                  {modelPaths.map((path, index) => (
                    <li key={index} className="flex items-center justify-between px-2 py-1 hover:bg-gray-50 rounded">
                      <span>Model {index + 1}:</span>
                      <span className="font-mono text-blue-600">{path.split('/').pop()}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {modelPaths.length === 0 && (
                <p className="text-gray-400 text-sm">No models loaded</p>
              )}
            </div>
            
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Controls & Features
              </h3>
              <ul className="text-sm text-gray-600 space-y-1 text-left">
                <li>• Auto-transitions every 6 seconds</li>
                <li>• Use Prev/Next buttons to navigate manually</li>
                <li>• Click numbered buttons for direct model selection</li>
                <li>• Drag to rotate, scroll to zoom, right-click to pan</li>
                <li>• All animations play automatically</li>
              </ul>
            </div>
          </div>

          <div className="mt-4 text-center border-t pt-4">
            <p className="text-gray-600 mb-2">
              Dynamic FBX model loading from text input with animations and auto-transitions
            </p>
            <p className="text-sm text-gray-500">
              Type words in the input box above to generate corresponding FBX animations
            </p>
            <div className="mt-2 flex justify-center gap-4 text-xs text-gray-400">
              <span>🔄 Auto-cycling enabled</span>
              <span>🎮 Interactive controls</span>
              <span>🎬 Animation playback</span>
              <span>✏️ Text-to-model conversion</span>
            </div>
          </div>
        </div>

        {/* Text Processing & Usage Guide */}
        <div className="mt-8 bg-white rounded-lg shadow-xl p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            How Text-to-Animation Works
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Text Processing</h4>
                <ul className="text-gray-600 space-y-1">
                  <li>• Input text is converted to lowercase</li>
                  <li>• Words are separated by spaces</li>
                  <li>• Special characters are removed</li>
                  <li>• Each word becomes a .fbx filename</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Examples</h4>
                <div className="bg-gray-50 p-3 rounded space-y-1 font-mono text-xs">
                  <div>"hi hello" → hi.fbx, hello.fbx</div>
                  <div>"Good Morning!" → good.fbx, morning.fbx</div>
                  <div>"I love you" → i.fbx, love.fbx, you.fbx</div>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Usage Tips</h4>
                <ul className="text-gray-600 space-y-1">
                  <li>• Use simple, common words for best results</li>
                  <li>• Each word should have a corresponding .fbx file</li>
                  <li>• Models auto-transition every 6 seconds</li>
                  <li>• Use navigation controls for manual browsing</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Quick Presets</h4>
                <div className="flex flex-wrap gap-2">
                  {[
                    "hi hello bye",
                    "good morning",
                    "thank you",
                    "yes no maybe",
                    "love peace joy"
                  ].map((preset, index) => (
                    <button
                      key={index}
                      onClick={() => handleInputChange(preset)}
                      className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Configuration Options */}
        <div className="mt-8 bg-white rounded-lg shadow-xl p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Configuration Options
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-2">Dynamic Model Paths</h4>
              <p className="text-gray-600">
                Model paths are generated automatically from text input. Each word 
                becomes a .fbx file path with consistent naming convention.
              </p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-2">Transition Duration</h4>
              <p className="text-gray-600">
                Currently set to 6 seconds per model. Can be adjusted to control 
                how long each model is displayed.
              </p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-2">Real-time Updates</h4>
              <p className="text-gray-600">
                Type in the input box and click "Update Models" to instantly 
                change the animation sequence based on your text.
              </p>
            </div>
          </div>
        </div>

        {/* Technical details */}
        <div className="mt-8 bg-gray-800 text-white rounded-lg shadow-xl p-6">
          <h2 className="text-xl font-semibold mb-4">
            Technical Features
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="font-semibold text-green-400 mb-2">Rendering Features</h4>
              <ul className="space-y-1 text-gray-300">
                <li>• Three.js WebGL renderer with antialiasing</li>
                <li>• Soft shadow mapping (PCF)</li>
                <li>• Multi-light setup (ambient, directional, hemisphere)</li>
                <li>• Automatic model scaling and centering</li>
                <li>• Ground plane with shadow receiving</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-blue-400 mb-2">Interaction Features</h4>
              <ul className="space-y-1 text-gray-300">
                <li>• OrbitControls with damping</li>
                <li>• Constrained camera movement</li>
                <li>• Loading progress indicators</li>
                <li>• Error fallback with placeholder geometry</li>
                <li>• Proper cleanup and memory management</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}