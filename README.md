# Prashd Auto Daybook

A comprehensive Khatabook/Zoho Daybook-like application for managing financial transactions with advanced reporting capabilities.

## Features

### Core Features
- **User Authentication**: Secure login and registration system
- **Transaction Management**: Add, edit, and delete transactions
- **Customer Management**: Track customer information and contact details
- **Real-time Dashboard**: Live statistics and transaction overview
- **Search & Filter**: Advanced filtering by date, customer, type, and payment method

### Enhanced Reporting System
- **Date Range Reports**: Generate reports for any date range
- **Quick Date Filters**: 
  - Today
  - This Week
  - This Month
  - Last Month
  - This Year
- **Advanced Filtering**: Filter report data by customer name, transaction type, and payment method
- **PDF Export**: Download comprehensive PDF reports with professional formatting
- **Excel Export**: Export data to CSV format for further analysis
- **Real-time Summary**: Live calculation of totals and balances

### Report Features
- **Summary Statistics**: Total credit, debit, net balance, and transaction count
- **Detailed Transaction Table**: Complete transaction details with formatting
- **Professional PDF Layout**: 
  - Company header with logo
  - Date range and generation timestamp
  - Color-coded transaction types
  - Alternating row colors
  - Proper table formatting
  - Summary section with totals
- **Mobile Responsive**: Optimized for all device sizes

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd prashd-auto-daybook
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp env.example .env
# Edit .env with your configuration
```

4. Start the application:
```bash
npm start
```

## Usage

### Generating Reports

1. **Navigate to Reports Tab**: Click on the "Reports" tab in the dashboard
2. **Select Date Range**: 
   - Use the date inputs to select custom date range
   - Or use quick filters (Today, This Week, etc.)
3. **Generate Report**: Click "Generate Report" to load data
4. **Apply Filters** (Optional): Use additional filters to refine the data
5. **Export**: Download PDF or Excel format

### Date Filtering Options

- **Custom Range**: Select any start and end date
- **Today**: Current day's transactions
- **This Week**: From Sunday to current day
- **This Month**: From 1st of current month to today
- **Last Month**: Complete previous month
- **This Year**: From January 1st to today

### Advanced Filtering

After generating a report, you can further filter the data:
- **Customer Search**: Search by customer name
- **Transaction Type**: Filter by Credit or Debit only
- **Payment Method**: Filter by payment type (Cash, Bank, UPI, Card, Other)

### PDF Report Features

The generated PDF includes:
- Professional header with company branding
- Date range and generation timestamp
- Summary section with totals
- Detailed transaction table with:
  - Color-coded transaction types (Green for Credit, Red for Debit)
  - Alternating row colors for better readability
  - Proper column formatting
  - Truncated text for long entries
- Footer with system information

## API Endpoints

### Reports
- `GET /api/transactions/report` - Generate date range report
- `POST /api/transactions/report/pdf` - Download PDF report
- `GET /api/transactions/stats/summary` - Get summary statistics

### Transactions
- `GET /api/transactions` - Get all transactions with filters
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction

## Technologies Used

- **Backend**: Node.js, Express.js, MongoDB
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **PDF Generation**: PDFKit
- **Date Handling**: Moment.js
- **Authentication**: JWT, bcryptjs

## File Structure

```
prashd-auto-daybook/
├── models/
│   ├── Transaction.js
│   └── User.js
├── routes/
│   ├── auth.js
│   └── transactions.js
├── public/
│   ├── dashboard.html
│   ├── dashboard.js
│   ├── styles.css
│   └── auth.js
├── server.js
├── package.json
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions, please contact the development team.

## 🎨 Design

- **Color Scheme**: Red, White, and Black theme
- **Modern UI**: Clean, responsive design with smooth animations
- **User Experience**: Intuitive interface with easy navigation

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **CORS** - Cross-origin resource sharing
- **Body-parser** - Request body parsing

### Frontend
- **HTML5** - Structure
- **CSS3** - Styling with modern features
- **JavaScript (ES6+)** - Client-side functionality
- **Font Awesome** - Icons
- **Google Fonts (Inter)** - Typography

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd prashd-auto-daybook
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Environment Configuration
1. Copy the environment example file:
```bash
cp env.example .env
```

2. Edit `.env` file with your MongoDB connection string:
```env
MONGODB_URI=mongodb://localhost:27017/prashd-daybook
PORT=3000
NODE_ENV=development
```

### Step 4: Start MongoDB
Make sure MongoDB is running on your system:
```bash
# For local MongoDB installation
mongod

# Or if using MongoDB Atlas, use your connection string
```

### Step 5: Run the Application
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

### Step 6: Access the Application
Open your browser and navigate to:
```
http://localhost:3000
```

## 📁 Project Structure

```
prashd-auto-daybook/
├── models/
│   ├── Transaction.js      # Transaction data model
│   └── Customer.js         # Customer data model
├── routes/
│   ├── transactions.js     # Transaction API routes
│   └── customers.js        # Customer API routes
├── public/
│   ├── index.html          # Main HTML file
│   ├── styles.css          # CSS styles
│   └── script.js           # Frontend JavaScript
├── server.js               # Main server file
├── package.json            # Dependencies and scripts
├── env.example             # Environment variables example
└── README.md               # Project documentation
```

## 🔧 API Endpoints

### Transactions
- `GET /api/transactions` - Get all transactions with pagination
- `GET /api/transactions/:id` - Get transaction by ID
- `POST /api/transactions` - Create new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/stats/summary` - Get transaction statistics

### Customers
- `GET /api/customers` - Get all customers with pagination
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer
- `GET /api/customers/:id/transactions` - Get customer transactions
- `GET /api/customers/:id/balance` - Get customer balance
- `GET /api/customers/outstanding/balances` - Get outstanding balances

## 💡 Usage Guide

### Adding a Transaction
1. Click "Add Transaction" button
2. Fill in customer details (name and phone)
3. Select transaction type (Credit/Debit)
4. Enter amount and description
5. Choose payment method
6. Set transaction date (defaults to current time)
7. Click "Add Transaction"

### Managing Customers
1. Click "Add Customer" to create new customer profiles
2. View customer list in the Customers tab
3. See customer balances and transaction history
4. Search customers by name or phone number
5. **Delete customers using the delete button with confirmation modal**

### Deleting Customers
1. Navigate to the Customers tab
2. Find the customer you want to delete
3. Click the "Delete" button next to the customer
4. Confirm the deletion in the warning modal
5. The customer and all associated data will be permanently removed

### Viewing Reports
1. Navigate to the Reports tab
2. View outstanding balances
3. Check recent activity
4. Monitor financial summaries

## 🔒 Security Features

- Input validation and sanitization
- MongoDB injection protection
- CORS configuration
- Error handling and logging

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
1. Set environment variables for production
2. Install dependencies: `npm install --production`
3. Start the server: `npm start`

### Docker Deployment (Optional)
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team

## 🔄 Updates

Stay updated with the latest features and improvements by regularly pulling from the main branch.

---

**Prashd Auto Daybook** - Your trusted financial companion for managing transactions and customer relationships. 
 