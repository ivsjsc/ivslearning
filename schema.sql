-- IVSLearning - PostgreSQL Schema v1.0
-- 4 trụ cột: AI Tutor & Grading, Progress Analytics, Curriculum & Ebook, Teacher Management

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS & ROLES
CREATE TYPE user_role AS ENUM ('student','teacher','partner','admin');
CREATE TYPE user_status AS ENUM ('pending','active','suspended');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email CITEXT UNIQUE,
  phone VARCHAR(20) UNIQUE,
  password_hash TEXT NOT NULL,
  full_name VARCHAR(120),
  role user_role NOT NULL DEFAULT 'student',
  status user_status DEFAULT 'pending',
  avatar_url TEXT,
  province VARCHAR(60),
  goals JSONB DEFAULT '[]', -- ["IELTS","Giao tiếp"]
  created_at TIMESTAMPTZ DEFAULT now(),
  last_login_at TIMESTAMPTZ
);

CREATE TABLE teacher_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  bio TEXT,
  certificates JSONB DEFAULT '[]',
  demo_video_url TEXT,
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  rating DECIMAL(3,2) DEFAULT 0
);

CREATE TABLE partner_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  organization_name VARCHAR(200),
  website TEXT,
  provinces_covered JSONB DEFAULT '[]',
  ivsacademy_link TEXT
);

-- AUTH & SECURITY
CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE login_history (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  ip INET,
  user_agent TEXT,
  success BOOLEAN,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- CURRICULUM & EBOOK
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id UUID REFERENCES users(id),
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(200) UNIQUE NOT NULL,
  description TEXT,
  level VARCHAR(40),
  thumbnail_url TEXT,
  price_cents INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE modules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(200),
  position INT
);

CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_id UUID REFERENCES modules(id) ON DELETE CASCADE,
  title VARCHAR(200),
  type VARCHAR(40), -- video, pdf, scorm, quiz, assignment
  content_url TEXT,
  duration_sec INT,
  position INT
);

CREATE TABLE ebooks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lesson_id UUID REFERENCES lessons(id),
  file_url TEXT,
  pages INT
);

CREATE TABLE ebook_annotations (
  id BIGSERIAL PRIMARY KEY,
  ebook_id UUID REFERENCES ebooks(id),
  user_id UUID REFERENCES users(id),
  page INT,
  highlight TEXT,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ENROLLMENTS & PROGRESS
CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  course_id UUID REFERENCES courses(id),
  enrolled_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ,
  source VARCHAR(40) DEFAULT 'direct' -- vnpay, momo, partner
);

CREATE TABLE lesson_progress (
  user_id UUID REFERENCES users(id),
  lesson_id UUID REFERENCES lessons(id),
  completed_at TIMESTAMPTZ,
  time_spent_sec INT DEFAULT 0,
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE skill_progress (
  user_id UUID REFERENCES users(id),
  course_id UUID REFERENCES courses(id),
  skill VARCHAR(40), -- nghe, noi, doc, viet
  score DECIMAL(5,2),
  updated_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, course_id, skill)
);

-- ASSIGNMENTS & AI GRADING
CREATE TABLE assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lesson_id UUID REFERENCES lessons(id),
  title VARCHAR(200),
  rubric JSONB, -- {"content":40,"grammar":30,"coherence":30}
  ai_grading_enabled BOOLEAN DEFAULT true,
  due_at TIMESTAMPTZ
);

CREATE TABLE submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID REFERENCES assignments(id),
  user_id UUID REFERENCES users(id),
  content_text TEXT,
  file_url TEXT,
  submitted_at TIMESTAMPTZ DEFAULT now(),
  ai_score DECIMAL(5,2),
  ai_feedback JSONB,
  teacher_score DECIMAL(5,2),
  teacher_feedback TEXT,
  status VARCHAR(20) DEFAULT 'submitted' -- submitted, ai_graded, reviewed, returned
);

-- AI TUTOR
CREATE TABLE ai_chats (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  course_id UUID REFERENCES courses(id),
  role VARCHAR(10), -- user, assistant
  message TEXT,
  tokens_used INT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE ai_usage_daily (
  user_id UUID REFERENCES users(id),
  date DATE,
  tokens_used INT DEFAULT 0,
  PRIMARY KEY (user_id, date)
);

-- PAYMENTS
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  course_id UUID REFERENCES courses(id),
  provider VARCHAR(20), -- vnpay, momo, bank
  amount_cents INTEGER,
  status VARCHAR(20), -- pending, success, failed
  provider_ref TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- NOTIFICATIONS
CREATE TABLE notifications (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  channel VARCHAR(20), -- email, zalo, webpush
  title VARCHAR(200),
  body TEXT,
  sent_at TIMESTAMPTZ,
  read_at TIMESTAMPTZ
);

-- INDEXES
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_courses_teacher ON courses(teacher_id);
CREATE INDEX idx_progress_user ON lesson_progress(user_id);
CREATE INDEX idx_submissions_user ON submissions(user_id);