import { useRef, useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Eraser, RotateCcw, Check } from 'lucide-react';

interface SignatureCanvasProps {
  application: any;
  onSubmit: (signature: string) => void;
  onCancel: () => void;
}

export default function SignatureCanvas({ application, onSubmit, onCancel }: SignatureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 600;
    canvas.height = 200;

    // Set drawing style
    ctx.strokeStyle = '#16a34a'; // Tailwind green-600
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Do NOT fill with white background; keep transparent
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasSignature(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas to transparent
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleSubmit = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasSignature) return;

    // Convert canvas to base64 image
    const signatureData = canvas.toDataURL('image/png');
    onSubmit(signatureData);
  };

  return (
    <div className="space-y-4">
      {/* Application Info */}
      <Card className="p-3 bg-blue-50">
        <h4 className="font-semibold text-gray-900 mb-2">Application Summary</h4>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          <div>
            <span className="text-gray-600">Student: </span>
            <span className="text-gray-900 font-medium">{application.personalDetails.fullName}</span>
          </div>
          <div>
            <span className="text-gray-600">College: </span>
            <span className="text-gray-900 font-medium">{application.collegeDetails.collegeName}</span>
          </div>
          <div>
            <span className="text-gray-600">Course: </span>
            <span className="text-gray-900 font-medium">{application.collegeDetails.courseYear}</span>
          </div>
          <div>
            <span className="text-gray-600">Application ID: </span>
            <span className="font-mono font-medium">{application.applicationId}</span>
          </div>
        </div>
      </Card>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-sm text-blue-900">
          <strong>Instructions:</strong> Please draw your signature in the canvas below using your mouse or touchpad. 
          Click "Clear" to restart or "Submit Signature" when done.
        </p>
      </div>

      {/* Canvas */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="font-semibold text-gray-900">Draw Your Signature</label>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={clearCanvas}
          >
            <RotateCcw className="size-4 mr-2" />
            Clear
          </Button>
        </div>
        <div className="border-2 border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm">
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            className="cursor-crosshair w-full"
            style={{ touchAction: 'none' }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Sign in the white area above
        </p>
      </div>

      {/* Preview - Compact */}
      {hasSignature && (
        <div className="bg-gray-50 border rounded-lg p-3">
          <label className="text-sm font-semibold text-gray-900 mb-2 block">Signature Preview</label>
          <div className="bg-white border rounded p-2 flex justify-center">
            <canvas
              ref={(previewCanvas) => {
                if (previewCanvas && canvasRef.current) {
                  const ctx = previewCanvas.getContext('2d');
                  if (ctx) {
                    previewCanvas.width = 300;
                    previewCanvas.height = 100;
                    ctx.drawImage(canvasRef.current, 0, 0, 300, 100);
                  }
                }
              }}
              className="max-w-full"
            />
          </div>
        </div>
      )}

      {/* Actions - Sticky at bottom */}
      <div className="flex justify-end gap-3 pt-4 pb-2 sticky bottom-0 bg-white border-t mt-4">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit}
          disabled={!hasSignature}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Check className="size-4 mr-2" />
          Submit Signature
        </Button>
      </div>
    </div>
  );
}
