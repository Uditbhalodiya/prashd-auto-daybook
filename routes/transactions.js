const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const moment = require('moment');

// Get all transactions
router.get('/', async (req, res) => {
    try {
        const { page = 1, limit = 50, customerName, type, startDate, endDate } = req.query;
        
        let query = {};
        
        if (customerName) {
            query.customerName = { $regex: customerName, $options: 'i' };
        }
        
        if (type) {
            query.type = type;
        }
        
        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }
        
        const transactions = await Transaction.find(query)
            .sort({ date: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();
            
        const total = await Transaction.countDocuments(query);
        
        res.json({
            transactions,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update transaction
router.put('/:id', async (req, res) => {
    try {
        const oldTransaction = await Transaction.findById(req.params.id);
        if (!oldTransaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }
        
        // Update transaction
        const updatedTransaction = await Transaction.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true }
        );
        
        res.json(updatedTransaction);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Create new transaction
router.post('/', async (req, res) => {
    try {
        const transaction = new Transaction(req.body);
        const savedTransaction = await transaction.save();
        
        res.status(201).json(savedTransaction);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete transaction
router.delete('/:id', async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);
        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }
        
        await Transaction.findByIdAndDelete(req.params.id);
        res.json({ message: 'Transaction deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get transaction statistics
router.get('/stats/summary', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        let dateFilter = {};
        if (startDate || endDate) {
            dateFilter.date = {};
            if (startDate) dateFilter.date.$gte = new Date(startDate);
            if (endDate) dateFilter.date.$lte = new Date(endDate);
        }
        
        const totalCredit = await Transaction.aggregate([
            { $match: { ...dateFilter, type: 'credit' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        
        const totalDebit = await Transaction.aggregate([
            { $match: { ...dateFilter, type: 'debit' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        
        const totalTransactions = await Transaction.countDocuments(dateFilter);
        
        const creditAmount = totalCredit.length > 0 ? totalCredit[0].total : 0;
        const debitAmount = totalDebit.length > 0 ? totalDebit[0].total : 0;
        
        res.json({
            totalCredit: creditAmount,
            totalDebit: debitAmount,
            netAmount: creditAmount - debitAmount,
            totalTransactions
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get recent transactions
router.get('/recent', async (req, res) => {
    try {
        const transactions = await Transaction.find({})
            .sort({ date: -1 })
            .limit(10)
            .exec();
        res.json(transactions);
    } catch (error) {
        console.error('Error in /recent:', error);
        res.status(500).json({ message: error.message });
    }
});

// Generate date range report
router.get('/report', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        if (!startDate || !endDate) {
            return res.status(400).json({ message: 'Start date and end date are required' });
        }
        
        const dateFilter = {
            date: {
                $gte: new Date(startDate),
                $lte: new Date(endDate + 'T23:59:59.999Z')
            }
        };
        
        // Get transactions for the date range
        const transactions = await Transaction.find(dateFilter)
            .sort({ date: -1 })
            .exec();
        
        // Calculate summary statistics
        const totalCredit = await Transaction.aggregate([
            { $match: { ...dateFilter, type: 'credit' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        
        const totalDebit = await Transaction.aggregate([
            { $match: { ...dateFilter, type: 'debit' } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        
        const creditAmount = totalCredit.length > 0 ? totalCredit[0].total : 0;
        const debitAmount = totalDebit.length > 0 ? totalDebit[0].total : 0;
        
        const summary = {
            totalCredit: creditAmount,
            totalDebit: debitAmount,
            netBalance: creditAmount - debitAmount,
            transactionCount: transactions.length,
            startDate: startDate,
            endDate: endDate
        };
        
        res.json({
            summary,
            transactions
        });
    } catch (error) {
        console.error('Error in /report:', error);
        res.status(500).json({ message: error.message });
    }
});

// Get transaction by ID
// This needs to be after other specific GET routes to avoid conflicts (e.g. /recent)
router.get('/:id', async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);
        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }
        res.json(transaction);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Generate PDF report
router.post('/report/pdf', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const { transactions, summary } = req.body;
        
        if (!startDate || !endDate) {
            return res.status(400).json({ message: 'Start date and end date are required' });
        }
        
        // Generate PDF
        const PDFDocument = require('pdfkit');
        const doc = new PDFDocument({
            size: 'A4',
            margin: 50
        });
        
        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="Prashd_Auto_Report_${startDate}_to_${endDate}.pdf"`);
        
        // Pipe PDF to response
        doc.pipe(res);
        
        // Add header
        doc.fontSize(24).font('Helvetica-Bold').text('Prashd Auto Daybook Report', { align: 'center' });
        doc.moveDown(0.5);
        doc.fontSize(14).font('Helvetica').text(`Period: ${moment(startDate).format('DD/MM/YYYY')} to ${moment(endDate).format('DD/MM/YYYY')}`, { align: 'center' });
        doc.moveDown(0.5);
        doc.fontSize(10).text(`Generated on: ${moment().format('DD/MM/YYYY HH:mm')}`, { align: 'center' });
        doc.moveDown(2);
        
        // Summary section
        doc.fontSize(16).font('Helvetica-Bold').text('Summary', { underline: true });
        doc.moveDown(0.5);
        
        const summaryY = doc.y;
        doc.fontSize(12).font('Helvetica');
        doc.text('Total Credit:', 50, summaryY);
        doc.text(`₹${summary.totalCredit.toLocaleString('en-IN')}`, 200, summaryY);
        
        doc.text('Total Debit:', 50, summaryY + 20);
        doc.text(`₹${summary.totalDebit.toLocaleString('en-IN')}`, 200, summaryY + 20);
        
        doc.text('Net Balance:', 50, summaryY + 40);
        const netBalance = summary.netBalance;
        doc.text(`₹${netBalance.toLocaleString('en-IN')}`, 200, summaryY + 40);
        
        // Color code net balance
        if (netBalance > 0) {
            doc.fillColor('green');
        } else if (netBalance < 0) {
            doc.fillColor('red');
        } else {
            doc.fillColor('black');
        }
        doc.text(`₹${netBalance.toLocaleString('en-IN')}`, 200, summaryY + 40);
        doc.fillColor('black');
        
        doc.text('Total Transactions:', 50, summaryY + 60);
        doc.text(`${summary.transactionCount}`, 200, summaryY + 60);
        
        doc.moveDown(2);
        
        // Transactions table
        if (transactions && transactions.length > 0) {
            doc.fontSize(16).font('Helvetica-Bold').text('Detailed Transactions', { underline: true });
            doc.moveDown(1);
            
            // Table headers
            const tableTop = doc.y;
            const tableLeft = 50;
            const colWidths = [60, 80, 50, 70, 120, 80]; // Date, Customer, Type, Amount, Description, Payment
            const rowHeight = 20;
            
            // Draw header background
            doc.rect(tableLeft, tableTop, colWidths.reduce((a, b) => a + b, 0), rowHeight).fill('#f8f9fa');
            
            // Headers
            doc.fontSize(10).font('Helvetica-Bold').fillColor('black');
            let xPos = tableLeft;
            doc.text('Date', xPos + 5, tableTop + 5);
            xPos += colWidths[0];
            doc.text('Customer', xPos + 5, tableTop + 5);
            xPos += colWidths[1];
            doc.text('Type', xPos + 5, tableTop + 5);
            xPos += colWidths[2];
            doc.text('Amount', xPos + 5, tableTop + 5);
            xPos += colWidths[3];
            doc.text('Description', xPos + 5, tableTop + 5);
            xPos += colWidths[4];
            doc.text('Payment', xPos + 5, tableTop + 5);
            
            // Data rows
            doc.fontSize(9).font('Helvetica');
            transactions.forEach((transaction, index) => {
                const y = tableTop + rowHeight + (index * rowHeight);
                
                // Check if we need a new page
                if (y > doc.page.height - 100) {
                    doc.addPage();
                    return;
                }
                
                // Alternate row colors
                if (index % 2 === 0) {
                    doc.rect(tableLeft, y, colWidths.reduce((a, b) => a + b, 0), rowHeight).fill('#ffffff');
                } else {
                    doc.rect(tableLeft, y, colWidths.reduce((a, b) => a + b, 0), rowHeight).fill('#f8f9fa');
                }
                
                xPos = tableLeft;
                doc.fillColor('black').text(moment(transaction.date).format('DD/MM/YY'), xPos + 5, y + 5);
                xPos += colWidths[0];
                
                // Truncate customer name if too long
                const customerName = transaction.customerName.length > 15 ? 
                    transaction.customerName.substring(0, 12) + '...' : transaction.customerName;
                doc.text(customerName, xPos + 5, y + 5);
                xPos += colWidths[1];
                
                // Color code transaction type
                if (transaction.type === 'credit') {
                    doc.fillColor('green');
                } else {
                    doc.fillColor('red');
                }
                doc.text(transaction.type === 'credit' ? 'Credit' : 'Debit', xPos + 5, y + 5);
                xPos += colWidths[2];
                
                doc.fillColor('black').text(`₹${transaction.amount.toLocaleString('en-IN')}`, xPos + 5, y + 5);
                xPos += colWidths[3];
                
                // Truncate description if too long
                const description = transaction.description && transaction.description.length > 20 ? 
                    transaction.description.substring(0, 17) + '...' : (transaction.description || '-');
                doc.text(description, xPos + 5, y + 5);
                xPos += colWidths[4];
                
                doc.text(transaction.paymentMethod || '-', xPos + 5, y + 5);
            });
            
            // Draw table borders
            doc.strokeColor('black').lineWidth(0.5);
            doc.rect(tableLeft, tableTop, colWidths.reduce((a, b) => a + b, 0), (transactions.length + 1) * rowHeight).stroke();
            
        } else {
            doc.fontSize(12).text('No transactions found for the selected date range.');
        }
        
        // Add footer
        doc.moveDown(2);
        doc.fontSize(10).text('This report was generated by Prashd Auto Daybook System', { align: 'center' });
        
        // Finalize PDF
        doc.end();
        
    } catch (error) {
        console.error('Error in /report/pdf:', error);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;