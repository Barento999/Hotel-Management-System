import { prisma } from '../config/database.js';
import PDFDocument from 'pdfkit';

export const payrollService = {
  async getAll(filters = {}, pagination = {}) {
    const { page = 1, limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
    const { employeeId, month, year, status } = filters;

    const where = {};
    if (employeeId) where.employeeId = employeeId;
    if (month) where.month = parseInt(month, 10);
    if (year) where.year = parseInt(year, 10);
    if (status) where.status = status;

    const [payrolls, total] = await Promise.all([
      prisma.payroll.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          employee: {
            include: {
              user: { select: { id: true, fullName: true, email: true } },
              department: { select: { id: true, name: true } },
            },
          },
        },
      }),
      prisma.payroll.count({ where }),
    ]);

    return {
      payrolls,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  },

  async processPayroll(employeeId, month, year, data) {
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });
    if (!employee) {
      throw new Error('Employee not found');
    }

    const existing = await prisma.payroll.findFirst({
      where: { employeeId, month, year },
    });
    if (existing) {
      throw new Error('Payroll already processed for this employee in this period');
    }

    const baseSalary = data.baseSalary || employee.salary;
    const bonus = data.bonus || 0;
    const deduction = data.deduction || 0;
    const tax = data.tax || 0;
    const netSalary = baseSalary + bonus - deduction - tax;

    const payroll = await prisma.payroll.create({
      data: {
        employeeId,
        month,
        year,
        baseSalary,
        bonus,
        deduction,
        tax,
        netSalary,
        status: data.status || 'PROCESSED',
        paidAt: data.status === 'PAID' ? new Date() : null,
      },
      include: {
        employee: {
          include: {
            user: { select: { id: true, fullName: true, email: true } },
            department: { select: { id: true, name: true } },
          },
        },
      },
    });

    return payroll;
  },

  async update(id, data) {
    const payroll = await prisma.payroll.findUnique({ where: { id } });
    if (!payroll) {
      throw new Error('Payroll record not found');
    }

    const updateData = {};
    if (data.baseSalary !== undefined) updateData.baseSalary = data.baseSalary;
    if (data.bonus !== undefined) updateData.bonus = data.bonus;
    if (data.deduction !== undefined) updateData.deduction = data.deduction;
    if (data.tax !== undefined) updateData.tax = data.tax;
    if (data.status) {
      updateData.status = data.status;
      if (data.status === 'PAID') updateData.paidAt = new Date();
    }

    if (updateData.baseSalary !== undefined || updateData.bonus !== undefined || updateData.deduction !== undefined || updateData.tax !== undefined) {
      const base = updateData.baseSalary ?? payroll.baseSalary;
      const bonus = updateData.bonus ?? payroll.bonus;
      const deduction = updateData.deduction ?? payroll.deduction;
      const tax = updateData.tax ?? payroll.tax;
      updateData.netSalary = base + bonus - deduction - tax;
    }

    const updated = await prisma.payroll.update({
      where: { id },
      data: updateData,
      include: {
        employee: {
          include: {
            user: { select: { id: true, fullName: true, email: true } },
            department: { select: { id: true, name: true } },
          },
        },
      },
    });

    return updated;
  },

  async generatePayslip(id) {
    const payroll = await prisma.payroll.findUnique({
      where: { id },
      include: {
        employee: {
          include: {
            user: true,
            department: true,
            branch: true,
          },
        },
      },
    });

    if (!payroll) {
      throw new Error('Payroll record not found');
    }

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(24).font('Helvetica-Bold').text('PAYSLIP', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(10).font('Helvetica');
      doc.text('Hotel Management System', { align: 'center' });
      doc.moveDown();

      doc.fontSize(12).font('Helvetica-Bold').text('Employee Information');
      doc.fontSize(10).font('Helvetica');
      doc.text(`Name: ${payroll.employee.user.fullName}`);
      doc.text(`Employee ID: ${payroll.employee.employeeId}`);
      doc.text(`Email: ${payroll.employee.user.email}`);
      doc.text(`Position: ${payroll.employee.position}`);
      if (payroll.employee.department) {
        doc.text(`Department: ${payroll.employee.department.name}`);
      }
      if (payroll.employee.branch) {
        doc.text(`Branch: ${payroll.employee.branch.name}`);
      }
      doc.moveDown();

      const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      doc.fontSize(12).font('Helvetica-Bold').text('Pay Period');
      doc.fontSize(10).font('Helvetica');
      doc.text(`Period: ${monthNames[payroll.month - 1]} ${payroll.year}`);
      doc.text(`Status: ${payroll.status}`);
      if (payroll.paidAt) {
        doc.text(`Paid At: ${new Date(payroll.paidAt).toLocaleDateString()}`);
      }
      doc.moveDown();

      doc.fontSize(12).font('Helvetica-Bold').text('Earnings & Deductions');
      doc.moveDown(0.5);

      const tableTop = doc.y;
      doc.fontSize(10).font('Helvetica-Bold');
      doc.text('Description', 50, tableTop, { width: 250 });
      doc.text('Amount', 350, tableTop, { width: 100, align: 'right' });
      doc.moveTo(50, tableTop + 15).lineTo(450, tableTop + 15).stroke();

      let y = tableTop + 25;
      doc.font('Helvetica');

      doc.text('Base Salary', 50, y, { width: 250 });
      doc.text(`$${payroll.baseSalary.toFixed(2)}`, 350, y, { width: 100, align: 'right' });
      y += 20;

      if (payroll.bonus > 0) {
        doc.text('Bonus', 50, y, { width: 250 });
        doc.text(`$${payroll.bonus.toFixed(2)}`, 350, y, { width: 100, align: 'right' });
        y += 20;
      }

      if (payroll.deduction > 0) {
        doc.text('Deductions', 50, y, { width: 250 });
        doc.text(`-$${payroll.deduction.toFixed(2)}`, 350, y, { width: 100, align: 'right' });
        y += 20;
      }

      if (payroll.tax > 0) {
        doc.text('Tax', 50, y, { width: 250 });
        doc.text(`-$${payroll.tax.toFixed(2)}`, 350, y, { width: 100, align: 'right' });
        y += 20;
      }

      doc.moveTo(50, y).lineTo(450, y).stroke();
      y += 10;
      doc.fontSize(12).font('Helvetica-Bold');
      doc.text('Net Salary', 50, y, { width: 250 });
      doc.text(`$${payroll.netSalary.toFixed(2)}`, 350, y, { width: 100, align: 'right' });

      doc.moveDown(3);
      doc.fontSize(10).font('Helvetica').text('This is a computer-generated payslip.', { align: 'center' });

      doc.end();
    });
  },
};

export default payrollService;
