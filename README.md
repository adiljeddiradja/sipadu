# Panduan Kinerja - Aplikasi Internal Kantor

Aplikasi web untuk mengelola dokumen panduan kinerja kantor dengan sistem role-based access control.

## 🚀 Fitur Utama

- ✅ Autentikasi dengan 3 role (Admin, Operator, User)
- ✅ CRUD dokumen dengan 4 kategori
- ✅ Upload & download file dokumen
- ✅ Sistem arsip (soft delete & restore)
- ✅ User management (admin only)
- ✅ Audit log tracking
- ✅ Search & filter dokumen
- ✅ Responsive modern UI

## 📋 Kategori Dokumen

1. **Panduan Umum** - Panduan umum kinerja karyawan
2. **SOP** - Standard Operating Procedures
3. **Tata Naskah** - Panduan tata naskah dan administrasi
4. **Peraturan dan Undang-Undang** - Peraturan yang berlaku

## 👥 Role & Permissions

| Role | Permissions |
|------|------------|
| **Admin** | Full access: CRUD dokumen, manage users, manage archive |
| **Operator** | CRUD dokumen (tidak bisa manage users) |
| **User** | Read-only access |

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React
- **Styling**: Vanilla CSS dengan design system modern
- **Backend**: Next.js API Routes
- **Database**: MySQL
- **Authentication**: NextAuth.js
- **File Upload**: Formidable

## 📦 Instalasi

### Prasyarat
- Node.js v18+
- MySQL Server
- npm atau yarn

### Langkah Setup

1. **Install dependencies**
```bash
npm install
```

2. **Setup database MySQL**
```bash
# Buat database
mysql -u root -p -e "CREATE DATABASE panduan_kinerja_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Import schema
mysql -u root -p panduan_kinerja_db < database/schema.sql
```

3. **Generate password hash untuk admin**
```bash
node scripts/generate-password.js
```
Copy hash yang dihasilkan dan update di database:
```sql
UPDATE users SET password = 'HASH_DARI_SCRIPT' WHERE username = 'admin';
```

4. **Setup environment variables**
```bash
# Copy template
copy .env.example .env.local

# Generate NextAuth secret
node scripts/generate-secret.js
```

Edit `.env.local`:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=panduan_kinerja_db

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generated_secret_from_script

UPLOAD_DIR=./uploads
```

5. **Buat folder upload**
```bash
mkdir uploads
```

6. **Jalankan development server**
```bash
npm run dev
```

Buka `http://localhost:3000`

## 🔐 Login Default

- **Username**: `admin`
- **Password**: `admin123`

## 📁 Struktur Project

```
panduan-kinerja-app/
├── app/
│   ├── api/              # API routes
│   ├── auth/             # Authentication pages
│   ├── dashboard/        # Dashboard
│   ├── documents/        # Document management
│   ├── archive/          # Archive management
│   ├── users/            # User management
│   └── layout.js         # Root layout
├── components/           # Reusable components
├── lib/
│   ├── models/           # Database models
│   ├── db.js             # Database connection
│   ├── auth.js           # Auth utilities
│   └── upload.js         # File upload utilities
├── database/
│   └── schema.sql        # Database schema
├── scripts/              # Helper scripts
└── public/               # Static assets
```

## 🎨 Design Features

- Modern gradient backgrounds
- Smooth animations & transitions
- Glassmorphism effects
- Responsive grid layouts
- Interactive hover states
- Professional color palette
- Google Fonts (Inter)

## 🔧 Troubleshooting

### Database Connection Error
- Pastikan MySQL server berjalan
- Periksa kredensial di `.env.local`
- Pastikan database sudah dibuat

### Module Not Found
```bash
npm install
```

### NextAuth Error
Pastikan `NEXTAUTH_SECRET` sudah di-set di `.env.local`

## 📝 API Endpoints

### Authentication
- `POST /api/auth/[...nextauth]` - NextAuth handler

### Documents
- `GET /api/documents` - List documents
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/[id]` - Get document
- `PUT /api/documents/[id]` - Update document
- `DELETE /api/documents/[id]` - Archive document
- `GET /api/documents/[id]/download` - Download file

### Archive
- `GET /api/archive` - List archived documents
- `POST /api/archive/[id]` - Restore document
- `DELETE /api/archive/[id]` - Permanent delete

### Users
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `PUT /api/users/[id]` - Update user
- `DELETE /api/users/[id]` - Delete user

### Categories
- `GET /api/categories` - List categories

## 📄 License

Internal use only - Aplikasi Internal Kantor

## 👨‍💻 Development

Untuk development:
```bash
npm run dev
```

Untuk production build:
```bash
npm run build
npm start
```

## 🙏 Support

Untuk bantuan atau pertanyaan, hubungi tim IT internal.
