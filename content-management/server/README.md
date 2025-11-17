# Content Management System Backend

A robust backend API for a Content Management System (CMS) built with Node.js, Express, and MongoDB. Features multi-role authentication and comprehensive article management.

## Features

- **Multi-Role Authentication**: Author, Editor, and Admin roles with different permissions
- **Article Management**: Create, read, update, delete articles with draft/published workflow
- **Category Management**: Organize content with hierarchical categories
- **File Uploads**: Support for images and documents with Multer
- **Comments & Likes**: User engagement features
- **SEO Support**: Meta tags and search optimization
- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: Granular permissions for different user types

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Multer** - File uploads
- **CORS** - Cross-origin resource sharing

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. Clone the repository
2. Navigate to the server directory:

   ```bash
   cd content-management/server
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create environment file:

   ```bash
   cp .env.example .env
   ```

5. Update `.env` with your configuration:

   ```env
   MONGODB_URI=mongodb://localhost:27017/content-management
   JWT_SECRET=your-super-secret-jwt-key
   PORT=5000
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `GET /api/auth/users` - Get all users (admin)
- `PUT /api/auth/users/:id/role` - Update user role (admin)
- `PUT /api/auth/users/:id/status` - Activate/deactivate user (admin)

### Articles

- `GET /api/articles` - Get published articles
- `GET /api/articles/:slug` - Get single article
- `POST /api/articles` - Create article (author+)
- `PUT /api/articles/:id` - Update article
- `DELETE /api/articles/:id` - Delete article
- `GET /api/articles/user/my-articles` - Get user's articles
- `GET /api/articles/admin/all` - Get all articles (editor+)
- `POST /api/articles/:id/like` - Like/unlike article
- `POST /api/articles/:id/comments` - Add comment
- `GET /api/articles/:id/comments` - Get article comments

### Categories

- `GET /api/categories` - Get all categories
- `GET /api/categories/:slug` - Get single category
- `POST /api/categories` - Create category (editor+)
- `PUT /api/categories/:id` - Update category (editor+)
- `DELETE /api/categories/:id` - Delete category (editor+)
- `GET /api/categories/admin/all` - Get all categories (editor+)

### Uploads

- `POST /api/uploads/single` - Upload single file
- `POST /api/uploads/multiple` - Upload multiple files
- `DELETE /api/uploads/:filename` - Delete file
- `GET /api/uploads` - Get uploaded files list

### Health Check

- `GET /api/health` - Server health status

## User Roles & Permissions

### Author

- Create and manage their own articles
- Submit articles for approval
- Edit draft articles
- Upload files
- Comment and like articles

### Editor

- All author permissions
- Approve/reject pending articles
- Edit any article
- Publish articles directly
- Manage categories
- View all articles and users

### Admin

- All editor permissions
- Manage user roles
- Activate/deactivate users
- Full system access

## File Upload

The system supports uploading various file types:

- Images: JPG, JPEG, PNG, GIF
- Documents: PDF, DOC, DOCX
- Max file size: 10MB

Uploaded files are stored in the `uploads/` directory and served statically.

## Environment Variables

| Variable        | Description               | Default                                      |
| --------------- | ------------------------- | -------------------------------------------- |
| `PORT`          | Server port               | 5000                                         |
| `MONGODB_URI`   | MongoDB connection string | mongodb://localhost:27017/content-management |
| `JWT_SECRET`    | JWT signing secret        | dev-secret                                   |
| `NODE_ENV`      | Environment mode          | development                                  |
| `MAX_FILE_SIZE` | Maximum file upload size  | 10485760 (10MB)                              |

## Development

### Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests (if implemented)

### Project Structure

```
server/
├── src/
│   ├── index.js              # Main application file
│   ├── middleware/
│   │   ├── auth.js          # Authentication middleware
│   │   └── upload.js        # File upload middleware
│   ├── models/
│   │   ├── User.js          # User model
│   │   ├── Article.js       # Article model
│   │   └── Category.js      # Category model
│   └── routes/
│       ├── auth.js          # Authentication routes
│       ├── articles.js      # Article routes
│       ├── categories.js    # Category routes
│       └── uploads.js       # File upload routes
├── uploads/                 # Uploaded files directory
├── .env.example            # Environment variables template
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
