import React from 'react';
import { 
  GraduationCap, 
  Target, 
  Users, 
  BookOpen, 
  Zap, 
  TrendingUp,
  Shield,
  Globe,
  Lightbulb,
  Award,
  Rocket,
  Heart
} from 'lucide-react';

const AboutPage: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto p-6 space-y-12">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          Về IVS Learning Hub
        </h1>
        <p className="text-xl text-slate-400 max-w-3xl mx-auto">
          Nền tảng học tập suốt đời kết hợp trí tuệ nhân tạo, nơi mọi người đều có thể học, chia sẻ và phát triển cùng nhau.
        </p>
      </div>

      {/* Mission & Vision */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 rounded-2xl p-8 space-y-4">
          <div className="flex items-center gap-3">
            <Target className="w-8 h-8 text-blue-400" />
            <h2 className="text-2xl font-bold text-blue-300">Sứ Mệnh</h2>
          </div>
          <p className="text-slate-300 leading-relaxed">
            Cung cấp nền tảng học tập accessible, hiệu quả và cá nhân hóa cho mọi người, 
            từ học sinh K-12 đến người đi làm, giúp họ đạt được mục tiêu học tập và phát triển sự nghiệp.
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 rounded-2xl p-8 space-y-4">
          <div className="flex items-center gap-3">
            <Rocket className="w-8 h-8 text-purple-400" />
            <h2 className="text-2xl font-bold text-purple-300">Tầm Nhìn</h2>
          </div>
          <p className="text-slate-300 leading-relaxed">
            Trở thành hệ sinh thái học tập số 1 tại Việt Nam, kết nối người học và giáo viên, 
            tạo ra cộng đồng học tập bền vững và thúc đẩy sự đổi mới trong giáo dục.
          </p>
        </div>
      </div>

      {/* How IVS Learning Works */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8 space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <Zap className="w-8 h-8 text-yellow-400" />
          <h2 className="text-3xl font-bold text-yellow-300">Cách IVS Learning Hoạt Động</h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-200">1. Khám Phá</h3>
            <p className="text-slate-400">
              Khám phá các khóa học, lộ trình học tập và tài nguyên đa dạng từ IVS Academy và các đối tác.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-200">2. Học Tập</h3>
            <p className="text-slate-400">
              Theo lộ trình cá nhân hóa, hoàn thành nhiệm vụ và nhận phản hồi tức thì từ AI và giáo viên.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-12 h-12 bg-pink-500/20 rounded-xl flex items-center justify-center">
              <Award className="w-6 h-6 text-pink-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-200">3. Thành Tựu</h3>
            <p className="text-slate-400">
              Nhận chứng chỉ, huy hiệu và theo dõi tiến độ học tập của bạn theo thời gian thực.
            </p>
          </div>
        </div>
      </div>

      {/* Roles Section */}
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8 text-green-400" />
          <h2 className="text-3xl font-bold text-green-300">Vai Trò Trong Hệ Sinh Thái</h2>
        </div>

        {/* Learner Role */}
        <div className="bg-gradient-to-br from-emerald-500/10 to-teal-600/5 border border-emerald-500/20 rounded-2xl p-8">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-emerald-300 mb-2">Learner (Người Học)</h3>
              <p className="text-slate-400">
                Người học là trung tâm của IVS Learning - những người tìm kiếm kiến thức, kỹ năng và phát triển bản thân.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold text-emerald-200 flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                Quyền Lợi
              </h4>
              <ul className="space-y-2 text-slate-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  <span>Truy cập không giới hạn các khóa học và tài nguyên</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  <span>Lộ trình học tập cá nhân hóa bởi AI</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  <span>Hỗ trợ 24/7 từ trợ lý AI Aivy</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  <span>Theo dõi tiến độ và nhận chứng chỉ</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  <span>Tham gia cộng đồng học tập và thảo luận</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-emerald-200 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Nhiệm Vụ
              </h4>
              <ul className="space-y-2 text-slate-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  <span>Hoàn thành các nhiệm vụ học tập theo lộ trình</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  <span>Tương tác với Aivy để giải đáp thắc mắc</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  <span>Tham gia các bài kiểm tra và đánh giá</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  <span>Xây dựng portfolio và chứng nhận kỹ năng</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">•</span>
                  <span>Chia sẻ kinh nghiệm với cộng đồng</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Educator Role */}
        <div className="bg-gradient-to-br from-orange-500/10 to-amber-600/5 border border-orange-500/20 rounded-2xl p-8">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-16 h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Shield className="w-8 h-8 text-orange-400" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-orange-300 mb-2">Educator (Giáo Viên)</h3>
              <p className="text-slate-400">
                Educator là những người tạo ra và chia sẻ kiến thức - giáo viên, chuyên gia, mentor đóng góp vào hệ sinh thái.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold text-orange-200 flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                Quyền Lợi
              </h4>
              <ul className="space-y-2 text-slate-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-orange-400 mt-1">•</span>
                  <span>Tạo và quản lý khóa học riêng</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400 mt-1">•</span>
                  <span>Studio công cụ tạo nội dung giáo dục</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400 mt-1">•</span>
                  <span>Theo dõi tiến độ học viên chi tiết</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400 mt-1">•</span>
                  <span>Phân tích dữ liệu học tập để cải thiện</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400 mt-1">•</span>
                  <span>Xây dựng thương hiệu giáo dục cá nhân</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-orange-200 flex items-center gap-2">
                <Target className="w-5 h-5" />
                Nhiệm Vụ
              </h4>
              <ul className="space-y-2 text-slate-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-orange-400 mt-1">•</span>
                  <span>Thiết kế và tạo nội dung khóa học chất lượng</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400 mt-1">•</span>
                  <span>Hỗ trợ và phản hồi cho học viên</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400 mt-1">•</span>
                  <span>Sử dụng AI để tối ưu hóa việc dạy học</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400 mt-1">•</span>
                  <span>Đánh giá và cấp chứng chỉ cho học viên</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-400 mt-1">•</span>
                  <span>Tham gia cộng đồng Educator để chia sẻ</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Key Features */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8 space-y-6">
        <div className="flex items-center gap-3">
          <Globe className="w-8 h-8 text-cyan-400" />
          <h2 className="text-3xl font-bold text-cyan-300">Tính Năng Nổi Bật</h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-700/30 rounded-xl p-4 space-y-2">
            <Zap className="w-6 h-6 text-yellow-400" />
            <h4 className="font-semibold text-slate-200">AI-Powered</h4>
            <p className="text-sm text-slate-400">Trợ lý AI Aivy hỗ trợ 24/7</p>
          </div>

          <div className="bg-slate-700/30 rounded-xl p-4 space-y-2">
            <Heart className="w-6 h-6 text-pink-400" />
            <h4 className="font-semibold text-slate-200">Cá Nhân Hóa</h4>
            <p className="text-sm text-slate-400">Lộ trình học theo nhu cầu</p>
          </div>

          <div className="bg-slate-700/30 rounded-xl p-4 space-y-2">
            <Award className="w-6 h-6 text-purple-400" />
            <h4 className="font-semibold text-slate-200">Chứng Nhận</h4>
            <p className="text-sm text-slate-400">Chứng chỉ được công nhận</p>
          </div>

          <div className="bg-slate-700/30 rounded-xl p-4 space-y-2">
            <Users className="w-6 h-6 text-blue-400" />
            <h4 className="font-semibold text-slate-200">Cộng Đồng</h4>
            <p className="text-sm text-slate-400">Kết nối người học và giáo viên</p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center space-y-6 py-8">
        <h2 className="text-3xl font-bold text-slate-200">
          Sẵn Sàng Bắt Đầu Hành Trình Học Tập?
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto">
          Tham gia hàng ngàn người học và giáo viên đang xây dựng tương lai giáo dục cùng IVS Learning.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-semibold hover:opacity-90 transition-opacity">
            Đăng Ký Miễn Phí
          </button>
          <button className="px-8 py-3 bg-slate-700 rounded-xl font-semibold hover:bg-slate-600 transition-colors">
            Tìm Hiểu Thêm
          </button>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
