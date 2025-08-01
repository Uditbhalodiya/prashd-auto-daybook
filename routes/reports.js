const express = require('express');
const router = express.Router();
const pdfMake = require('pdfmake');
const ExcelJS = require('exceljs');

// PDF Generation Route
router.get('/pdf', async (req, res) => {
    try {
        // TODO: Fetch transactions data based on request parameters (date range, filters, etc.)
        const transactions = [
            { date: '2024-01-01', customer: 'John Doe', amount: 100 },
            { date: '2024-01-02', customer: 'Jane Smith', amount: 200 }
        ];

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

// Excel Generation Route
router.get('/excel', async (req, res) => {
    try {
        // TODO: Fetch transactions data based on request parameters (date range, filters, etc.)
        const transactions = [
            { date: '2024-01-01', customer: 'John Doe', amount: 100 },
            { date: '2024-01-02', customer: 'Jane Smith', amount: 200 }
        ];

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Transactions');

        worksheet.columns = [
            { header: 'Date', key: 'date', width: 15 },
            { header: 'Customer', key: 'customer', width: 25 },
            { header: 'Amount', key: 'amount', width: 10 }
        ];

        transactions.forEach(transaction => {
            worksheet.addRow(transaction);
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=transactions.xlsx');

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {
        console.error('Excel generation error:', error);
        res.status(500).json({ message: 'Failed to generate Excel', error: error.message });
    }
});

module.exports = router;