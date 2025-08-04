"use client";

import FBXViewer from '../../components/FBXViewer';

export default function FBXTestPage() {
    const render = "hi hello bye";
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
          FBX Model Test - Again Animation
        </h1>
        
        <div className="bg-white rounded-lg shadow-xl p-6">
          <div className="h-[600px] w-full">
            <FBXViewer 
              modelPath="/bye.fbx" 
              playAnimation={true}
            />
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-gray-600">
              Testing the again.fbx model with animations
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Check the browser console for loading details and any errors
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}