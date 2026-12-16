import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function downloadOrderInvoicePdf(order, customerName = 'Customer') {
  if (!order) return;

  const doc = new jsPDF();
  const invoiceNo = order.invoiceNumber || `INV-${order._id}`;
  const orderDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString('en-IN')
    : new Date().toLocaleDateString('en-IN');

  // Header
  doc.setFontSize(20);
  doc.text('ShopperZone', 14, 20);

  doc.setFontSize(11);
  doc.text('Order & Payment Invoice', 14, 28);

  // Order & Customer Details
  doc.setFontSize(10);
  doc.text(`Invoice Number: ${invoiceNo}`, 14, 40);
  doc.text(`Order ID: ${order._id || '-'}`, 14, 46);
  doc.text(`Order Date: ${orderDate}`, 14, 52);
  doc.text(`Customer Name: ${customerName || 'Customer'}`, 14, 58);
  doc.text(`Payment Status: ${order.paymentStatus || 'Paid (Simulated)'}`, 14, 64);
  doc.text(`Order Status: ${order.orderStatus || 'Placed'}`, 14, 70);

  doc.text('Shipping Details:', 14, 80);
  const addressLines = doc.splitTextToSize(order.shippingAddress || '-', 180);
  doc.text(addressLines, 14, 86);

  const tableStartY = 86 + addressLines.length * 5 + 6;

  const rows = (order.items || []).map((item, idx) => {
    const qty = Number(item.quantity || 1);
    const price = Number(item.price || 0);
    return [
      idx + 1,
      item.name || 'Item',
      `${item.size || '-'} / ${item.color || '-'}`,
      qty,
      `Rs. ${price.toLocaleString('en-IN')}`,
      `Rs. ${(price * qty).toLocaleString('en-IN')}`,
    ];
  });

  autoTable(doc, {
    startY: tableStartY,
    head: [['#', 'Product', 'Size / Color', 'Qty', 'Price', 'Subtotal']],
    body: rows,
  });

  const summaryY = (doc.lastAutoTable?.finalY || tableStartY + 24) + 10;
  doc.setFontSize(12);
  doc.text(
    `Total Amount: Rs. ${Number(order.totalAmount || 0).toLocaleString('en-IN')}`,
    14,
    summaryY
  );

  doc.setFontSize(9);
  doc.text('Thank you for shopping with ShopperZone!', 14, summaryY + 12);

  doc.save(`ShopperZone_Invoice_${invoiceNo}.pdf`);
}