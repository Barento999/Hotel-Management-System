CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'manager', 'staff')),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_number VARCHAR(10) UNIQUE NOT NULL,
  room_type VARCHAR(50) NOT NULL CHECK (room_type IN ('single', 'double', 'suite', 'deluxe', 'presidential')),
  floor INT NOT NULL,
  price_per_night DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance', 'reserved')),
  amenities TEXT[] DEFAULT '{}',
  capacity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE guests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150),
  phone VARCHAR(20) NOT NULL,
  id_type VARCHAR(50) CHECK (id_type IN ('passport', 'drivers_license', 'national_id')),
  id_number VARCHAR(50),
  address TEXT,
  nationality VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  guest_id UUID NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'checked_in', 'checked_out', 'cancelled')),
  total_amount DECIMAL(10,2) NOT NULL,
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(30) NOT NULL CHECK (payment_method IN ('cash', 'card', 'bank_transfer', 'online')),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  reference VARCHAR(100),
  paid_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR(50) CHECK (category IN ('food', 'spa', 'laundry', 'transport', 'other')),
  is_active BOOLEAN DEFAULT true
);

CREATE TABLE service_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id),
  quantity INT NOT NULL DEFAULT 1,
  total_price DECIMAL(10,2) NOT NULL,
  ordered_at TIMESTAMP DEFAULT NOW()
);

-- Seed admin user (password: admin123)
INSERT INTO users (full_name, email, password, role) VALUES
('Admin User', 'admin@hotel.com', '$2b$10$jRIIptxIfFuK2T9nKWuF3OIusE1xXR6zh0VXZrhOY2jHRPuw1D5hG', 'admin');

-- Seed rooms
INSERT INTO rooms (room_number, room_type, floor, price_per_night, status, amenities, capacity) VALUES
('101', 'single', 1, 80.00, 'available', ARRAY['wifi', 'tv', 'ac'], 1),
('102', 'single', 1, 80.00, 'occupied', ARRAY['wifi', 'tv', 'ac'], 1),
('103', 'double', 1, 120.00, 'available', ARRAY['wifi', 'tv', 'ac', 'minibar'], 2),
('201', 'double', 2, 120.00, 'available', ARRAY['wifi', 'tv', 'ac', 'minibar'], 2),
('202', 'suite', 2, 250.00, 'available', ARRAY['wifi', 'tv', 'ac', 'minibar', 'jacuzzi', 'balcony'], 2),
('203', 'suite', 2, 250.00, 'maintenance', ARRAY['wifi', 'tv', 'ac', 'minibar', 'jacuzzi', 'balcony'], 2),
('301', 'deluxe', 3, 400.00, 'available', ARRAY['wifi', 'tv', 'ac', 'minibar', 'jacuzzi', 'balcony', 'kitchen'], 3),
('302', 'deluxe', 3, 400.00, 'reserved', ARRAY['wifi', 'tv', 'ac', 'minibar', 'jacuzzi', 'balcony', 'kitchen'], 3),
('401', 'presidential', 4, 1000.00, 'available', ARRAY['wifi', 'tv', 'ac', 'minibar', 'jacuzzi', 'balcony', 'kitchen', 'private_pool', 'butler'], 4),
('402', 'presidential', 4, 1000.00, 'available', ARRAY['wifi', 'tv', 'ac', 'minibar', 'jacuzzi', 'balcony', 'kitchen', 'private_pool', 'butler'], 4);

-- Seed services
INSERT INTO services (name, description, price, category) VALUES
('Room Service - Breakfast', 'Continental breakfast delivered to room', 25.00, 'food'),
('Room Service - Lunch', 'Lunch套餐 delivered to room', 35.00, 'food'),
('Room Service - Dinner', 'Dinner delivered to room', 50.00, 'food'),
('Spa Massage', '60-minute full body massage', 80.00, 'spa'),
('Spa Facial', '45-minute facial treatment', 60.00, 'spa'),
('Laundry - Standard', 'Standard laundry service per kg', 5.00, 'laundry'),
('Laundry - Express', 'Express laundry service per kg', 10.00, 'laundry'),
('Airport Transfer', 'One-way airport transfer', 45.00, 'transport'),
('City Tour', 'Guided city tour - half day', 70.00, 'transport');
