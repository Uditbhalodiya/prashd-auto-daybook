const express = require('express');
const router = express.Router();
const pdfMake = require('pdfmake');
const fs = require('fs');
const ExcelJS = require('exceljs');

router.get('/pdf', async (req, res) => {
    try {
        // Sample data (replace with your actual data)
        const transactions = [
            { date: '2024-01-01', customer: 'John Doe', amount: 100 },
            { date: '2024-01-02', customer: 'Jane Smith', amount: 200 }
        ];

        // PDF document definition
        const documentDefinition = {
            content: [
                { text: 'Transaction Report', style: 'header' },
                {
                    table: {
                        body: [
                            [ 'Date', 'Customer', 'Amount' ],
                            ...transactions.map(t => [ t.date, t.customer, t.amount ])
                        ]
                    }
                }
            ],
            styles: {
                header: {
                    fontSize: 18,
                    bold: true
                }
            }
        };

        // Create PDF document
        const pdfDoc = new pdfMake({
            Roboto: {normal: new Buffer(require('pdfmake/build/vfs_fonts.js').pdfMake.vfs['Roboto-Regular.ttf'], 'base64'),
            bold: new Buffer(require('pdfmake/build/vfs_fonts.js').pdfMake.vfs['Roboto-Medium.ttf'], 'base64')}
        }).createPdfKitDocument(documentDefinition);
        pdfDoc.pipe(res);
        pdfDoc.end();

    } catch (error) {
        console.error('PDF generation error:', error);
        res.status(500).json({ message: 'Failed to generate PDF', error: error.message });
    }
});

router.get('/excel', async (req, res) => {
    try {
        // Sample data (replace with your actual data)
        const transactions = [
            { date: '2024-01-01', customer: 'John Doe', amount: 100 },
            { date: '2024-01-02', customer: 'Jane Smith', amount: 200 }
        ];

        // Create workbook and worksheet
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Transactions');

        // Add headers
        worksheet.columns = [
            { header: 'Date', key: 'date', width: 15 },
            { header: 'Customer', key: 'customer', width: 25 },
            { header: 'Amount', key: 'amount', width: 10 }
        ];

        // Add data
        transactions.forEach(transaction => {
            worksheet.addRow(transaction);
        });

        // Set response headers
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=transactions.xlsx');

        // Write workbook to response
        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {
        console.error('Excel generation error:', error);
        res.status(500).json({ message: 'Failed to generate Excel', error: error.message });
    }
});

module.exports = router;