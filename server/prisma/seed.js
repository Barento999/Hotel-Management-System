import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const roles = [
  'SUPER_ADMIN',
  'HOTEL_MANAGER',
  'RECEPTIONIST',
  'CASHIER',
  'HOUSEKEEPING',
  'RESTAURANT_MANAGER',
  'CHEF',
  'WAITER',
  'ACCOUNTANT',
  'CUSTOMER',
];

async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

async function main() {
  console.log('Seeding database...\n');

  // ──────────────────── Roles ────────────────────
  console.log('Creating roles...');
  for (const role of roles) {
    console.log(`  ✓ Role: ${role}`);
  }

  // ──────────────────── Users ────────────────────
  console.log('\nCreating users...');
  const usersData = [
    { email: 'admin@hotel.com', password: 'admin123', fullName: 'Super Admin', role: 'SUPER_ADMIN' },
    { email: 'manager@hotel.com', password: 'manager123', fullName: 'Hotel Manager', role: 'HOTEL_MANAGER' },
    { email: 'receptionist@hotel.com', password: 'receptionist123', fullName: 'Front Desk Agent', role: 'RECEPTIONIST' },
    { email: 'cashier@hotel.com', password: 'cashier123', fullName: 'Cashier One', role: 'CASHIER' },
    { email: 'housekeeping@hotel.com', password: 'housekeeping123', fullName: 'Head of Housekeeping', role: 'HOUSEKEEPING' },
    { email: 'restaurant@hotel.com', password: 'restaurant123', fullName: 'Restaurant Manager', role: 'RESTAURANT_MANAGER' },
    { email: 'chef@hotel.com', password: 'chef123', fullName: 'Executive Chef', role: 'CHEF' },
    { email: 'waiter@hotel.com', password: 'waiter123', fullName: 'Waiter One', role: 'WAITER' },
    { email: 'accountant@hotel.com', password: 'accountant123', fullName: 'Chief Accountant', role: 'ACCOUNTANT' },
    { email: 'customer@hotel.com', password: 'customer123', fullName: 'John Customer', role: 'CUSTOMER' },
  ];

  const hashedUsers = [];
  for (const u of usersData) {
    const hash = await hashPassword(u.password);
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, password: hash },
    });
    hashedUsers.push(user);
    console.log(`  ✓ User: ${user.fullName} (${user.role}) — ${user.email}`);
  }

  // Map for easy lookup
  const userMap = {};
  for (const u of hashedUsers) {
    userMap[u.role] = u;
  }

  // ──────────────────── Hotel ────────────────────
  console.log('\nCreating hotel...');
  const hotel = await prisma.hotel.upsert({
    where: { id: 'hotel-main' },
    update: {},
    create: {
      id: 'hotel-main',
      name: 'Grand Palace Hotel',
      description: 'A luxury 5-star hotel offering world-class hospitality and modern amenities.',
      email: 'info@grandpalace.com',
      phone: '+1-555-0100',
      address: '123 Grand Avenue',
      city: 'New York',
      country: 'USA',
      website: 'https://grandpalace.com',
      timezone: 'America/New_York',
      currency: 'USD',
      taxRate: 10,
    },
  });
  console.log(`  ✓ Hotel: ${hotel.name}`);

  // ──────────────────── Branches ────────────────────
  console.log('\nCreating branches...');
  const branchMain = await prisma.branch.upsert({
    where: { id: 'branch-main' },
    update: {},
    create: {
      id: 'branch-main',
      hotelId: hotel.id,
      name: 'Main Branch',
      address: '123 Grand Avenue',
      city: 'New York',
      phone: '+1-555-0100',
      email: 'main@grandpalace.com',
      isMain: true,
    },
  });
  const branchDowntown = await prisma.branch.upsert({
    where: { id: 'branch-downtown' },
    update: {},
    create: {
      id: 'branch-downtown',
      hotelId: hotel.id,
      name: 'Downtown Branch',
      address: '456 Downtown Street',
      city: 'New York',
      phone: '+1-555-0200',
      email: 'downtown@grandpalace.com',
      isMain: false,
    },
  });
  console.log(`  ✓ Branch: ${branchMain.name}`);
  console.log(`  ✓ Branch: ${branchDowntown.name}`);

  // ──────────────────── Room Types ────────────────────
  console.log('\nCreating room types...');
  const roomTypesData = [
    { name: 'Standard', description: 'Comfortable room with essential amenities', basePrice: 99, capacity: 2, bedType: 'Queen', roomSize: '28 m²', amenities: 'WiFi, TV, AC, Mini Bar' },
    { name: 'Deluxe', description: 'Spacious room with premium furnishings', basePrice: 159, capacity: 2, bedType: 'King', roomSize: '35 m²', amenities: 'WiFi, TV, AC, Mini Bar, Balcony' },
    { name: 'Executive', description: 'Elegant room for business travelers', basePrice: 229, capacity: 2, bedType: 'King', roomSize: '42 m²', amenities: 'WiFi, TV, AC, Mini Bar, Work Desk, Lounge Access' },
    { name: 'Suite', description: 'Luxurious suite with separate living area', basePrice: 349, capacity: 3, bedType: 'King', roomSize: '60 m²', amenities: 'WiFi, TV, AC, Mini Bar, Balcony, Living Room, Jacuzzi' },
    { name: 'Presidential Suite', description: 'The ultimate luxury experience', basePrice: 699, capacity: 4, bedType: 'King', roomSize: '120 m²', amenities: 'WiFi, TV, AC, Full Bar, Balcony, Living Room, Jacuzzi, Butler Service' },
    { name: 'Family Room', description: 'Room designed for families with children', basePrice: 179, capacity: 4, bedType: 'Queen + Bunk', roomSize: '40 m²', amenities: 'WiFi, TV, AC, Mini Bar, Extra Beds' },
    { name: 'Twin Room', description: 'Room with two separate beds', basePrice: 109, capacity: 2, bedType: 'Twin', roomSize: '30 m²', amenities: 'WiFi, TV, AC, Mini Bar' },
    { name: 'Single Room', description: 'Cozy room for solo travelers', basePrice: 79, capacity: 1, bedType: 'Single', roomSize: '20 m²', amenities: 'WiFi, TV, AC' },
    { name: 'Double Room', description: 'Standard double bed room', basePrice: 119, capacity: 2, bedType: 'Double', roomSize: '26 m²', amenities: 'WiFi, TV, AC, Mini Bar' },
  ];

  const roomTypes = [];
  for (const rt of roomTypesData) {
    const type = await prisma.roomType.create({ data: rt });
    roomTypes.push(type);
    console.log(`  ✓ Room Type: ${type.name} — $${type.basePrice}/night`);
  }

  // ──────────────────── Amenities ────────────────────
  console.log('\nCreating amenities...');
  const amenitiesData = [
    { name: 'WiFi', icon: 'wifi', category: 'Technology' },
    { name: 'Air Conditioning', icon: 'snowflake', category: 'Comfort' },
    { name: 'Mini Bar', icon: 'wine', category: 'Food & Drink' },
    { name: 'Balcony', icon: 'sun', category: 'Room Feature' },
    { name: 'Jacuzzi', icon: 'droplets', category: 'Luxury' },
    { name: 'Work Desk', icon: 'monitor', category: 'Business' },
    { name: 'Room Service', icon: 'concierge-bell', category: 'Service' },
    { name: 'Safe Box', icon: 'lock', category: 'Security' },
    { name: 'Smart TV', icon: 'tv', category: 'Technology' },
    { name: 'Coffee Maker', icon: 'coffee', category: 'Food & Drink' },
  ];

  const amenities = [];
  for (const a of amenitiesData) {
    const amenity = await prisma.amenity.upsert({
      where: { name: a.name },
      update: {},
      create: a,
    });
    amenities.push(amenity);
  }
  console.log(`  ✓ ${amenities.length} amenities created`);

  // ──────────────────── Rooms ────────────────────
  console.log('\nCreating rooms...');
  const rooms = [];
  const floors = [1, 2, 3, 4, 5];
  const statuses = ['AVAILABLE', 'AVAILABLE', 'AVAILABLE', 'OCCUPIED', 'RESERVED', 'MAINTENANCE', 'CLEANING'];
  let roomCount = 0;

  for (const floor of floors) {
    for (let i = 1; i <= 4; i++) {
      roomCount++;
      const rtIndex = roomCount % roomTypes.length;
      const roomNumber = `${floor}${String(i).padStart(2, '0')}`;
      const room = await prisma.room.create({
        data: {
          roomNumber,
          roomTypeId: roomTypes[rtIndex].id,
          branchId: branchMain.id,
          floor,
          status: statuses[roomCount % statuses.length],
          maxCapacity: roomTypes[rtIndex].capacity,
          bedType: roomTypes[rtIndex].bedType,
          roomSize: roomTypes[rtIndex].roomSize,
          description: `${roomTypes[rtIndex].name} room on floor ${floor}`,
        },
      });

      // Attach random amenities
      const roomAmenityCount = 3 + (roomCount % 4);
      const selectedAmenities = amenities.slice(0, roomAmenityCount);
      for (const amenity of selectedAmenities) {
        await prisma.roomAmenity.create({
          data: { roomId: room.id, amenityId: amenity.id },
        });
      }

      rooms.push(room);
      if (roomCount >= 20) break;
    }
    if (roomCount >= 20) break;
  }
  console.log(`  ✓ ${rooms.length} rooms created across floors 1-5`);

  // ──────────────────── Customers ────────────────────
  console.log('\nCreating customers...');
  const customerUsers = [];
  const customersData = [
    { fullName: 'Alice Johnson', email: 'alice@example.com', passport: 'P1001', phone: '+1-555-1001', country: 'USA' },
    { fullName: 'Bob Williams', email: 'bob@example.com', passport: 'P1002', phone: '+1-555-1002', country: 'USA' },
    { fullName: 'Carol Davis', email: 'carol@example.com', passport: 'P1003', phone: '+1-555-1003', country: 'Canada' },
    { fullName: 'David Brown', email: 'david@example.com', passport: 'P1004', phone: '+44-20-1004', country: 'UK' },
    { fullName: 'Emma Wilson', email: 'emma@example.com', passport: 'P1005', phone: '+61-2-1005', country: 'Australia' },
    { fullName: 'Frank Garcia', email: 'frank@example.com', passport: 'P1006', phone: '+34-91-1006', country: 'Spain' },
    { fullName: 'Grace Kim', email: 'grace@example.com', passport: 'P1007', phone: '+82-2-1007', country: 'South Korea' },
    { fullName: 'Henry Martin', email: 'henry@example.com', passport: 'P1008', phone: '+33-1-1008', country: 'France' },
    { fullName: 'Isabel Lopez', email: 'isabel@example.com', passport: 'P1009', phone: '+52-55-1009', country: 'Mexico' },
    { fullName: 'Jack Thompson', email: 'jack@example.com', passport: 'P1010', phone: '+49-30-1010', country: 'Germany' },
  ];

  const hash = await hashPassword('customer123');
  for (const c of customersData) {
    const user = await prisma.user.upsert({
      where: { email: c.email },
      update: {},
      create: {
        email: c.email,
        password: hash,
        fullName: c.fullName,
        role: 'CUSTOMER',
      },
    });
    customerUsers.push(user);

    const customer = await prisma.customer.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        passport: c.passport,
        phone: c.phone,
        email: c.email,
        country: c.country,
        loyaltyPoints: Math.floor(Math.random() * 500),
        isVip: Math.random() > 0.7,
      },
    });
    console.log(`  ✓ Customer: ${c.fullName}`);
  }

  // ──────────────────── Bookings ────────────────────
  console.log('\nCreating bookings...');
  const bookingStatuses = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'];
  const bookingTypes = ['WALK_IN', 'ONLINE', 'ADVANCE'];
  const bookings = [];

  for (let i = 1; i <= 15; i++) {
    const customerIdx = (i - 1) % customerUsers.length;
    const customer = await prisma.customer.findUnique({ where: { userId: customerUsers[customerIdx].id } });
    const room = rooms[(i - 1) % rooms.length];
    const roomType = await prisma.roomType.findUnique({ where: { id: room.roomTypeId } });
    const days = 1 + (i % 5);
    const checkInDate = new Date();
    checkInDate.setDate(checkInDate.getDate() - (15 - i));
    const checkOutDate = new Date(checkInDate);
    checkOutDate.setDate(checkOutDate.getDate() + days);

    const totalAmount = roomType.basePrice * days;
    const status = bookingStatuses[i % bookingStatuses.length];

    const booking = await prisma.booking.create({
      data: {
        bookingNumber: `BK-${String(2026000 + i)}`,
        customerId: customer.id,
        roomId: room.id,
        branchId: room.branchId,
        checkInDate,
        checkOutDate,
        actualCheckIn: status === 'CHECKED_IN' || status === 'CHECKED_OUT' ? checkInDate : null,
        actualCheckOut: status === 'CHECKED_OUT' ? checkOutDate : null,
        status,
        bookingType: bookingTypes[i % bookingTypes.length],
        totalAmount,
        discount: i % 3 === 0 ? 20 : 0,
        tax: totalAmount * 0.1,
        notes: i % 4 === 0 ? 'Late check-in requested' : null,
        createdBy: userMap.HOTEL_MANAGER.id,
      },
    });
    bookings.push(booking);
    console.log(`  ✓ Booking: ${booking.bookingNumber} (${status})`);
  }

  // ──────────────────── Payments ────────────────────
  console.log('\nCreating payments...');
  const paymentMethods = ['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'MOBILE_MONEY', 'BANK_TRANSFER'];
  const paymentStatuses = ['PENDING', 'COMPLETED', 'COMPLETED', 'COMPLETED', 'FAILED'];

  for (let i = 1; i <= 10; i++) {
    const booking = bookings[i - 1];
    if (!booking) continue;

    const payment = await prisma.payment.create({
      data: {
        paymentNumber: `PY-${String(2026000 + i)}`,
        bookingId: booking.id,
        amount: booking.totalAmount / (i % 2 === 0 ? 1 : 2),
        paymentMethod: paymentMethods[i % paymentMethods.length],
        status: paymentStatuses[i % paymentStatuses.length],
        reference: `REF-${Date.now()}-${i}`,
        processedBy: userMap.CASHIER.id,
        notes: i % 3 === 0 ? 'Partial payment' : null,
      },
    });
    console.log(`  ✓ Payment: ${payment.paymentNumber} — $${payment.amount} (${payment.status})`);
  }

  // ──────────────────── Departments ────────────────────
  console.log('\nCreating departments...');
  const departmentsData = [
    { name: 'Front Desk', description: 'Guest reception, check-in/check-out, and concierge services' },
    { name: 'Housekeeping', description: 'Room cleaning, laundry, and maintenance of cleanliness' },
    { name: 'Restaurant', description: 'Dining services, room service, and event catering' },
    { name: 'Kitchen', description: 'Food preparation, menu development, and kitchen management' },
    { name: 'Maintenance', description: 'Building maintenance, repairs, and facility management' },
    { name: 'Finance', description: 'Accounting, budgeting, and financial reporting' },
    { name: 'HR', description: 'Human resources, recruitment, and employee relations' },
  ];

  const departments = [];
  for (const d of departmentsData) {
    const dept = await prisma.department.upsert({
      where: { name: d.name },
      update: { description: d.description },
      create: d,
    });
    departments.push(dept);
    console.log(`  ✓ Department: ${dept.name}`);
  }

  // ──────────────────── Employees ────────────────────
  console.log('\nCreating employees...');
  const employeesData = [
    { role: 'RECEPTIONIST', position: 'Front Desk Agent', department: 'Front Desk', salary: 3500, shift: 'Morning' },
    { role: 'RECEPTIONIST', position: 'Night Auditor', department: 'Front Desk', salary: 3800, shift: 'Night' },
    { role: 'HOUSEKEEPING', position: 'Room Attendant', department: 'Housekeeping', salary: 2800, shift: 'Morning' },
    { role: 'HOUSEKEEPING', position: 'Housekeeping Supervisor', department: 'Housekeeping', salary: 3400, shift: 'Morning' },
    { role: 'CHEF', position: 'Sous Chef', department: 'Kitchen', salary: 5000, shift: 'Evening' },
    { role: 'CHEF', position: 'Line Cook', department: 'Kitchen', salary: 3200, shift: 'Evening' },
    { role: 'WAITER', position: 'Senior Waiter', department: 'Restaurant', salary: 2600, shift: 'Evening' },
    { role: 'WAITER', position: 'Waiter', department: 'Restaurant', salary: 2200, shift: 'Morning' },
    { role: 'CASHIER', position: 'Cashier', department: 'Finance', salary: 3000, shift: 'Morning' },
    { role: 'ACCOUNTANT', position: 'Junior Accountant', department: 'Finance', salary: 4200, shift: 'Morning' },
  ];

  const employeeDeptMap = {
    'Front Desk': departments.find((d) => d.name === 'Front Desk').id,
    'Housekeeping': departments.find((d) => d.name === 'Housekeeping').id,
    'Kitchen': departments.find((d) => d.name === 'Kitchen').id,
    'Restaurant': departments.find((d) => d.name === 'Restaurant').id,
    'Finance': departments.find((d) => d.name === 'Finance').id,
    'HR': departments.find((d) => d.name === 'HR').id,
  };

  for (let i = 0; i < employeesData.length; i++) {
    const e = employeesData[i];
    const empHash = await hashPassword('employee123');
    const empNum = `EMP-${String(1001 + i)}`;

    const user = await prisma.user.upsert({
      where: { email: `${e.position.toLowerCase().replace(/\s+/g, '.')}@hotel.com` },
      update: {},
      create: {
        email: `${e.position.toLowerCase().replace(/\s+/g, '.')}@hotel.com`,
        password: empHash,
        fullName: e.position,
        role: e.role,
      },
    });

    await prisma.employee.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        employeeId: empNum,
        departmentId: employeeDeptMap[e.department],
        branchId: branchMain.id,
        position: e.position,
        salary: e.salary,
        hireDate: new Date(2024, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28)),
        shift: e.shift,
      },
    });
    console.log(`  ✓ Employee: ${e.position} (${e.department})`);
  }

  // ──────────────────── Restaurant Categories ────────────────────
  console.log('\nCreating restaurant categories...');
  const restaurantCategoriesData = [
    { name: 'Appetizers', description: 'Starters and small plates' },
    { name: 'Main Course', description: 'Entrées and primary dishes' },
    { name: 'Desserts', description: 'Sweet treats and pastries' },
    { name: 'Beverages', description: 'Drinks, cocktails, and juices' },
  ];

  const restaurantCategories = [];
  for (const c of restaurantCategoriesData) {
    const cat = await prisma.restaurantCategory.upsert({
      where: { name: c.name },
      update: { description: c.description },
      create: c,
    });
    restaurantCategories.push(cat);
    console.log(`  ✓ Restaurant Category: ${cat.name}`);
  }

  // ──────────────────── Restaurant Items ────────────────────
  console.log('\nCreating restaurant items...');
  const restaurantItemsData = [
    // Appetizers
    { name: 'Caesar Salad', description: 'Crisp romaine, parmesan, croutons, caesar dressing', price: 12.99, category: 'Appetizers', prepTime: 10 },
    { name: 'Bruschetta', description: 'Toasted bread with tomatoes, basil, and mozzarella', price: 10.99, category: 'Appetizers', prepTime: 8 },
    { name: 'Soup of the Day', description: 'Chef\'s daily selection of seasonal soup', price: 8.99, category: 'Appetizers', prepTime: 5 },
    // Main Course
    { name: 'Grilled Salmon', description: 'Atlantic salmon with lemon butter sauce, seasonal vegetables', price: 28.99, category: 'Main Course', prepTime: 20 },
    { name: 'Ribeye Steak', description: '12oz prime ribeye with mashed potatoes and asparagus', price: 38.99, category: 'Main Course', prepTime: 25 },
    { name: 'Chicken Parmesan', description: 'Breaded chicken with marinara and melted mozzarella', price: 22.99, category: 'Main Course', prepTime: 18 },
    { name: 'Pasta Carbonara', description: 'Spaghetti with pancetta, egg, and parmesan', price: 18.99, category: 'Main Course', prepTime: 15 },
    // Desserts
    { name: 'Tiramisu', description: 'Classic Italian coffee-flavored dessert', price: 9.99, category: 'Desserts', prepTime: 5 },
    { name: 'Chocolate Lava Cake', description: 'Warm chocolate cake with molten center and vanilla ice cream', price: 11.99, category: 'Desserts', prepTime: 12 },
    { name: 'Crème Brûlée', description: 'Classic vanilla custard with caramelized sugar top', price: 10.99, category: 'Desserts', prepTime: 8 },
    // Beverages
    { name: 'Fresh Orange Juice', description: 'Freshly squeezed orange juice', price: 5.99, category: 'Beverages', prepTime: 3 },
    { name: 'Espresso Martini', description: 'Vodka, coffee liqueur, and fresh espresso', price: 14.99, category: 'Beverages', prepTime: 5 },
  ];

  for (const item of restaurantItemsData) {
    const cat = restaurantCategories.find((c) => c.name === item.category);
    await prisma.restaurantItem.create({
      data: {
        name: item.name,
        description: item.description,
        price: item.price,
        categoryId: cat.id,
        preparationTime: item.prepTime,
        isAvailable: true,
      },
    });
    console.log(`  ✓ Menu Item: ${item.name} — $${item.price}`);
  }

  // ──────────────────── Inventory Categories ────────────────────
  console.log('\nCreating inventory categories...');
  const inventoryCategoriesData = [
    { name: 'Cleaning', description: 'Cleaning supplies and chemicals' },
    { name: 'Kitchen', description: 'Kitchen equipment, utensils, and ingredients' },
    { name: 'Office', description: 'Office supplies and stationery' },
  ];

  const inventoryCategories = [];
  for (const c of inventoryCategoriesData) {
    const cat = await prisma.inventoryCategory.upsert({
      where: { name: c.name },
      update: { description: c.description },
      create: c,
    });
    inventoryCategories.push(cat);
    console.log(`  ✓ Inventory Category: ${cat.name}`);
  }

  // ──────────────────── Suppliers ────────────────────
  console.log('\nCreating suppliers...');
  const suppliersData = [
    { name: 'CleanPro Supplies', contactPerson: 'Mike Clean', email: 'orders@cleanpro.com', phone: '+1-555-3001', address: '789 Supply Road', city: 'New York', country: 'USA' },
    { name: 'FreshFarm Distributors', contactPerson: 'Sarah Farm', email: 'orders@freshfarm.com', phone: '+1-555-3002', address: '321 Farm Lane', city: 'Jersey City', country: 'USA' },
    { name: 'OfficeWorks Global', contactPerson: 'Tom Office', email: 'orders@officeworks.com', phone: '+1-555-3003', address: '555 Commerce Blvd', city: 'Newark', country: 'USA' },
  ];

  const suppliers = [];
  for (const s of suppliersData) {
    const supplier = await prisma.supplier.upsert({
      where: { id: await (async () => {
        const existing = await prisma.supplier.findFirst({ where: { name: s.name } });
        return existing?.id || s.name;
      })() },
      update: {},
      create: s,
    });
    suppliers.push(supplier);
    console.log(`  ✓ Supplier: ${supplier.name}`);
  }

  // ──────────────────── Inventory Items ────────────────────
  console.log('\nCreating inventory items...');
  const inventoryItemsData = [
    { name: 'All-Purpose Cleaner', unit: 'Liters', quantity: 50, minStock: 10, costPrice: 5.99, category: 'Cleaning', supplier: 0 },
    { name: 'Laundry Detergent', unit: 'Kilograms', quantity: 30, minStock: 8, costPrice: 12.99, category: 'Cleaning', supplier: 0 },
    { name: 'Trash Bags (Large)', unit: 'Boxes', quantity: 20, minStock: 5, costPrice: 8.49, category: 'Cleaning', supplier: 0 },
    { name: 'Olive Oil', unit: 'Liters', quantity: 15, minStock: 5, costPrice: 14.99, category: 'Kitchen', supplier: 1 },
    { name: 'Basmati Rice', unit: 'Kilograms', quantity: 100, minStock: 20, costPrice: 3.99, category: 'Kitchen', supplier: 1 },
    { name: 'Chicken Breast', unit: 'Kilograms', quantity: 40, minStock: 10, costPrice: 8.99, category: 'Kitchen', supplier: 1 },
    { name: 'Paper Towels', unit: 'Rolls', quantity: 100, minStock: 25, costPrice: 2.49, category: 'Office', supplier: 2 },
    { name: 'Printer Paper (A4)', unit: 'Reams', quantity: 30, minStock: 10, costPrice: 4.99, category: 'Office', supplier: 2 },
    { name: 'Pens (Blue)', unit: 'Packs', quantity: 50, minStock: 10, costPrice: 3.99, category: 'Office', supplier: 2 },
    { name: 'Dish Soap', unit: 'Liters', quantity: 25, minStock: 5, costPrice: 6.99, category: 'Cleaning', supplier: 0 },
  ];

  for (const item of inventoryItemsData) {
    const cat = inventoryCategories.find((c) => c.name === item.category);
    await prisma.inventoryItem.create({
      data: {
        name: item.name,
        categoryId: cat.id,
        unit: item.unit,
        quantity: item.quantity,
        minimumStock: item.minStock,
        costPrice: item.costPrice,
        supplierId: suppliers[item.supplier].id,
        branchId: branchMain.id,
      },
    });
    console.log(`  ✓ Inventory Item: ${item.name} (${item.quantity} ${item.unit})`);
  }

  // ──────────────────── Dining Tables ────────────────────
  console.log('\nCreating dining tables...');
  const tableCapacities = [2, 4, 4, 6, 8, 2, 4, 6];
  for (let i = 0; i < tableCapacities.length; i++) {
    await prisma.diningTable.create({
      data: {
        tableNumber: `T${i + 1}`,
        capacity: tableCapacities[i],
        status: 'AVAILABLE',
        branchId: branchMain.id,
      },
    });
  }
  console.log(`  ✓ ${tableCapacities.length} dining tables created`);

  // ──────────────────── Invoices ────────────────────
  console.log('\nCreating invoices...');
  const invoiceStatuses = ['DRAFT', 'SENT', 'PAID', 'PAID'];
  for (let i = 1; i <= 5; i++) {
    const booking = bookings[i - 1];
    if (!booking) continue;
    const customer = await prisma.customer.findUnique({ where: { userId: customerUsers[(i - 1) % customerUsers.length].id } });

    await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-${String(2026000 + i)}`,
        bookingId: booking.id,
        customerId: customer.id,
        subtotal: booking.totalAmount,
        tax: booking.tax,
        discount: booking.discount,
        total: booking.totalAmount + booking.tax - booking.discount,
        status: invoiceStatuses[i % invoiceStatuses.length],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        paidAt: invoiceStatuses[i % invoiceStatuses.length] === 'PAID' ? new Date() : null,
        items: {
          create: [
            { description: 'Room Charges', quantity: 1, unitPrice: booking.totalAmount, total: booking.totalAmount },
            { description: 'Tax', quantity: 1, unitPrice: booking.tax, total: booking.tax },
          ],
        },
      },
    });
    console.log(`  ✓ Invoice: INV-${String(2026000 + i)}`);
  }

  // ──────────────────── Notifications ────────────────────
  console.log('\nCreating notifications...');
  const notificationTypes = ['BOOKING', 'PAYMENT', 'CLEANING', 'GENERAL'];
  for (let i = 0; i < 5; i++) {
    const type = notificationTypes[i % notificationTypes.length];
    await prisma.notification.create({
      data: {
        userId: hashedUsers[0].id,
        title: `${type} Notification`,
        message: `This is a sample ${type.toLowerCase()} notification for testing.`,
        type,
        isRead: i < 2,
      },
    });
  }
  console.log(`  ✓ 5 notifications created`);

  // ──────────────────── Settings ────────────────────
  console.log('\nCreating default settings...');
  const settingsData = [
    { key: 'hotel_name', value: 'Grand Palace Hotel', category: 'general' },
    { key: 'currency', value: 'USD', category: 'general' },
    { key: 'tax_rate', value: '10', category: 'financial' },
    { key: 'check_in_time', value: '15:00', category: 'operations' },
    { key: 'check_out_time', value: '11:00', category: 'operations' },
    { key: 'max_advance_booking_days', value: '365', category: 'operations' },
    { key: 'smtp_host', value: 'smtp.mailtrap.io', category: 'email' },
    { key: 'smtp_port', value: '587', category: 'email' },
  ];

  for (const s of settingsData) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }
  console.log(`  ✓ ${settingsData.length} settings created`);

  console.log('\n═══════════════════════════════════════════');
  console.log('  Database seeding completed successfully!');
  console.log('═══════════════════════════════════════════');
  console.log('\n  Default login credentials:');
  console.log('  ─────────────────────────────');
  console.log('  Super Admin:    admin@hotel.com / admin123');
  console.log('  Hotel Manager:  manager@hotel.com / manager123');
  console.log('  Receptionist:   receptionist@hotel.com / receptionist123');
  console.log('  Cashier:        cashier@hotel.com / cashier123');
  console.log('  Housekeeping:   housekeeping@hotel.com / housekeeping123');
  console.log('  Rest. Manager:  restaurant@hotel.com / restaurant123');
  console.log('  Chef:           chef@hotel.com / chef123');
  console.log('  Waiter:         waiter@hotel.com / waiter123');
  console.log('  Accountant:     accountant@hotel.com / accountant123');
  console.log('  Customer:       customer@hotel.com / customer123');
  console.log('');
}

main()
  .catch((e) => {
    console.error('\n✗ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log('Database connection closed.');
  });
