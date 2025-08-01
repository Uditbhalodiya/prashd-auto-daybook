function saveAsJPG() {
    // Use html2canvas to capture the report area
    html2canvas(document.getElementById("detailedReportTransactions")).then(canvas => {
        // Create a download link
        let link = document.createElement("a");
        link.download = "report.jpg"; // Set the filename
        link.href = canvas.toDataURL("image/jpeg"); // Convert the canvas to a data URL
        link.click(); // Trigger the download
    });
}

function generateDateRangeReport() {
    const startDate = document.getElementById('reportStartDate').value;
    const endDate = document.getElementById('reportEndDate').value;

    fetch(`/api/transactions?startDate=${startDate}&endDate=${endDate}`)
        .then(response => response.json())
        .then(transactions => {
            // ... existing code ...

            // Populate the table
            const tableBody = document.getElementById('reportTransactionsTableBody');
            tableBody.innerHTML = ''; // Clear existing data

            transactions.forEach(transaction => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${new Date(transaction.date).toLocaleDateString()}</td>
                    <td>${transaction.customerName}</td>
                    <td>${transaction.type}</td>
                    <td>${transaction.amount}</td>
                    <td>${transaction.description}</td>
                    <td>${transaction.paymentMethod}</td>
                `;
                tableBody.appendChild(row);
            });

            // ... existing code ...

            // Enable the JPG button
            document.getElementById('saveJPGBtn').disabled = false;
        })
        .catch(error => console.error('Error:', error));
}

function clearReport() {
    // ... existing code ...

    // Disable the JPG button
    document.getElementById('saveJPGBtn').disabled = true;
}