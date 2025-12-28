import { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2, VolumeX, Maximize, Download } from "lucide-react";

const VideoPlayer = ({ src, className = "" }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [error, setError] = useState(false);
  const [isRawFile, setIsRawFile] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    if (src && src.includes('/raw/upload/')) {
      setIsRawFile(true);
    }
  }, [src]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
    setIsMuted(!isMuted);
  };

  const handleVideoError = (e) => {
    console.error("Video playback error:", e);
    setError(true);
  };

  if (!src) return null;

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-base-300 rounded-lg ${className}`}>
        <div className="text-center p-4">
          <p className="text-sm text-base-content/60">Video cannot be played</p>
          <a 
            href={src} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs text-primary hover:underline mt-2 block"
          >
            Download video
          </a>
        </div>
      </div>
    );
  }

  if (isRawFile) {
    return (
      <div className={`relative bg-black rounded-lg overflow-hidden ${className}`}>
        <div className="flex items-center justify-center h-full p-4">
          <div className="text-center">
            <div className="text-4xl mb-3">📹</div>
            <p className="text-sm text-white/80 mb-3">Video File Uploaded</p>
            <a 
              href={src} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-sm btn-primary"
              download
            >
              <Download size={16} className="mr-2" />
              Download Video
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`relative bg-black rounded-lg overflow-hidden ${className}`}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={src}
        className="w-full h-full object-contain"
        muted={isMuted}
        controls={false}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={handleVideoError}
      />
      
      {showControls && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={togglePlay}
                className="text-white hover:text-blue-400 transition-colors"
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </button>
              <button
                onClick={toggleMute}
                className="text-white hover:text-blue-400 transition-colors"
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <a 
                href={src} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white hover:text-blue-400 transition-colors"
                title="Download video"
              >
                <Download size={18} />
              </a>
              <button className="text-white hover:text-blue-400 transition-colors">
                <Maximize size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;