import React, { useState } from 'react';
import { GraduationCap, X, Check, AlertCircle, Link as LinkIcon, Linkedin, Facebook, Youtube } from 'lucide-react';
import { submitEducatorApplication, type EducatorApplication as EducatorApplicationType } from '../services/educatorService';

interface EducatorApplicationFormProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const EducatorApplicationForm: React.FC<EducatorApplicationFormProps> = ({ onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    phone: '',
    organization: '',
    bio: '',
    expertise: [] as string[],
    website: '',
    linkedin: '',
    facebook: '',
    youtube: ''
  });

  const [expertiseInput, setExpertiseInput] = useState('');

  const handleAddExpertise = () => {
    if (expertiseInput.trim() && !formData.expertise.includes(expertiseInput.trim())) {
      setFormData({ ...formData, expertise: [...formData.expertise, expertiseInput.trim()] });
      setExpertiseInput('');
    }
  };

  const handleRemoveExpertise = (expertise: string) => {
    setFormData({ ...formData, expertise: formData.expertise.filter(e => e !== expertise) });
  };

  const handleSubmit = async () => {
    if (!formData.displayName || !formData.email || !formData.bio || formData.expertise.length === 0) {
      setError('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await submitEducatorApplication({
        displayName: formData.displayName,
        email: formData.email,
        phone: formData.phone || undefined,
        organization: formData.organization || undefined,
        bio: formData.bio,
        expertise: formData.expertise,
        website: formData.website || undefined,
        socialLinks: {
          linkedin: formData.linkedin || undefined,
          facebook: formData.facebook || undefined,
          youtube: formData.youtube || undefined
        }
      });

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Không thể gửi đơn đăng ký');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-white/10 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-slate-900/95 backdrop-blur border-b border-white/10 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <GraduationCap size={24} className="text-purple-400" />
            </div>
            <div>
              <h2 className="text-xl font-black italic uppercase tracking-tighter text-white">
                Đăng Ký Educator
              </h2>
              <p className="text-xs text-slate-400 font-medium">
                Trở thành đối tác tạo khóa học
              </p>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex-1 h-1 rounded-full transition-colors ${
                  step >= s ? 'bg-purple-500' : 'bg-white/10'
                }`}
              />
            ))}
          </div>
          <div className="flex justify-between mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            <span className={step >= 1 ? 'text-purple-400' : ''}>Thông tin cơ bản</span>
            <span className={step >= 2 ? 'text-purple-400' : ''}>Chuyên môn</span>
            <span className={step >= 3 ? 'text-purple-400' : ''}>Xác nhận</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3">
              <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="grid gap-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Họ và tên *</label>
                <input
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  placeholder="Nguyễn Văn A"
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="email@example.com"
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Số điện thoại</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+84 xxx xxx xxx"
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Tổ chức/Công ty</label>
                <input
                  type="text"
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  placeholder="Tên tổ chức"
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                />
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full bg-purple-500 text-white px-6 py-4 rounded-2xl font-black uppercase text-sm tracking-widest hover:bg-purple-600 transition-colors"
              >
                Tiếp Tục
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid gap-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Giới thiệu bản thân *</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Giới thiệu ngắn về kinh nghiệm giảng dạy của bạn..."
                  rows={4}
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all resize-none"
                />
              </div>

              <div className="grid gap-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Lĩnh vực chuyên môn *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={expertiseInput}
                    onChange={(e) => setExpertiseInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddExpertise()}
                    placeholder="Nhấn Enter để thêm"
                    className="flex-1 bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                  />
                  <button
                    onClick={handleAddExpertise}
                    className="px-6 py-4 bg-purple-500/20 text-purple-400 rounded-2xl font-black uppercase text-xs hover:bg-purple-500/30 transition-colors"
                  >
                    Thêm
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.expertise.map((expertise) => (
                    <div
                      key={expertise}
                      className="flex items-center gap-2 px-3 py-2 bg-purple-500/20 text-purple-400 rounded-xl text-sm font-medium"
                    >
                      {expertise}
                      <button
                        onClick={() => handleRemoveExpertise(expertise)}
                        className="hover:text-purple-300"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Website</label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://yourwebsite.com"
                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                />
              </div>

              <div className="grid gap-4">
                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Liên kết xã hội</label>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Linkedin size={16} className="text-blue-500" />
                    <input
                      type="url"
                      value={formData.linkedin}
                      onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                      placeholder="LinkedIn URL"
                      className="flex-1 bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-3 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <Facebook size={16} className="text-blue-600" />
                    <input
                      type="url"
                      value={formData.facebook}
                      onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                      placeholder="Facebook URL"
                      className="flex-1 bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-3 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <Youtube size={16} className="text-red-500" />
                    <input
                      type="url"
                      value={formData.youtube}
                      onChange={(e) => setFormData({ ...formData, youtube: e.target.value })}
                      placeholder="YouTube URL"
                      className="flex-1 bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-3 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-white/5 text-white px-6 py-4 rounded-2xl font-black uppercase text-sm tracking-widest hover:bg-white/10 transition-colors"
                >
                  Quay Lại
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="flex-1 bg-purple-500 text-white px-6 py-4 rounded-2xl font-black uppercase text-sm tracking-widest hover:bg-purple-600 transition-colors"
                >
                  Tiếp Tục
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="p-6 bg-slate-950/50 rounded-2xl space-y-4">
                <h3 className="text-sm font-black uppercase tracking-wider text-purple-400">Xác Nhận Thông Tin</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Họ tên:</span>
                    <span className="font-bold text-white">{formData.displayName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Email:</span>
                    <span className="font-bold text-white">{formData.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Điện thoại:</span>
                    <span className="font-bold text-white">{formData.phone || 'Chưa cung cấp'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tổ chức:</span>
                    <span className="font-bold text-white">{formData.organization || 'Cá nhân'}</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-slate-400">Lĩnh vực chuyên môn:</span>
                    <div className="flex flex-wrap gap-2">
                      {formData.expertise.map((exp) => (
                        <span key={exp} className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded-lg text-xs font-medium">
                          {exp}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
                <p className="text-xs text-amber-400 font-medium">
                  <Check size={14} className="inline mr-2" />
                  Đơn đăng ký của bạn sẽ được xem xét bởi đội ngũ IVS. Thời gian xử lý: 3-5 ngày làm việc.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 bg-white/5 text-white px-6 py-4 rounded-2xl font-black uppercase text-sm tracking-widest hover:bg-white/10 transition-colors"
                  disabled={loading}
                >
                  Quay Lại
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-1 bg-purple-500 text-white px-6 py-4 rounded-2xl font-black uppercase text-sm tracking-widest hover:bg-purple-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loading}
                >
                  {loading ? 'Đang Gửi...' : 'Gửi Đơn'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
