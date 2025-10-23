# Employee Timesheet Tracker

A modern, production-ready React application for tracking employee work hours with a clean and intuitive interface.

## 🚀 Features

### Authentication
- Secure JWT-based authentication
- Login with email and password
- Remember me functionality
- Protected routes with automatic redirect
- Token storage in localStorage

### Timesheet Management
- **Create** new timesheet entries with date, task, hours, and remarks
- **Edit** existing entries with pre-filled forms
- **Delete** entries with confirmation modal
- **List view** with responsive table (desktop) / card view (mobile)
- **Filtering** by date range and task search
- **Total hours** calculation for filtered results
- **Pagination** ready (infinite scroll capable)

### User Experience
- **Dashboard** with statistics (today, this week, this month)
- **Recent entries** quick view
- **Keyboard shortcut**: Press `n` to create a new entry
- **CSV Export** for filtered timesheet data
- **Charts**: Visual representation of hours per day (bar chart)
- **Toast notifications** for all user actions
- **Loading states** and empty states
- **Form validation** with helpful error messages
- **Mobile responsive** design

### Technical Features
- **Mock data mode** for development/demo without backend
- **Axios interceptors** for automatic JWT attachment
- **401 handling** with automatic logout and redirect
- **Reusable components** (Button, Input, Modal, Table, etc.)
- **Date formatting** with date-fns
- **Accessible UI** with proper labels and focus states
- **Tailwind CSS** for modern styling

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone or download the project**

```bash
cd employee-timesheet-tracker
```

2. **Install dependencies**

```bash
npm install
```

3. **Configure environment variables**

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=https://api.example.com
VITE_USE_MOCK_DATA=true
```

**Environment Variables:**
- `VITE_API_BASE_URL`: Your NestJS backend API base URL
- `VITE_USE_MOCK_DATA`: Set to `true` for mock data mode, `false` for real API

4. **Run the development server**

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## 🔌 Connecting to NestJS Backend

### 1. Update Environment Variables

When ready to connect to your real backend, update `.env`:

```env
VITE_API_BASE_URL=https://your-actual-api.com
VITE_USE_MOCK_DATA=false
```

### 2. API Endpoints Expected

The application expects the following endpoints from your NestJS backend:

#### Authentication

**POST** `/auth/login`
```json
// Request
{
  "email": "user@example.com",
  "password": "password123"
}

// Response
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com"
  }
}
```

#### Timesheets

**GET** `/timesheets?from=YYYY-MM-DD&to=YYYY-MM-DD`
```json
// Response (Array)
[
  {
    "id": 1,
    "date": "2024-01-15",
    "task": "Frontend development",
    "hours": 8,
    "remarks": "Completed dashboard",
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
]
```

**GET** `/timesheets/:id`
```json
// Response (Single object)
{
  "id": 1,
  "date": "2024-01-15",
  "task": "Frontend development",
  "hours": 8,
  "remarks": "Completed dashboard"
}
```

**POST** `/timesheets`
```json
// Request
{
  "date": "2024-01-15",
  "task": "Frontend development",
  "hours": 8,
  "remarks": "Completed dashboard" // optional
}

// Response
{
  "id": 1,
  "date": "2024-01-15",
  "task": "Frontend development",
  "hours": 8,
  "remarks": "Completed dashboard",
  "createdAt": "2024-01-15T10:00:00Z",
  "updatedAt": "2024-01-15T10:00:00Z"
}
```

**PUT** `/timesheets/:id`
```json
// Request
{
  "date": "2024-01-15",
  "task": "Frontend development - Updated",
  "hours": 6,
  "remarks": "Modified entry"
}

// Response (Updated object)
{
  "id": 1,
  "date": "2024-01-15",
  "task": "Frontend development - Updated",
  "hours": 6,
  "remarks": "Modified entry",
  "updatedAt": "2024-01-15T15:00:00Z"
}
```

**DELETE** `/timesheets/:id`
```json
// Response
{
  "success": true
}
```

### 3. Authentication Headers

All timesheet endpoints require authentication. The app automatically adds:

```
Authorization: Bearer <jwt_token>
```

### 4. CORS Configuration

Ensure your NestJS backend allows CORS from your frontend URL:

```typescript
// main.ts
app.enableCors({
  origin: 'http://localhost:3000', // Your frontend URL
  credentials: true,
});
```

## 🎨 UI Components

### Reusable Components
- `Button` - Various styles (primary, secondary, outline, danger, ghost)
- `Input` - Text inputs with validation and error states
- `DatePicker` - Date selection with max/min constraints
- `Modal` - Accessible modal dialogs with keyboard support
- `Table` - Responsive table with mobile card view
- `Card` - Container component for content sections
- `Spinner` - Loading indicator
- `ProtectedRoute` - Route wrapper for authentication

## 📱 Responsive Design

The app is fully responsive:
- **Desktop**: Full table view with sidebar navigation
- **Tablet**: Adaptive layout
- **Mobile**: Card-based view, hamburger menu, touch-optimized

## 🎯 Mock Data Mode

For testing and demonstration without a backend:

1. Set `VITE_USE_MOCK_DATA=true` in `.env`
2. The app will use generated mock data
3. All CRUD operations work in memory
4. Includes 30 days of sample timesheet data

### Demo Credentials (Mock Mode)
- **Email**: john.doe@example.com
- **Password**: password

## 🧪 Building for Production

```bash
npm run build
```

The optimized production build will be in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## 📁 Project Structure

```
employee-timesheet-tracker/
├── public/
│   └── vite.svg
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── DatePicker.jsx
│   │   ├── Modal.jsx
│   │   ├── Table.jsx
│   │   ├── Card.jsx
│   │   ├── Spinner.jsx
│   │   ├── Header.jsx
│   │   ├── Sidebar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── contexts/            # React Context providers
│   │   └── AuthContext.jsx
│   ├── layouts/             # Page layouts
│   │   └── DashboardLayout.jsx
│   ├── pages/               # Page components
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── TimesheetsList.jsx
│   │   ├── TimesheetForm.jsx
│   │   └── Profile.jsx
│   ├── services/            # API services
│   │   ├── apiClient.js     # Axios instance with interceptors
│   │   └── mockData.js      # Mock data for development
│   ├── utils/               # Utility functions
│   │   ├── constants.js
│   │   ├── formatters.js
│   │   ├── storage.js
│   │   └── validation.js
│   ├── App.jsx              # Main app component with routing
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── .env.example             # Example environment variables
├── .env                     # Your environment variables
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── README.md
```

## 🔐 Security

- JWT tokens stored in localStorage
- Automatic token attachment to all API requests
- 401 error handling with automatic logout
- Protected routes requiring authentication
- Form validation to prevent invalid data

## ♿ Accessibility

- Proper ARIA labels and roles
- Keyboard navigation support
- Focus states for all interactive elements
- Semantic HTML structure
- Screen reader friendly

## 🎨 Styling

- **Tailwind CSS** for utility-first styling
- **Lucide React** for icons
- Custom color palette with primary blue theme
- Responsive breakpoints (sm, md, lg, xl)
- Dark mode ready (can be implemented)

## 📊 Additional Features

### CSV Export
Export your timesheet data to CSV format for use in Excel or other tools.

### Charts
Visual representation of your work hours using Recharts library.

### Keyboard Shortcuts
- Press `n` anywhere to create a new timesheet entry
- `Escape` to close modals

## 🐛 Troubleshooting

### Issue: "Cannot connect to API"
- Check that `VITE_API_BASE_URL` is correct
- Ensure your backend is running
- Check CORS configuration on backend
- Try mock mode: `VITE_USE_MOCK_DATA=true`

### Issue: "401 Unauthorized"
- Check if token is being sent in headers
- Verify JWT token validity on backend
- Clear localStorage and login again

### Issue: "Styles not loading"
- Run `npm install` to ensure all dependencies are installed
- Check that Tailwind CSS is properly configured
- Clear browser cache

## 📝 License

This project is created for demonstration purposes.

## 👤 Author

Created as a production-ready timesheet tracking solution.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📞 Support

For issues or questions, please create an issue in the repository.

---

**Happy Time Tracking! ⏰**


