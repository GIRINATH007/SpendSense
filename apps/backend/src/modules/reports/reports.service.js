const { prisma } = require('../../config/database');
const { createObjectCsvWriter } = require('csv-writer');
const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');

const getTransactionsForReport = async (userId, startDate, endDate, type) => {
  const where = {
    userId,
    ...(type && { type }),
    date: {
      gte: startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      lte: endDate ? new Date(endDate) : new Date(),
    },
  };
  return prisma.transaction.findMany({
    where, orderBy: { date: 'desc' },
    include: { category: true, tags: { include: { tag: true } } },
  });
};

const generateCSV = async (userId, query) => {
  const { startDate, endDate, type } = query;
  const transactions = await getTransactionsForReport(userId, startDate, endDate, type);

  const dir = path.join(process.cwd(), 'uploads', 'reports');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const fileName = `report-${userId}-${Date.now()}.csv`;
  const filePath = path.join(dir, fileName);

  const csvWriter = createObjectCsvWriter({
    path: filePath,
    header: [
      { id: 'date', title: 'Date' },
      { id: 'type', title: 'Type' },
      { id: 'amount', title: 'Amount' },
      { id: 'category', title: 'Category' },
      { id: 'note', title: 'Note' },
      { id: 'tags', title: 'Tags' },
    ],
  });

  await csvWriter.writeRecords(transactions.map((t) => ({
    date: new Date(t.date).toLocaleDateString(),
    type: t.type,
    amount: t.amount.toFixed(2),
    category: t.category?.name || 'Uncategorized',
    note: t.note || '',
    tags: t.tags.map((tt) => tt.tag.name).join(', '),
  })));

  return filePath;
};

const generatePDF = async (userId, query) => {
  const { startDate, endDate, type } = query;
  const transactions = await getTransactionsForReport(userId, startDate, endDate, type);

  const dir = path.join(process.cwd(), 'uploads', 'reports');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const fileName = `report-${userId}-${Date.now()}.pdf`;
  const filePath = path.join(dir, fileName);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header
    doc.fontSize(24).fillColor('#6C63FF').text('FinTrack', 50, 50);
    doc.fontSize(14).fillColor('#333').text('Transaction Report', 50, 82);
    doc.fontSize(10).fillColor('#888').text(`Generated: ${new Date().toLocaleDateString()}`, 50, 100);
    doc.moveTo(50, 120).lineTo(550, 120).stroke('#ddd');

    // Summary
    const totalIncome = transactions.filter((t) => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);

    doc.fontSize(11).fillColor('#333');
    doc.text(`Total Income: $${totalIncome.toFixed(2)}`, 50, 135);
    doc.text(`Total Expenses: $${totalExpense.toFixed(2)}`, 200, 135);
    doc.text(`Net Savings: $${(totalIncome - totalExpense).toFixed(2)}`, 350, 135);
    doc.moveTo(50, 155).lineTo(550, 155).stroke('#ddd');

    // Table header
    let y = 170;
    doc.fontSize(9).fillColor('#fff')
      .rect(50, y, 500, 18).fill('#6C63FF')
      .fillColor('#fff')
      .text('Date', 55, y + 4)
      .text('Type', 130, y + 4)
      .text('Category', 185, y + 4)
      .text('Amount', 320, y + 4)
      .text('Note', 390, y + 4);

    y += 20;
    transactions.forEach((t, i) => {
      if (y > 720) { doc.addPage(); y = 50; }
      doc.rect(50, y, 500, 16).fill(i % 2 === 0 ? '#f9f9f9' : '#fff');
      doc.fontSize(8).fillColor('#333')
        .text(new Date(t.date).toLocaleDateString(), 55, y + 4)
        .text(t.type, 130, y + 4)
        .text(t.category?.name || '-', 185, y + 4)
        .fillColor(t.type === 'INCOME' ? '#00D4AA' : '#FF4D6D')
        .text(`${t.type === 'INCOME' ? '+' : '-'}$${t.amount.toFixed(2)}`, 320, y + 4)
        .fillColor('#333')
        .text((t.note || '').substring(0, 25), 390, y + 4);
      y += 18;
    });

    doc.end();
    stream.on('finish', () => resolve(filePath));
    stream.on('error', reject);
  });
};

module.exports = { generateCSV, generatePDF };
