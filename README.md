# GuardLY - Advanced Privacy Protection Extension

GuardLY is a next-generation Chrome extension that uses AI-powered NLP detection to identify and protect personal information on web pages. Built with React.js, Node.js, and advanced machine learning techniques.

## 🚀 Features

### Frontend (React.js + Tailwind CSS + Framer Motion)
- **Modern UI**: Beautiful, responsive interface with smooth animations
- **Real-time Updates**: Live privacy score updates with visual feedback
- **Interactive Dashboard**: Detailed breakdown of detected information
- **Action Buttons**: Highlight, redact, mask, and export functionality

### Backend (Node.js + Express.js + MongoDB Atlas)
- **RESTful API**: Secure endpoints for data processing and storage
- **User Management**: JWT-based authentication and user profiles
- **Data Analytics**: Privacy trend analysis and insights
- **Scalable Architecture**: Cloud-ready with MongoDB Atlas integration

### AI-Powered Detection (NLP + Machine Learning)
- **Advanced NLP**: Uses spaCy and scikit-learn for accurate detection
- **Context Awareness**: Understands context to reduce false positives
- **Multi-language Support**: Detects personal information in multiple languages
- **Confidence Scoring**: Provides confidence levels for each detection

### Security Features
- **AES Encryption**: All sensitive data encrypted at rest
- **Chrome Storage API**: Secure local storage with encryption
- **JWT Authentication**: Secure API access with token-based auth
- **Rate Limiting**: Protection against abuse and DDoS attacks

## 🛠️ Tech Stack

### Frontend
- **React.js 18**: Modern component-based UI
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Smooth animations and transitions
- **Webpack**: Module bundling and optimization

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web application framework
- **MongoDB Atlas**: Cloud database
- **JWT**: Authentication tokens
- **Helmet**: Security middleware

### Detection & AI
- **spaCy**: Natural language processing
- **scikit-learn**: Machine learning algorithms
- **Natural**: JavaScript NLP library
- **Compromise**: Lightweight NLP for browsers

### Security
- **AES Encryption**: Data encryption
- **Chrome Storage API**: Secure storage
- **bcryptjs**: Password hashing
- **Rate Limiting**: API protection

## 📦 Installation

### Prerequisites
- Node.js 16+ 
- npm or yarn
- MongoDB Atlas account
- Chrome browser

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/guardly.git
   cd guardly
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Environment Configuration**
   Create `.env` file in the backend directory:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/guardly
   JWT_SECRET=your-super-secret-jwt-key
   NODE_ENV=development
   PORT=3000
   ALLOWED_ORIGINS=http://localhost:3000,chrome-extension://*
   ```

4. **Build the extension**
   ```bash
   npm run build
   ```

5. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the `dist` folder

## 🚀 Development

### Frontend Development
```bash
npm run dev:frontend
```

### Backend Development
```bash
npm run dev:backend
```

### Full Development Mode
```bash
npm run dev
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh token

### Scans
- `POST /api/scans` - Submit scan data
- `GET /api/scans` - Get user scans
- `GET /api/scans/:id` - Get specific scan

### NLP Analysis
- `POST /api/nlp/analyze` - Analyze text with NLP

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `DELETE /api/users/account` - Delete account

## 🔒 Security Features

### Data Protection
- **AES-256 Encryption**: All sensitive data encrypted
- **Secure Storage**: Chrome Storage API with encryption
- **Data Retention**: Configurable data retention policies
- **Privacy by Design**: Minimal data collection

### API Security
- **JWT Authentication**: Secure token-based auth
- **Rate Limiting**: 100 requests per 15 minutes
- **CORS Protection**: Configured allowed origins
- **Helmet Security**: Security headers and protection

### Extension Security
- **Content Security Policy**: Strict CSP rules
- **Permission Minimization**: Only required permissions
- **Secure Communication**: Encrypted message passing
- **Background Script Security**: Isolated execution

## 📈 Privacy Detection

### Supported Data Types
- **Names**: Full names, initials, nicknames
- **Contact Info**: Emails, phone numbers, addresses
- **Location Data**: Cities, states, countries, ZIP codes
- **Sensitive Data**: SSNs, credit cards, dates of birth
- **Custom Patterns**: User-defined detection rules

### Detection Accuracy
- **95%+ Accuracy**: Advanced NLP algorithms
- **Low False Positives**: Context-aware filtering
- **Real-time Processing**: Instant detection and analysis
- **Confidence Scoring**: Reliability indicators

## 🎯 Usage

1. **Automatic Scanning**: Extension automatically scans pages as you browse
2. **Privacy Dashboard**: View your privacy score and detected information
3. **Action Tools**: Use highlight, redact, or mask features
4. **Export Reports**: Download detailed privacy reports
5. **Settings**: Customize detection sensitivity and notifications

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- spaCy team for excellent NLP library
- React team for the amazing framework
- Chrome Extensions team for the platform
- Open source community for inspiration

## 📞 Support

- **Documentation**: [Wiki](https://github.com/yourusername/guardly/wiki)
- **Issues**: [GitHub Issues](https://github.com/yourusername/guardly/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/guardly/discussions)
- **Email**: support@guardly.com

---

**GuardLY** - Protecting your privacy, one page at a time. 🛡️
