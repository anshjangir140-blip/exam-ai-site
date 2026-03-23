import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, ImagePlus, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (content: string, examMode: string, subject: string, imageBase64?: string, imageMediaType?: string) => void;
  isStreaming: boolean;
  examMode: 'NEET' | 'JEE';
  setExamMode: (mode: 'NEET' | 'JEE') => void;
}

const SUBJECTS = {
  NEET: ['Physics', 'Chemistry', 'Biology'],
  JEE: ['Mathematics', 'Physics', 'Chemistry']
};

export function ChatInput({ onSend, isStreaming, examMode, setExamMode }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[examMode][0]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMediaType, setImageMediaType] = useState<string>('image/jpeg');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSubject(SUBJECTS[examMode][0]);
  }, [examMode]);

  const autoResize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const mediaType = file.type || 'image/jpeg';
    setImageMediaType(mediaType);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setImagePreview(dataUrl);
      // Strip "data:image/...;base64," prefix to get pure base64
      const base64 = dataUrl.split(',')[1];
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);

    // Reset input so same file can be picked again
    e.target.value = '';
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageBase64(null);
  };

  const handleSend = () => {
    const hasText = input.trim();
    const hasImage = !!imageBase64;
    if ((!hasText && !hasImage) || isStreaming) return;

    onSend(
      input.trim() || (hasImage ? 'What is in this image?' : ''),
      examMode,
      subject,
      imageBase64 ?? undefined,
      imageBase64 ? imageMediaType : undefined
    );

    setInput('');
    setImagePreview(null);
    setImageBase64(null);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = (input.trim() || imageBase64) && !isStreaming;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 pb-5 pt-2">
      <div className={cn(
        "rounded-2xl border border-white/8 bg-white/4 backdrop-blur-sm shadow-2xl shadow-black/30 transition-all duration-200",
        "focus-within:border-primary/40 focus-within:bg-white/5 focus-within:shadow-primary/5"
      )}>

        {/* Mode + Subject pills */}
        <div className="flex flex-wrap items-center gap-2 px-4 pt-3 pb-2 border-b border-white/5">
          <div className="flex bg-white/5 rounded-lg p-0.5 border border-white/6">
            {(['NEET', 'JEE'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setExamMode(mode)}
                className={cn(
                  "px-3 py-1 text-xs font-bold tracking-wide rounded-md transition-all",
                  examMode === mode
                    ? "bg-primary text-white shadow-sm"
                    : "text-white/40 hover:text-white/70"
                )}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="w-px h-3.5 bg-white/10" />

          <div className="flex flex-wrap gap-1">
            {SUBJECTS[examMode].map(sub => (
              <button
                key={sub}
                onClick={() => setSubject(sub)}
                className={cn(
                  "px-2.5 py-1 text-xs font-medium rounded-full transition-all border",
                  subject === sub
                    ? "bg-primary/15 text-primary border-primary/30"
                    : "text-white/35 border-transparent hover:text-white/60 hover:bg-white/5"
                )}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>

        {/* Image preview */}
        {imagePreview && (
          <div className="px-4 pt-3 pb-1">
            <div className="relative inline-block group">
              <img
                src={imagePreview}
                alt="Uploaded"
                className="h-24 w-auto max-w-[200px] rounded-xl object-cover border border-white/10 shadow-lg"
              />
              <button
                onClick={removeImage}
                className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-white/15 hover:bg-red-500/80 border border-white/20 flex items-center justify-center transition-all shadow-md"
                title="Remove image"
              >
                <X className="w-3 h-3 text-white" />
              </button>
            </div>
          </div>
        )}

        {/* Text area row */}
        <div className="flex items-end gap-2 px-3 py-2.5">
          {/* Image upload button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isStreaming}
            className={cn(
              "mb-1 w-8 h-8 rounded-xl flex items-center justify-center transition-all shrink-0",
              imagePreview
                ? "text-primary bg-primary/10 border border-primary/30"
                : "text-white/30 hover:text-white/70 hover:bg-white/6"
            )}
            title="Upload image"
          >
            <ImagePlus className="w-4 h-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageSelect}
          />

          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => { setInput(e.target.value); autoResize(); }}
            onKeyDown={handleKeyDown}
            placeholder={imagePreview ? "Ask about this image..." : "Ask a doubt... (e.g., Explain torque in rotational motion)"}
            className="flex-1 max-h-[180px] min-h-[42px] bg-transparent resize-none outline-none text-white/90 placeholder:text-white/25 py-2 px-1 text-sm leading-relaxed"
            rows={1}
            disabled={isStreaming}
          />

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={!canSend}
            className={cn(
              "mb-1 w-8 h-8 rounded-xl flex items-center justify-center shadow-md transition-all duration-200 shrink-0",
              canSend
                ? "bg-primary text-white hover:bg-primary/85 shadow-primary/25"
                : "bg-white/6 text-white/20 cursor-not-allowed"
            )}
          >
            {isStreaming
              ? <Loader2 className="w-4 h-4 animate-spin" />
              : <Send className="w-3.5 h-3.5 ml-0.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
