import { User, Car, Booking, Invoice, UserRole, BookingStatus, CarType } from '../types';

// Initial Seed Data
const INITIAL_CARS: Car[] = [
  {
    id: 'c1',
    make: 'Tesla',
    model: 'Model S Plaid',
    year: 2024,
    type: CarType.LUXURY,
    pricePerDay: 150,
    imageUrl: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    description: 'Top of the line electric performance.'
  },
  {
    id: 'c2',
    make: 'Toyota',
    model: 'RAV4',
    year: 2023,
    type: CarType.SUV,
    pricePerDay: 60,
    imageUrl: 'https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    description: 'Reliable and spacious SUV for families.'
  },
  {
    id: 'c3',
    make: 'Porsche',
    model: '911 Carrera',
    year: 2023,
    type: CarType.SPORTS,
    pricePerDay: 300,
    imageUrl: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    description: 'The definitive sports car experience.'
  },
  {
    id: 'c4',
    make: 'Mercedes',
    model: 'S-Class',
    year: 2024,
    type: CarType.LUXURY,
    pricePerDay: 200,
    imageUrl: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80&w=800',
    isAvailable: true,
    description: 'Executive luxury and comfort.'
  }
];

const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'John Doe', email: 'client@demo.com', role: UserRole.CLIENT, password: 'password', licenseNumber: 'DL123456' },
  { id: 'u2', name: 'Sarah Staff', email: 'staff@demo.com', role: UserRole.STAFF, password: 'password' },
  { id: 'u3', name: 'Admin Boss', email: 'admin@demo.com', role: UserRole.ADMIN, password: 'password' },
];

class MockDatabase {
  private getStorage<T>(key: string, initial: T): T {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored);
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }

  private setStorage<T>(key: string, data: T) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  getUsers(): User[] { return this.getStorage('users', INITIAL_USERS); }
  // Changed key to 'cars_v2' to force refresh of cached data with new images
  getCars(): Car[] { return this.getStorage('cars_v2', INITIAL_CARS); }
  getBookings(): Booking[] { return this.getStorage('bookings', []); }
  getInvoices(): Invoice[] { return this.getStorage('invoices', []); }

  registerUser(user: User) {
    const users = this.getUsers();
    if (users.find(u => u.email === user.email)) {
      throw new Error("User with this email already exists.");
    }
    this.setStorage('users', [...users, user]);
  }

  deleteUser(id: string) {
      const users = this.getUsers().filter(u => u.id !== id);
      this.setStorage('users', users);
  }

  // --- Car Operations ---
  updateCar(updatedCar: Car) {
    const cars = this.getCars().map(c => c.id === updatedCar.id ? updatedCar : c);
    this.setStorage('cars_v2', cars);
  }

  toggleCarAvailability(id: string) {
      const cars = this.getCars();
      const carIndex = cars.findIndex(c => c.id === id);
      if (carIndex > -1) {
          cars[carIndex].isAvailable = !cars[carIndex].isAvailable;
          this.setStorage('cars_v2', cars);
      }
  }

  addCar(car: Car) {
    const cars = this.getCars();
    this.setStorage('cars_v2', [...cars, car]);
  }

  deleteCar(id: string) {
    const bookings = this.getBookings();
    const activeBooking = bookings.find(b => b.carId === id && [BookingStatus.PENDING, BookingStatus.APPROVED].includes(b.status));
    
    if (activeBooking) {
      throw new Error("Cannot delete car with active bookings.");
    }
    
    const cars = this.getCars().filter(c => c.id !== id);
    this.setStorage('cars_v2', cars);
  }

  // --- Booking Operations ---
  createBooking(booking: Booking) {
    // Basic double booking prevention logic
    const bookings = this.getBookings();
    const clash = bookings.find(b => 
      b.carId === booking.carId &&
      b.status !== BookingStatus.CANCELLED &&
      b.status !== BookingStatus.REJECTED &&
      ((booking.startDate >= b.startDate && booking.startDate <= b.endDate) ||
       (booking.endDate >= b.startDate && booking.endDate <= b.endDate))
    );

    if (clash) throw new Error("Car is already booked for these dates.");

    this.setStorage('bookings', [...bookings, booking]);
  }

  updateBookingStatus(id: string, status: BookingStatus, remark?: string) {
    const bookings = this.getBookings();
    const index = bookings.findIndex(b => b.id === id);
    
    if (index === -1) {
        console.error("Booking not found with ID:", id);
        throw new Error(`Booking with ID ${id} not found.`);
    }

    const booking = bookings[index];
    const newRemarks = remark ? [...(booking.remarks || []), remark] : booking.remarks;
    
    // Create updated booking object
    const updatedBooking = { ...booking, status, remarks: newRemarks };
    
    // Update array directly at index
    bookings[index] = updatedBooking;
    
    this.setStorage('bookings', bookings);

    // If approved, generate invoice automatically
    if (status === BookingStatus.APPROVED) {
        this.generateInvoice(updatedBooking);
    }
  }

  // --- Invoice Operations ---
  generateInvoice(booking: Booking) {
    const invoices = this.getInvoices();
    if (invoices.find(i => i.bookingId === booking.id)) return; // Already exists

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      bookingId: booking.id,
      amount: booking.totalCost,
      damageCharges: 0,
      lateFees: 0,
      isPaid: false,
      generatedAt: new Date().toISOString()
    };
    this.setStorage('invoices', [...invoices, newInvoice]);
  }
}

export const db = new MockDatabase();