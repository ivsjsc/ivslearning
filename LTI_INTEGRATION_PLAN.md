# LTI Integration Plan for IVS Learning

## Tổng Quan
LTI (Learning Tools Interoperability) cho phép IVS Learning tích hợp với các nền tảng học tập bên ngoài như Google, Microsoft, Coursera thông qua SSO.

## Cấu Trúc Kiến Trúc

```
IVS Learning (LTI Platform/Consumer)
    ↓ Launch Request (signed with OAuth2)
External Tool Provider (Google/Microsoft/Coursera)
    ↓ Return content (Iframe)
IVS Learning UI
    ↓ Grade Services
External Tool Provider (sync grades back)
```

## Các Bước Triển Khai

### Phase 1: Chuẩn Bí Backend (Cần thiết)

LTI protocol yêu cầu backend server để xử lý:
- OAuth2 signing
- Launch requests
- Grade services sync
- Security validation

**Công nghệ đề xuất:**
- Backend: Node.js + Express hoặc NestJS
- Thư viện LTI: `ltijs` (https://github.com/Cvmcosta/ltijs)
- Auth: Firebase Auth (đã có)

### Phase 2: Đăng Ký Với Đối Tác

#### Google Cloud Training
1. Liên hệ Google Cloud Training Partnership
2. Nhận:
   - Client ID
   - Deployment ID
   - Public Key URL
3. Cấu hình trong Firebase Console

#### Microsoft Learn
1. Đăng ký Microsoft Learn for Partners
2. Nhận:
   - Client ID
   - Tenant ID
   - Client Secret
3. Cấu hình Azure AD integration

### Phase 3: Cài Đặt Thư Viện LTI

```bash
# Backend server (nếu tạo mới)
npm install ltijs express body-parser
```

### Phase 4: Cấu Hình LTI Server

Tạo file backend config cho LTI:

```javascript
// lticonfig.js
const lti = require('ltijs').Providers;
const Lti = require('ltijs').Lti;

// Configure LTI
const lti = new Lti({
  url: 'https://ivslearningtop.web.app',
  consumerKey: process.env.LTI_CONSUMER_KEY,
  consumerSecret: process.env.LTI_CONSUMER_SECRET,
  clientId: process.env.LTI_CLIENT_ID,
  deploymentId: process.env.LTI_DEPLOYMENT_ID,
  platformName: 'IVS Learning',
  platformId: 'ivslearning',
  platformUrl: 'https://ivslearningtop.web.app'
});

// Register platform
lti.registerPlatform({
  url: 'https://ivslearningtop.web.app',
  name: 'IVS Learning',
  clientId: process.env.LTI_CLIENT_ID,
  authenticationCallbackUrl: 'https://ivslearningtop.web.app/api/lti/auth',
  keysetUrl: 'https://ivslearningtop.web.app/.well-known/jwks.json'
});
```

### Phase 5: Cấu Hình CSP và Iframe

Trong `vite.config.ts` hoặc header config:

```typescript
// Content Security Policy
meta: [
  {
    name: 'Content-Security-Policy',
    content: `
      default-src 'self';
      script-src 'self' 'unsafe-inline' 'unsafe-eval' 
        https://*.google.com 
        https://*.microsoft.com 
        https://*.coursera.com;
      frame-src 'self' 
        https://*.google.com 
        https://*.microsoft.com 
        https://*.coursera.com;
      connect-src 'self' 
        https://*.firebaseio.com 
        https://*.googleapis.com;
    `.replace(/\s+/g, ' ')
  }
]
```

### Phase 6: UI Components

Tạo component LTI Course Launcher:

```typescript
// components/LTICourseLauncher.tsx
interface LTIProps {
  courseId: string;
  provider: 'google' | 'microsoft' | 'coursera';
  title: string;
}

export const LTICourseLauncher: React.FC<LTIProps> = ({
  courseId,
  provider,
  title
}) => {
  const [launching, setLaunching] = useState(false);
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);

  const handleLaunch = async () => {
    setLaunching(true);
    try {
      // Call backend to generate LTI launch URL
      const response = await fetch('/api/lti/launch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId, provider })
      });
      const data = await response.json();
      setIframeUrl(data.launchUrl);
    } catch (error) {
      console.error('LTI launch error:', error);
    } finally {
      setLaunching(false);
    }
  };

  return (
    <div className="bg-slate-900/50 border border-white/5 rounded-[2.5rem] p-6">
      <h3 className="text-lg font-black uppercase text-white mb-4">{title}</h3>
      
      {!iframeUrl ? (
        <button
          onClick={handleLaunch}
          disabled={launching}
          className="ivs-button-secondary w-full"
        >
          {launching ? 'Đang khởi động...' : 'Bắt đầu học'}
        </button>
      ) : (
        <iframe
          src={iframeUrl}
          className="w-full h-[600px] rounded-2xl border border-white/10"
          allow="camera; microphone; fullscreen"
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
        />
      )}
    </div>
  );
};
```

### Phase 7: Firebase Cloud Functions (Alternative)

Nếu không muốn tạo backend riêng, dùng Firebase Cloud Functions:

```javascript
// functions/lti/index.js
const { onRequest } = require('firebase-functions/v2/https');
const lti = require('ltijs').Lti;

exports.ltiLaunch = onRequest(async (req, res) => {
  const { courseId, provider } = req.body;
  
  // Generate LTI launch request
  const launchUrl = await generateLTILaunchUrl(courseId, provider);
  
  res.json({ launchUrl });
});
```

## Environment Variables cần thiết

Thêm vào `.env.local`:

```env
# LTI Configuration
LTI_CONSUMER_KEY=your_consumer_key
LTI_CONSUMER_SECRET=your_consumer_secret
LTI_CLIENT_ID=your_client_id
LTI_DEPLOYMENT_ID=your_deployment_id
LTI_PLATFORM_ID=ivslearning

# Google LTI
GOOGLE_LTI_CLIENT_ID=your_google_client_id
GOOGLE_LTI_DEPLOYMENT_ID=your_google_deployment_id

# Microsoft LTI
MICROSOFT_LTI_CLIENT_ID=your_microsoft_client_id
MICROSOFT_LTI_TENANT_ID=your_microsoft_tenant_id
```

## Bước Tiếp Theo (Action Items)

### Cấp độ 1: Chuẩn bị (Ngay lập tức)
- [ ] Liên hệ Google Cloud Training Partnership
- [ ] Liên hệ Microsoft Learn for Partners
- [ ] Đăng ký LTI credentials
- [ ] Tạo backend server (Express/NestJS)
- [ ] Cài đặt thư viện ltijs

### Cấp độ 2: Phát triển (1-2 tuần)
- [ ] Cấu hình LTI server
- [ ] Tạo API endpoints cho launch requests
- [ ] Implement grade services sync
- [ ] Cấu hình CSP headers
- [ ] Tạo UI components

### Cấp độ 3: Testing (1 tuần)
- [ ] Test với sandbox environment
- [ ] Test launch requests
- [ ] Test grade sync
- [ ] Test security (OAuth2 signing)
- [ ] Load testing

### Cấp độ 4: Production (1 tuần)
- [ ] Deploy backend server
- [ ] Configure production credentials
- [ ] Setup monitoring
- [ ] Configure error tracking
- [ ] User acceptance testing

## Lưu ý Quan Trọng

1. **Bảo mật:**
   - LTI v1.3 sử dụng OAuth2 + OpenID Connect
   - Public/Private key signing là bắt buộc
   - Không bao giờ expose secrets ở frontend

2. **Performance:**
   - LTI launch requests có thể chậm
   - Cần loading states trong UI
   - Cache launch URLs khi có thể

3. **Cross-Origin:**
   - Cấu hình CORS đúng
   - CSP headers cần allow frame-src
   - Test trên multiple browsers

4. **Firebase Limitations:**
   - Cloud Functions có timeout (60s cho Blaze plan)
   - LTI grade sync có thể cần lâu hơn
   - Cân nhắc dùng dedicated server cho production

## Resources

- LTI Specification: https://www.imsglobal.org/lti
- ltijs Documentation: https://github.com/Cvmcosta/ltijs
- Google Cloud Training: https://cloud.google.com/training
- Microsoft Learn: https://learn.microsoft.com/partners

## Chi phí Ước tính

- Backend server: $10-50/tháng (VPS hoặc Firebase Functions)
- LTI provider fees: Tùy đối tác (Google/Microsoft thường miễn phí cho partners)
- Development time: 4-6 tuần
- Maintenance: Ongoing

## Kết Luận

LTI integration là một dự án lớn đòi hỏi backend infrastructure. Khuyến nghị:
1. Bắt đầu với 1 provider (Google hoặc Microsoft)
2. Sử dụng sandbox environment trước
3. Test kỹ lưỡng security và performance
4. Monitor grade sync accuracy
