import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Play, Pause, Volume2, VolumeX } from "lucide-react";
import Image from "next/image";

interface MediaViewerProps {
  isOpen: boolean;
  onClose: () => void;
  media: {
    id: string;
    type: "image" | "video";
    url: string;
    fileName: string;
    fileSize: number;
    resolution?: string | null;
    duration?: number | null;
  };
  influencer?: {
    instagram: string | null;
  };
  campaign?: {
    name: string;
  };
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function MediaViewer({
  isOpen,
  onClose,
  media,
  influencer,
  campaign,
}: MediaViewerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const handleVideoControl = (action: "play" | "pause" | "mute" | "unmute") => {
    const video = document.querySelector(
      "#media-viewer-video",
    ) as HTMLVideoElement;
    if (!video) return;

    switch (action) {
      case "play":
        video.play();
        setIsPlaying(true);
        break;
      case "pause":
        video.pause();
        setIsPlaying(false);
        break;
      case "mute":
        video.muted = true;
        setIsMuted(true);
        break;
      case "unmute":
        video.muted = false;
        setIsMuted(false);
        break;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-4xl p-0">
        <DialogHeader className="p-4 pb-2">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <DialogTitle className="text-lg font-semibold">
                {media.fileName}
              </DialogTitle>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                {influencer?.instagram && (
                  <span>by @{influencer.instagram}</span>
                )}
                {campaign?.name && <span>Campaign: {campaign.name}</span>}
              </div>
            </div>
            {/* <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button> */}
          </div>
        </DialogHeader>

        <div className="relative flex min-h-[400px] items-center justify-center bg-black">
          {media.type === "image" ? (
            <div className="relative h-full max-h-[60vh] w-full">
              <Image
                src={media.url}
                alt={media.fileName}
                fill
                className="object-contain"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "/placeholder-image.jpg";
                }}
              />
            </div>
          ) : (
            <div className="relative w-full">
              <video
                id="media-viewer-video"
                src={media.url}
                className="max-h-[60vh] w-full object-contain"
                preload="metadata"
                poster={media.url + "#t=1"}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onVolumeChange={(e) => {
                  const video = e.target as HTMLVideoElement;
                  setIsMuted(video.muted);
                }}
              />

              {/* Custom video controls overlay */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    handleVideoControl(isPlaying ? "pause" : "play")
                  }
                  className="bg-black/50 text-white hover:bg-black/70"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    handleVideoControl(isMuted ? "unmute" : "mute")
                  }
                  className="bg-black/50 text-white hover:bg-black/70"
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 pt-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge variant="secondary">{media.type}</Badge>
              <span className="text-sm text-gray-600">
                {formatFileSize(media.fileSize)}
              </span>
              {media.resolution && (
                <span className="text-sm text-gray-600">
                  {media.resolution}
                </span>
              )}
              {media.duration && (
                <span className="text-sm text-gray-600">
                  {formatDuration(media.duration)}
                </span>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
