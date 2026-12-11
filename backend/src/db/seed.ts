import bcrypt from 'bcryptjs';
import { AppDatabase } from '../db/database';
import { EventRepository } from '../repositories/eventRepository';
import { UserRepository } from '../repositories/userRepository';

function daysAhead(days: number, hourUtc = 19): string {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  d.setUTCHours(hourUtc, 0, 0, 0);
  return d.toISOString();
}

/**
 * Seeds default demo accounts (admin + user) and starter upcoming events if empty.
 */
export async function seedDatabase(db: AppDatabase): Promise<void> {
  const userRepo = new UserRepository(db);
  const eventRepo = new EventRepository(db);

  if (!userRepo.findByEmail('admin@eventhub.com')) {
    const adminHash = await bcrypt.hash('Admin123!', 10);
    userRepo.create({
      name: 'EventHub Admin',
      email: 'admin@eventhub.com',
      passwordHash: adminHash,
      role: 'admin'
    });
  }

  if (!userRepo.findByEmail('user@eventhub.com')) {
    const userHash = await bcrypt.hash('User123!', 10);
    userRepo.create({
      name: 'Demo Attendee',
      email: 'user@eventhub.com',
      passwordHash: userHash,
      role: 'user'
    });
  }

  const existingEvents = eventRepo.search({ includePast: true }, new Date().toISOString());
  if (existingEvents.length === 0) {
    const starterEvents = [
      {
        eventCode: 'CON-2027-01',
        name: 'Midnight Neon Symphony',
        venue: 'Grand Civic Arena, Mumbai',
        category: 'concert',
        dateTime: daysAhead(7, 19),
        ticketPrice: 79.0,
        seatsAvailable: 140
      },
      {
        eventCode: 'CNF-2027-02',
        name: 'AI & Cloud Engineering Summit',
        venue: 'TechPark Convention Center, Bengaluru',
        category: 'conference',
        dateTime: daysAhead(14, 9),
        ticketPrice: 149.0,
        seatsAvailable: 220
      },
      {
        eventCode: 'SPT-2027-03',
        name: 'Premier Champions Cup Final',
        venue: 'National Olympic Stadium, Delhi',
        category: 'sports',
        dateTime: daysAhead(21, 17),
        ticketPrice: 65.0,
        seatsAvailable: 85
      },
      {
        eventCode: 'THT-2027-04',
        name: 'The Glass Horizon Stage Play',
        venue: 'Royal Heritage Theatre, Pune',
        category: 'theatre',
        dateTime: daysAhead(10, 18),
        ticketPrice: 45.0,
        seatsAvailable: 0
      },
      {
        eventCode: 'CON-2027-05',
        name: 'Acoustic Horizon Unplugged',
        venue: 'Waterfront Amphitheatre, Goa',
        category: 'concert',
        dateTime: daysAhead(28, 20),
        ticketPrice: 55.0,
        seatsAvailable: 60
      }
    ];

    for (const evt of starterEvents) {
      eventRepo.create(evt);
    }
  }
}
