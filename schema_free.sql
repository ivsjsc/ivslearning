
-- IVSLearning FREE - PostgreSQL Schema v2.0
-- Tập trung: Học miễn phí, Cơ sở tạo khóa học, Cấp chứng chỉ

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE user_role AS ENUM ('student','institution','admin');
CREATE TYPE course_status AS ENUM ('draft','published','archived');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email CITEXT UNIQUE NOT NULL,
  phone VARCHAR(20),
  password_hash TEXT NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  role user_role NOT NULL DEFAULT 'student',
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- CƠ SỞ GIÁO DỤC tạo khóa học
CREATE TABLE institutions (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  org_name VARCHAR(200) NOT NULL,
  org_type VARCHAR(80), -- Trung tâm, Trường, Doanh nghiệp
  website TEXT,
  logo_url TEXT,
  verification_status VARCHAR(20) DEFAULT 'pending', -- pending, verified
  can_issue_certificates BOOLEAN DEFAULT true,
  ivsacademy_link TEXT DEFAULT 'https://ivsacademy.edu.vn',
  contact_link TEXT DEFAULT 'https://minhtriet.online',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- CURRICULUM & EBOOK
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  institution_id UUID REFERENCES institutions(user_id),
  title VARCHAR(250) NOT NULL,
  slug VARCHAR(250) UNIQUE NOT NULL,
  description TEXT,
  category VARCHAR(80),
  level VARCHAR(40),
  thumbnail_url TEXT,
  language VARCHAR(20) DEFAULT 'vi',
  is_free BOOLEAN DEFAULT true,
  status course_status DEFAULT 'draft',
  total_lessons INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  published_at TIMESTAMPTZ
);

CREATE TABLE modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  position INT NOT NULL
);

CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID REFERENCES modules(id) ON DELETE CASCADE,
  title VARCHAR(250) NOT NULL,
  type VARCHAR(30) DEFAULT 'video', -- video, pdf, text, quiz, assignment
  content_url TEXT,
  content_text TEXT,
  duration_minutes INT,
  is_preview BOOLEAN DEFAULT false,
  position INT NOT NULL
);

-- HỌC VIÊN
CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  progress_percent INT DEFAULT 0,
  UNIQUE(user_id, course_id)
);

CREATE TABLE lesson_progress (
  user_id UUID REFERENCES users(id),
  lesson_id UUID REFERENCES lessons(id),
  completed_at TIMESTAMPTZ DEFAULT now(),
  time_spent_sec INT DEFAULT 0,
  PRIMARY KEY (user_id, lesson_id)
);

-- BÀI TẬP & AI TUTOR
CREATE TABLE assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lesson_id UUID REFERENCES lessons(id),
  title VARCHAR(200),
  instructions TEXT,
  ai_feedback_enabled BOOLEAN DEFAULT true
);

CREATE TABLE submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID REFERENCES assignments(id),
  user_id UUID REFERENCES users(id),
  answer_text TEXT,
  file_url TEXT,
  submitted_at TIMESTAMPTZ DEFAULT now(),
  ai_feedback JSONB
);

CREATE TABLE ai_chats (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  course_id UUID REFERENCES courses(id),
  message TEXT NOT NULL,
  reply TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- CHỨNG CHỈ
CREATE TABLE certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  course_id UUID REFERENCES courses(id),
  institution_id UUID REFERENCES institutions(user_id),
  certificate_code VARCHAR(30) UNIQUE NOT NULL, -- IVS-2026-XXXXXX
  issue_date DATE DEFAULT CURRENT_DATE,
  pdf_url TEXT,
  verify_url TEXT,
  metadata JSONB -- điểm, thời gian học
);

CREATE OR REPLACE FUNCTION generate_cert_code() RETURNS TEXT AS $$
BEGIN
  RETURN 'IVS-' || TO_CHAR(NOW(),'YYYY') || '-' || UPPER(substr(md5(random()::text),1,6));
END;
$$ LANGUAGE plpgsql;

-- PROGRESS ANALYTICS
CREATE TABLE learning_stats (
  user_id UUID REFERENCES users(id),
  date DATE,
  minutes_learned INT DEFAULT 0,
  lessons_completed INT DEFAULT 0,
  PRIMARY KEY (user_id, date)
);

-- INDEX
CREATE INDEX idx_courses_institution ON courses(institution_id);
CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_enrollments_user ON enrollments(user_id);
CREATE INDEX idx_certificates_code ON certificates(certificate_code);
