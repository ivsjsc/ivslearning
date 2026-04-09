import React, { useState } from 'react';
import { ExternalLink, Lock, Zap } from 'lucide-react';

interface LTIProps {
  courseId: string;
  provider: 'google' | 'microsoft' | 'coursera';
  title: string;
  description?: string;
}

export const LTICourseLauncher: React.FC<LTIProps> = ({
  courseId,
  provider,
  title,
  description
}) => {
  const [launching, setLaunching] = useState(false);
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);

  const handleLaunch = async () => {
    setLaunching(true);
    try {
      // TODO: Implement actual LTI launch
      // Call backend to generate LTI launch URL
      // const response = await fetch('/api/lti/launch', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ courseId, provider })
      // });
      // const data = await response.json();
      // setIframeUrl(data.launchUrl);
      
      // Placeholder for demo
      setTimeout(() => {
        setIframeUrl('https://example.com/placeholder');
        setLaunching(false);
      }, 2000);
    } catch (error) {
      console.error('LTI launch error:', error);
      setLaunching(false);
    }
  };

  const getProviderIcon = () => {
    switch (provider) {
      case 'google':
        return '🔵';
      case 'microsoft':
        return '🟣';
      case 'coursera':
        return '🎓';
      default:
        return '📚';
    }
  };

  const getProviderName = () => {
    switch (provider) {
      case 'google':
        return 'Google Cloud Training';
      case 'microsoft':
        return 'Microsoft Learn';
      case 'coursera':
        return 'Coursera';
      default:
        return 'External Platform';
    }
  };

  return (
    <div className="bg-slate-900/50 border border-white/5 rounded-[2.5rem] p-6 hover:border-orange-500/30 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{getProviderIcon()}</span>
          <div>
            <h3 className="text-lg font-black uppercase text-white">{title}</h3>
            <p className="text-xs text-slate-400">{getProviderName()}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-slate-500">
          <Lock size={12} />
          <span>SSO Enabled</span>
        </div>
      </div>
      
      {description && (
        <p className="text-sm text-slate-400 mb-4">{description}</p>
      )}
      
      {!iframeUrl ? (
        <button
          onClick={handleLaunch}
          disabled={launching}
          className="ivs-button-secondary w-full flex items-center justify-center gap-2"
        >
          {launching ? (
            <>
              <Zap size={16} className="animate-pulse" />
              Đang khởi động...
            </>
          ) : (
            <>
              <ExternalLink size={16} />
              Bắt đầu học
            </>
          )}
        </button>
      ) : (
        <div className="w-full h-[600px] rounded-2xl border border-white/10 bg-slate-950/50 flex items-center justify-center">
          <div className="text-center p-8">
            <ExternalLink size={48} className="mx-auto mb-4 text-orange-500" />
            <h4 className="text-lg font-black text-white mb-2">LTI Content</h4>
            <p className="text-sm text-slate-400">
              Nội dung từ {getProviderName()} sẽ hiển thị tại đây
            </p>
            <p className="text-xs text-slate-500 mt-4">
              Backend LTI server cần được triển khai để sử dụng tính năng này
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
