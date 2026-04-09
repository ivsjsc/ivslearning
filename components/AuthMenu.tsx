import React from 'react';
import { Facebook, Globe, LogIn, LogOut, Mail, Bell, User as UserIcon } from 'lucide-react';
import OptimizedImage from './OptimizedImage';

type AuthMenuProps = {
  currentUser: any;
  isOpen: boolean;
  authMode: 'login' | 'register';
  authEmail: string;
  authPassword: string;
  authDisplayName: string;
  authError: string;
  authInfo: string;
  emailVerified?: boolean;
  onClose: () => void;
  onToggleOpen: () => void;
  onModeChange: (mode: 'login' | 'register') => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onDisplayNameChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onPasswordReset: () => void;
  onResendVerification: () => void;
  onGoogle: () => void;
  onFacebook: () => void;
  onProfile: () => void;
  onLogout: () => void;
};

const AuthMenu: React.FC<AuthMenuProps> = (props) => {
  const {
    currentUser, isOpen, authMode, authEmail, authPassword, authDisplayName, authError, authInfo, emailVerified,
    onModeChange, onEmailChange, onPasswordChange, onDisplayNameChange, onSubmit, onPasswordReset,
    onResendVerification, onGoogle, onFacebook, onProfile, onLogout
  } = props;

  return (
    <div className="relative">
      {currentUser ? (
        <button onClick={props.onToggleOpen} className="flex items-center gap-3 bg-slate-900/80 border border-white/10 pl-2 pr-4 py-1.5 rounded-2xl hover:bg-slate-800 transition-all">
          <OptimizedImage
            src={currentUser.photoURL || '/images/team/default-avatar.png'}
            alt="avatar"
            className="w-8 h-8 rounded-xl bg-orange-500 object-cover"
            width={32}
            height={32}
          />
          <div className="text-left hidden sm:block">
            <p className="text-[10px] font-black text-slate-100 uppercase truncate max-w-[80px]">{currentUser.displayName}</p>
            <p className="text-[8px] font-bold text-orange-500 uppercase">
              {currentUser.role}{props.currentUser?.emailVerified ? ' • verified' : ' • unverified'}
            </p>
          </div>
        </button>
      ) : (
          <button onClick={props.onToggleOpen} className="flex items-center gap-2 bg-white text-black px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-tight hover:bg-slate-200 transition-all">
            <LogIn size={16} /> Sign In
          </button>
        )}
      {isOpen && (
        <div className="absolute right-0 mt-3 w-[22rem] bg-slate-950 border border-white/10 rounded-[2rem] shadow-2xl p-5 animate-in fade-in zoom-in-95 duration-200">
          {currentUser ? (
            <div className="space-y-3 pt-2">
              <button onClick={onProfile} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 text-sm font-bold transition-all text-slate-300">
                <UserIcon size={18} /> Profile & Settings
              </button>
              {props.currentUser && !emailVerified && (
                <button onClick={onResendVerification} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-amber-500/10 text-amber-300 text-sm font-bold transition-all">
                  <Bell size={18} /> Resend verification email
                </button>
              )}
              <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-rose-500/10 text-rose-500 text-sm font-bold transition-all">
                <LogOut size={18} /> Sign out
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4 pt-2">
              <div className="flex p-1 rounded-2xl bg-white/5">
                <button type="button" onClick={() => onModeChange('login')} className={`flex-1 px-3 py-2 rounded-xl text-sm font-semibold ${authMode === 'login' ? 'bg-white text-black' : 'text-slate-300'}`}>
                  Đăng nhập
                </button>
                <button type="button" onClick={() => onModeChange('register')} className={`flex-1 px-3 py-2 rounded-xl text-sm font-semibold ${authMode === 'register' ? 'bg-white text-black' : 'text-slate-300'}`}>
                  Đăng ký
                </button>
              </div>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest text-center">
                {authMode === 'register' ? 'Tạo tài khoản mới' : 'Đăng nhập bằng email'}
              </p>
              {authMode === 'register' && (
                <input
                  value={authDisplayName}
                  onChange={(e) => onDisplayNameChange(e.target.value)}
                  className="w-full bg-slate-900/70 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none"
                  placeholder="Họ tên hiển thị"
                />
              )}
              <input
                value={authEmail}
                onChange={(e) => onEmailChange(e.target.value)}
                type="email"
                className="w-full bg-slate-900/70 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none"
                placeholder="Email"
              />
              <input
                value={authPassword}
                onChange={(e) => onPasswordChange(e.target.value)}
                type="password"
                className="w-full bg-slate-900/70 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none"
                placeholder="Mật khẩu"
              />
              {authError && <p className="text-xs text-rose-400">{authError}</p>}
              {authInfo && <p className="text-xs text-emerald-400">{authInfo}</p>}
              <button type="submit" className="w-full flex items-center justify-center gap-2 px-4 py-4 bg-white text-black rounded-xl text-xs font-black uppercase hover:opacity-90">
                <Mail size={16} /> {authMode === 'register' ? 'Create account' : 'Sign in'}
              </button>
              <button type="button" onClick={onPasswordReset} className="w-full text-xs font-semibold text-slate-300 hover:text-white underline underline-offset-4">
                Quên mật khẩu
              </button>
              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/10" /></div>
                <div className="relative text-center text-[10px] uppercase tracking-[0.3em] text-slate-500"><span className="bg-slate-950 px-2">Hoặc</span></div>
              </div>
              <button type="button" onClick={onGoogle} className="w-full flex items-center gap-3 px-4 py-3 bg-white text-black rounded-xl text-xs font-black uppercase hover:opacity-90">
                <img src="/images/logo/logo-ivslearning-square.png" alt="IVS Learning" className="w-4 h-4" /> Google
              </button>
              <button type="button" onClick={onFacebook} className="w-full flex items-center gap-3 px-4 py-3 bg-[#1877F2] text-white rounded-xl text-xs font-black uppercase hover:opacity-90">
                <Facebook size={16} /> Facebook
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default AuthMenu;
