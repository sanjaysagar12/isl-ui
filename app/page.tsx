"use client";

import { useState, useEffect, useRef } from 'react';
import SequentialFBXViewer from '../components/SequentialFBXViewer';

export default function FBXTestPage() {
  const [inputText, setInputText] = useState("hi hello bye");
  const [modelPaths, setModelPaths] = useState([
    "/hi.fbx",
    "/hello.fbx", 
    "/bye.fbx"
  ]);
  
  // Speech recognition states
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<any>(null);

  // Check for speech recognition support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setSpeechSupported(true);
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          let finalTranscript = '';
          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            } else {
              interimTranscript += transcript;
            }
          }

          const fullTranscript = finalTranscript || interimTranscript;
          setTranscript(fullTranscript);
          if (finalTranscript) {
            setInputText(fullTranscript.trim());
            handleInputChange(fullTranscript.trim());
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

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

  // Toggle speech recognition
  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript("");
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  // Clear input and models
  const clearInput = () => {
    setInputText("");
    setModelPaths([]);
    setTranscript("");
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          Voice-to-Animation FBX Viewer
        </h1>

        {/* Input Section */}
        <div className="bg-white rounded-lg shadow-xl p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Enter Text or Speak to Convert to Animations
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-4">
              <div className="flex-1">
                <label htmlFor="textInput" className="block text-sm font-medium text-gray-700 mb-2">
                  Text Input (words will be converted to .fbx files)
                </label>
                <div className="relative">
                  <input
                    id="textInput"
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type here or use the microphone to speak..."
                    className="w-full px-4 py-2 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {isListening && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <div className="flex space-x-1">
                        <div className="w-1 h-4 bg-red-500 rounded-full animate-pulse"></div>
                        <div className="w-1 h-4 bg-red-500 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                        <div className="w-1 h-4 bg-red-500 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 transition-colors"
                >
                  Update Models
                </button>
                
                {speechSupported && (
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`px-6 py-2 font-medium rounded-lg transition-colors focus:ring-2 ${
                      isListening
                        ? 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500'
                        : 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500'
                    }`}
                  >
                    {isListening ? (
                      <>
                        <svg className="inline w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 2a4 4 0 00-4 4v4a4 4 0 008 0V6a4 4 0 00-4-4zM6 6a4 4 0 118 0v4a4 4 0 11-8 0V6z" clipRule="evenodd" />
                          <path d="M3 9a1 1 0 011-1h1a1 1 0 110 2H4a1 1 0 01-1-1zM15 9a1 1 0 011-1h1a1 1 0 110 2h-1a1 1 0 01-1-1z" />
                        </svg>
                        Stop Listening
                      </>
                    ) : (
                      <>
                        <svg className="inline w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                        </svg>
                        Start Voice Input
                      </>
                    )}
                  </button>
                )}
                
                <button
                  type="button"
                  onClick={clearInput}
                  className="px-6 py-2 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
            
            {/* Speech recognition status */}
            {speechSupported ? (
              <div className="text-sm">
                {isListening ? (
                  <div className="flex items-center text-red-600">
                    <div className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></div>
                    <span className="font-medium">Listening... Speak now!</span>
                    {transcript && (
                      <span className="ml-2 text-gray-600">Hearing: "{transcript}"</span>
                    )}
                  </div>
                ) : (
                  <div className="text-gray-600">
                    🎤 Voice input ready - Click "Start Voice Input" to begin speaking
                  </div>
                )}
              </div>
            ) : (
              <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
                ⚠️ Voice input not supported in this browser. Try Chrome, Edge, or Safari for voice features.
              </div>
            )}
            
            <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
              <p className="mb-1">
                <strong>Current input:</strong> "{inputText}"
              </p>
              <p>
                <strong>Generated models:</strong> {modelPaths.length > 0 ? modelPaths.map(path => path.split('/').pop()).join(', ') : 'None'}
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
              Voice-enabled FBX model loading with speech recognition and text input
            </p>
            <p className="text-sm text-gray-500">
              Speak naturally or type words to generate corresponding sign language animations
            </p>
            <div className="mt-2 flex justify-center gap-4 text-xs text-gray-400">
              <span>🔄 Auto-cycling enabled</span>
              <span>🎮 Interactive controls</span>
              <span>🎬 Animation playback</span>
              <span>🎤 Voice input</span>
              <span>✏️ Text-to-model conversion</span>
            </div>
          </div>
        </div>

        {/* Voice Input & Text Processing Guide */}
        <div className="mt-8 bg-white rounded-lg shadow-xl p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Voice Input & Text-to-Animation Guide
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-blue-700 mb-2">🎤 Voice Input</h4>
                <ul className="text-gray-600 space-y-1">
                  <li>• Click "Start Voice Input" to begin</li>
                  <li>• Speak clearly and naturally</li>
                  <li>• Real-time speech recognition</li>
                  <li>• Automatic text conversion</li>
                  <li>• Works in Chrome, Edge, Safari</li>
                </ul>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-green-700 mb-2">📝 Text Processing</h4>
                <ul className="text-gray-600 space-y-1">
                  <li>• Input converted to lowercase</li>
                  <li>• Words separated by spaces</li>
                  <li>• Special characters removed</li>
                  <li>• Each word becomes .fbx file</li>
                  <li>• Real-time preview available</li>
                </ul>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-purple-700 mb-2">🎬 Animation Flow</h4>
                <ul className="text-gray-600 space-y-1">
                  <li>• Models load automatically</li>
                  <li>• 6-second auto-transitions</li>
                  <li>• Manual navigation available</li>
                  <li>• Continuous animation loop</li>
                  <li>• Error fallback with placeholders</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-800 mb-2">💡 Usage Examples</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <strong className="text-blue-700">Voice:</strong> "Hello, how are you today?"<br/>
                <strong className="text-green-700">Result:</strong> hello.fbx → how.fbx → are.fbx → you.fbx → today.fbx
              </div>
              <div>
                <strong className="text-blue-700">Voice:</strong> "Thank you very much"<br/>
                <strong className="text-green-700">Result:</strong> thank.fbx → you.fbx → very.fbx → much.fbx
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-xl p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Quick Test Phrases
          </h2>
          
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-3">
                Try these preset phrases with voice or click to use them directly:
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  "hi hello bye",
                  "good morning",
                  "thank you",
                  "yes no maybe",
                  "love peace joy",
                  "how are you",
                  "nice to meet you",
                  "have a good day"
                ].map((preset, index) => (
                  <button
                    key={index}
                    onClick={() => handleInputChange(preset)}
                    className="px-3 py-2 text-sm bg-gradient-to-r from-blue-100 to-purple-100 text-gray-700 rounded-lg hover:from-blue-200 hover:to-purple-200 transition-colors border border-gray-200"
                  >
                    🎯 {preset}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
              <h4 className="font-semibold text-amber-800 mb-2">🔊 Voice Input Tips</h4>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>• Speak at normal pace - not too fast or slow</li>
                <li>• Pause briefly between words for better recognition</li>
                <li>• Use common words for best FBX model availability</li>
                <li>• Click "Stop Listening" when finished speaking</li>
                <li>• Check microphone permissions if voice input doesn't work</li>
              </ul>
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