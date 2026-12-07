import mongoose from 'mongoose';
import User from './models/User.js';
import Business from './models/Business.js';
import Service from './models/Service.js';
import Token from './models/Token.js';
import Feedback from './models/Feedback.js';
import Notification from './models/Notification.js';
import { connectDB } from './config/db.js';

export const seedData = async () => {
  console.log('--- Clearing existing collections ---');
  await Promise.all([
    User.deleteMany({}),
    Business.deleteMany({}),
    Service.deleteMany({}),
    Token.deleteMany({}),
    Feedback.deleteMany({}),
    Notification.deleteMany({})
  ]);

  console.log('--- Creating Users & Businesses ---');

  // 1. Admin
  const admin = await User.create({
    name: 'Alex Vance (Platform Admin)',
    email: 'admin@queueless.com',
    password: 'Password123!',
    role: 'admin',
    phone: '+1 (555) 000-1111'
  });

  // 2. Customers
  const customer1 = await User.create({
    name: 'Jordan Reed',
    email: 'customer@queueless.com',
    password: 'Password123!',
    role: 'customer',
    phone: '+1 (555) 234-5678'
  });

  const customer2 = await User.create({
    name: 'Samira Khan',
    email: 'samira@queueless.com',
    password: 'Password123!',
    role: 'customer',
    phone: '+1 (555) 345-6789'
  });

  const customer3 = await User.create({
    name: 'Liam O’Connor',
    email: 'liam@queueless.com',
    password: 'Password123!',
    role: 'customer',
    phone: '+1 (555) 456-7890'
  });

  // 3. Business 1: Urban Groom Barbershop
  const barberOwner = await User.create({
    name: 'Marcus Sterling',
    email: 'barber.owner@queueless.com',
    password: 'Password123!',
    role: 'business_owner',
    phone: '+1 (555) 123-4001'
  });

  const barberBusiness = await Business.create({
    name: 'Urban Groom Barbershop & Spa',
    category: 'Salon & Barbershop',
    description: 'Premier grooming experience offering master precision haircuts, traditional hot towel shaves, and beard craft.',
    address: '424 Fashion Avenue, Suite 102',
    city: 'Downtown',
    phone: '+1 (555) 123-4000',
    email: 'hello@urbangroom.com',
    ownerId: barberOwner._id,
    tokenPrefix: 'UG',
    dailyTokenCounter: 8,
    lastCounterReset: new Date(),
    queueStatus: 'ACTIVE',
    averageServiceDuration: 25,
    rating: 4.9,
    ratingCount: 32,
    operatingHours: {
      open: '08:30',
      close: '19:30',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    }
  });

  barberOwner.businessId = barberBusiness._id;
  await barberOwner.save();

  const barberStaff = await User.create({
    name: 'Elena Rossi',
    email: 'barber.staff@queueless.com',
    password: 'Password123!',
    role: 'staff',
    phone: '+1 (555) 123-4002',
    businessId: barberBusiness._id
  });

  // Services for Barber
  const barberServices = await Service.insertMany([
    {
      businessId: barberBusiness._id,
      name: 'Signature Haircut & Styling',
      category: 'Haircut',
      description: 'Precision scissor cut, styling, hair wash, and neck trim.',
      estimatedDuration: 25,
      price: 35
    },
    {
      businessId: barberBusiness._id,
      name: 'Deluxe Beard Trim & Hot Towel',
      category: 'Beard',
      description: 'Sculpting, straight-razor detailing with essential oil hot towel.',
      estimatedDuration: 20,
      price: 25
    },
    {
      businessId: barberBusiness._id,
      name: 'Express Clipper Cut',
      category: 'Haircut',
      description: 'Quick clean uniform clipper cut and edge styling.',
      estimatedDuration: 15,
      price: 20
    },
    {
      businessId: barberBusiness._id,
      name: 'Full VIP Grooming Package',
      category: 'Combo',
      description: 'Signature cut, beard detail, facial steam, and scalp massage.',
      estimatedDuration: 45,
      price: 65
    }
  ]);

  // 4. Business 2: Apex Dental Care
  const clinicOwner = await User.create({
    name: 'Dr. Sarah Chen, DDS',
    email: 'clinic.owner@queueless.com',
    password: 'Password123!',
    role: 'business_owner',
    phone: '+1 (555) 987-5001'
  });

  const clinicBusiness = await Business.create({
    name: 'Apex Dental Care & Wellness',
    category: 'Clinic & Healthcare',
    description: 'Modern patient-first dental clinic specializing in preventive health, gentle hygiene cleanings, and cosmetic alignment.',
    address: '810 Meridian Health Boulevard, Suite 3B',
    city: 'Westside',
    phone: '+1 (555) 987-5000',
    email: 'care@apexdental.com',
    ownerId: clinicOwner._id,
    tokenPrefix: 'APX',
    dailyTokenCounter: 6,
    lastCounterReset: new Date(),
    queueStatus: 'ACTIVE',
    averageServiceDuration: 30,
    rating: 4.8,
    ratingCount: 24,
    operatingHours: {
      open: '09:00',
      close: '17:30',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    }
  });

  clinicOwner.businessId = clinicBusiness._id;
  await clinicOwner.save();

  const clinicStaff = await User.create({
    name: 'David Miller (Registered Nurse)',
    email: 'clinic.staff@queueless.com',
    password: 'Password123!',
    role: 'staff',
    phone: '+1 (555) 987-5002',
    businessId: clinicBusiness._id
  });

  const clinicServices = await Service.insertMany([
    {
      businessId: clinicBusiness._id,
      name: 'Routine Consultation & Oral Checkup',
      category: 'Consultation',
      description: 'Comprehensive oral examination, digital bite check, and consultation.',
      estimatedDuration: 20,
      price: 50
    },
    {
      businessId: clinicBusiness._id,
      name: 'Ultrasonic Teeth Hygiene Cleaning',
      category: 'Cleaning',
      description: 'Deep plaque removal, tartar scaling, and high-gloss polish.',
      estimatedDuration: 35,
      price: 90
    },
    {
      businessId: clinicBusiness._id,
      name: 'Emergency Dental Diagnostic',
      category: 'Emergency',
      description: 'Rapid triage for acute toothache, pain relief, and X-ray assessment.',
      estimatedDuration: 15,
      price: 65
    }
  ]);

  // 5. Business 3: QuickFix Electronics Lab
  const repairOwner = await User.create({
    name: 'James Kowalski',
    email: 'repair.owner@queueless.com',
    password: 'Password123!',
    role: 'business_owner',
    phone: '+1 (555) 444-6001'
  });

  const repairBusiness = await Business.create({
    name: 'QuickFix Electronics & Gadget Lab',
    category: 'Repair & Service Center',
    description: 'Certified repair hub for smartphones, laptops, consoles, and smart device diagnostics with on-site warranty.',
    address: '1540 Circuit Square, Unit 12',
    city: 'Tech District',
    phone: '+1 (555) 444-6000',
    email: 'repairs@quickfixlab.com',
    ownerId: repairOwner._id,
    tokenPrefix: 'QF',
    dailyTokenCounter: 6,
    lastCounterReset: new Date(),
    queueStatus: 'ACTIVE',
    averageServiceDuration: 20,
    rating: 4.7,
    ratingCount: 39,
    operatingHours: {
      open: '10:00',
      close: '19:00',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    }
  });

  repairOwner.businessId = repairBusiness._id;
  await repairOwner.save();

  const repairStaff = await User.create({
    name: 'Ravi Patel',
    email: 'repair.staff@queueless.com',
    password: 'Password123!',
    role: 'staff',
    phone: '+1 (555) 444-6002',
    businessId: repairBusiness._id
  });

  const repairServices = await Service.insertMany([
    {
      businessId: repairBusiness._id,
      name: 'Smartphone Screen Glass Replacement',
      category: 'Mobile',
      description: 'OEM grade display installation with color calibration and water seal.',
      estimatedDuration: 35,
      price: 85
    },
    {
      businessId: repairBusiness._id,
      name: 'Battery Diagnostic & Rapid Swap',
      category: 'Battery',
      description: 'Battery health assessment and genuine replacement.',
      estimatedDuration: 20,
      price: 45
    },
    {
      businessId: repairBusiness._id,
      name: 'Port & Audio Cleaning / Inspection',
      category: 'Diagnostic',
      description: 'Ultrasonic lint cleaning and charging port contact restoration.',
      estimatedDuration: 15,
      price: 25
    }
  ]);

  console.log('--- Creating Rich Tokens & Duplicate Records for Each User ---');

  const now = new Date();
  const thirtyMinsAgo = new Date(now.getTime() - 30 * 60 * 1000);
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const twoHoursAgo = new Date(now.getTime() - 120 * 60 * 1000);
  const threeHoursAgo = new Date(now.getTime() - 180 * 60 * 1000);

  // ==========================================
  // BUSINESS 1 (Urban Groom Barbershop) TOKENS
  // ==========================================

  // UG-001 (Completed for Jordan Reed)
  const ug1 = await Token.create({
    tokenNumber: 'UG-001',
    sequenceNumber: 1,
    businessId: barberBusiness._id,
    serviceId: barberServices[0]._id,
    customerId: customer1._id,
    customerName: customer1.name,
    customerPhone: customer1.phone,
    status: 'COMPLETED',
    assignedStaffId: barberStaff._id,
    calledAt: threeHoursAgo,
    servingStartedAt: threeHoursAgo,
    completedAt: new Date(threeHoursAgo.getTime() + 25 * 60 * 1000),
    notes: 'Classic taper fade with side part',
    createdAt: threeHoursAgo,
    updatedAt: new Date(threeHoursAgo.getTime() + 25 * 60 * 1000)
  });

  await Feedback.create({
    tokenId: ug1._id,
    businessId: barberBusiness._id,
    customerId: customer1._id,
    customerName: customer1.name,
    rating: 5,
    comment: 'Elena did an exceptional job with the taper fade. Zero wait in salon because I tracked queue position from my coffee shop!',
    serviceName: barberServices[0].name
  });

  // UG-002 (Completed for Liam O'Connor)
  const ug2 = await Token.create({
    tokenNumber: 'UG-002',
    sequenceNumber: 2,
    businessId: barberBusiness._id,
    serviceId: barberServices[1]._id,
    customerId: customer3._id,
    customerName: customer3.name,
    customerPhone: customer3.phone,
    status: 'COMPLETED',
    assignedStaffId: barberOwner._id,
    calledAt: twoHoursAgo,
    servingStartedAt: twoHoursAgo,
    completedAt: new Date(twoHoursAgo.getTime() + 20 * 60 * 1000),
    notes: 'Beard shape-up and hot towel treatment',
    createdAt: twoHoursAgo,
    updatedAt: new Date(twoHoursAgo.getTime() + 20 * 60 * 1000)
  });

  await Feedback.create({
    tokenId: ug2._id,
    businessId: barberBusiness._id,
    customerId: customer3._id,
    customerName: customer3.name,
    rating: 5,
    comment: 'Fast, precise beard sculpt. The live wait estimate was spot on.',
    serviceName: barberServices[1].name
  });

  // UG-003 (Skipped for Liam O'Connor)
  await Token.create({
    tokenNumber: 'UG-003',
    sequenceNumber: 3,
    businessId: barberBusiness._id,
    serviceId: barberServices[2]._id,
    customerId: customer3._id,
    customerName: customer3.name,
    customerPhone: customer3.phone,
    status: 'SKIPPED',
    assignedStaffId: barberStaff._id,
    calledAt: oneHourAgo,
    notes: 'Customer absent when called at station',
    createdAt: oneHourAgo,
    updatedAt: oneHourAgo
  });

  // UG-004 (Cancelled for Samira Khan)
  await Token.create({
    tokenNumber: 'UG-004',
    sequenceNumber: 4,
    businessId: barberBusiness._id,
    serviceId: barberServices[0]._id,
    customerId: customer2._id,
    customerName: customer2.name,
    customerPhone: customer2.phone,
    status: 'CANCELLED',
    cancellationReason: 'Customer had an urgent meeting conflict',
    cancelledAt: oneHourAgo,
    createdAt: oneHourAgo,
    updatedAt: oneHourAgo
  });

  // UG-005 (SERVING for Robert Vance)
  await Token.create({
    tokenNumber: 'UG-005',
    sequenceNumber: 5,
    businessId: barberBusiness._id,
    serviceId: barberServices[3]._id,
    customerId: customer3._id,
    customerName: 'Robert Vance',
    customerPhone: '+1 (555) 777-8899',
    status: 'SERVING',
    assignedStaffId: barberStaff._id,
    calledAt: new Date(now.getTime() - 12 * 60 * 1000),
    servingStartedAt: new Date(now.getTime() - 12 * 60 * 1000),
    notes: 'Full VIP session currently underway in Chair 1',
    createdAt: new Date(now.getTime() - 35 * 60 * 1000),
    updatedAt: new Date()
  });

  // UG-006 (WAITING for Jordan Reed - Position #1!)
  const customerTokenUG = await Token.create({
    tokenNumber: 'UG-006',
    sequenceNumber: 6,
    businessId: barberBusiness._id,
    serviceId: barberServices[0]._id,
    customerId: customer1._id,
    customerName: customer1.name,
    customerPhone: customer1.phone,
    status: 'WAITING',
    notes: 'First time visitor, medium skin fade preferred',
    createdAt: new Date(now.getTime() - 15 * 60 * 1000),
    updatedAt: new Date()
  });

  // UG-007 (WAITING for Samira Khan - Position #2!)
  await Token.create({
    tokenNumber: 'UG-007',
    sequenceNumber: 7,
    businessId: barberBusiness._id,
    serviceId: barberServices[1]._id,
    customerId: customer2._id,
    customerName: customer2.name,
    customerPhone: customer2.phone,
    status: 'WAITING',
    notes: 'Beard maintenance and trim',
    createdAt: new Date(now.getTime() - 8 * 60 * 1000),
    updatedAt: new Date()
  });

  // UG-008 (CANCELLED for Jordan Reed)
  await Token.create({
    tokenNumber: 'UG-008',
    sequenceNumber: 8,
    businessId: barberBusiness._id,
    serviceId: barberServices[2]._id,
    customerId: customer1._id,
    customerName: customer1.name,
    customerPhone: customer1.phone,
    status: 'CANCELLED',
    cancellationReason: 'Customer rescheduled for tomorrow morning',
    cancelledAt: new Date(now.getTime() - 5 * 60 * 1000),
    createdAt: new Date(now.getTime() - 20 * 60 * 1000),
    updatedAt: new Date()
  });

  // ==========================================
  // BUSINESS 2 (Apex Dental Care) TOKENS
  // ==========================================

  // APX-001 (Completed for Michael Zhang)
  const apx1 = await Token.create({
    tokenNumber: 'APX-001',
    sequenceNumber: 1,
    businessId: clinicBusiness._id,
    serviceId: clinicServices[1]._id,
    customerId: customer3._id,
    customerName: 'Michael Zhang',
    customerPhone: '+1 (555) 888-2233',
    status: 'COMPLETED',
    assignedStaffId: clinicStaff._id,
    calledAt: threeHoursAgo,
    servingStartedAt: threeHoursAgo,
    completedAt: new Date(threeHoursAgo.getTime() + 35 * 60 * 1000),
    notes: 'Routine ultrasonic hygiene scaling',
    createdAt: threeHoursAgo,
    updatedAt: new Date(threeHoursAgo.getTime() + 35 * 60 * 1000)
  });

  await Feedback.create({
    tokenId: apx1._id,
    businessId: clinicBusiness._id,
    customerId: customer3._id,
    customerName: 'Michael Zhang',
    rating: 5,
    comment: 'Dr. Chen and David made the cleaning completely painless. High tech and clean!',
    serviceName: clinicServices[1].name
  });

  // APX-002 (Completed for Samira Khan)
  const apx2 = await Token.create({
    tokenNumber: 'APX-002',
    sequenceNumber: 2,
    businessId: clinicBusiness._id,
    serviceId: clinicServices[0]._id,
    customerId: customer2._id,
    customerName: customer2.name,
    customerPhone: customer2.phone,
    status: 'COMPLETED',
    assignedStaffId: clinicOwner._id,
    calledAt: twoHoursAgo,
    servingStartedAt: twoHoursAgo,
    completedAt: new Date(twoHoursAgo.getTime() + 20 * 60 * 1000),
    notes: 'Annual oral checkup and digital bite imaging',
    createdAt: twoHoursAgo,
    updatedAt: new Date(twoHoursAgo.getTime() + 20 * 60 * 1000)
  });

  await Feedback.create({
    tokenId: apx2._id,
    businessId: clinicBusiness._id,
    customerId: customer2._id,
    customerName: customer2.name,
    rating: 5,
    comment: 'Very thorough checkup. Transparent waiting queue allowed me to finish work nearby.',
    serviceName: clinicServices[0].name
  });

  // APX-003 (SERVING for Jordan Reed!)
  const customerTokenAPX = await Token.create({
    tokenNumber: 'APX-003',
    sequenceNumber: 3,
    businessId: clinicBusiness._id,
    serviceId: clinicServices[0]._id,
    customerId: customer1._id,
    customerName: customer1.name,
    customerPhone: customer1.phone,
    status: 'SERVING',
    assignedStaffId: clinicOwner._id,
    calledAt: new Date(now.getTime() - 8 * 60 * 1000),
    servingStartedAt: new Date(now.getTime() - 8 * 60 * 1000),
    notes: 'Consultation for tooth sensitivity in lower molar',
    createdAt: new Date(now.getTime() - 40 * 60 * 1000),
    updatedAt: new Date()
  });

  // APX-004 (WAITING for Liam O'Connor)
  await Token.create({
    tokenNumber: 'APX-004',
    sequenceNumber: 4,
    businessId: clinicBusiness._id,
    serviceId: clinicServices[2]._id,
    customerId: customer3._id,
    customerName: customer3.name,
    customerPhone: customer3.phone,
    status: 'WAITING',
    notes: 'Emergency toothache triage',
    createdAt: new Date(now.getTime() - 10 * 60 * 1000),
    updatedAt: new Date()
  });

  // APX-005 (WAITING for Chloe Bennett)
  await Token.create({
    tokenNumber: 'APX-005',
    sequenceNumber: 5,
    businessId: clinicBusiness._id,
    serviceId: clinicServices[1]._id,
    customerId: customer2._id,
    customerName: 'Chloe Bennett',
    customerPhone: '+1 (555) 333-7744',
    status: 'WAITING',
    notes: 'Ultrasonic teeth cleaning',
    createdAt: new Date(now.getTime() - 4 * 60 * 1000),
    updatedAt: new Date()
  });

  // ==========================================
  // BUSINESS 3 (QuickFix Electronics Lab) TOKENS
  // ==========================================

  // QF-001 (Completed for Jordan Reed)
  const qf1 = await Token.create({
    tokenNumber: 'QF-001',
    sequenceNumber: 1,
    businessId: repairBusiness._id,
    serviceId: repairServices[0]._id,
    customerId: customer1._id,
    customerName: customer1.name,
    customerPhone: customer1.phone,
    status: 'COMPLETED',
    assignedStaffId: repairStaff._id,
    calledAt: threeHoursAgo,
    servingStartedAt: threeHoursAgo,
    completedAt: new Date(threeHoursAgo.getTime() + 35 * 60 * 1000),
    notes: 'iPhone 14 Pro screen glass swap',
    createdAt: threeHoursAgo,
    updatedAt: new Date(threeHoursAgo.getTime() + 35 * 60 * 1000)
  });

  await Feedback.create({
    tokenId: qf1._id,
    businessId: repairBusiness._id,
    customerId: customer1._id,
    customerName: customer1.name,
    rating: 5,
    comment: 'Replaced my display in 35 minutes flat. High quality OEM screen, looks brand new.',
    serviceName: repairServices[0].name
  });

  // QF-002 (SERVING for Liam O'Connor)
  await Token.create({
    tokenNumber: 'QF-002',
    sequenceNumber: 2,
    businessId: repairBusiness._id,
    serviceId: repairServices[1]._id,
    customerId: customer3._id,
    customerName: customer3.name,
    customerPhone: customer3.phone,
    status: 'SERVING',
    assignedStaffId: repairStaff._id,
    calledAt: new Date(now.getTime() - 10 * 60 * 1000),
    servingStartedAt: new Date(now.getTime() - 10 * 60 * 1000),
    notes: 'Battery health diagnostic and rapid replacement',
    createdAt: new Date(now.getTime() - 30 * 60 * 1000),
    updatedAt: new Date()
  });

  // QF-003 (WAITING for Sophia Davis)
  await Token.create({
    tokenNumber: 'QF-003',
    sequenceNumber: 3,
    businessId: repairBusiness._id,
    serviceId: repairServices[0]._id,
    customerId: customer1._id,
    customerName: 'Sophia Davis',
    customerPhone: '+1 (555) 777-1122',
    status: 'WAITING',
    notes: 'Cracked iPad Air screen',
    createdAt: new Date(now.getTime() - 15 * 60 * 1000),
    updatedAt: new Date()
  });

  // QF-004 (WAITING for Samira Khan)
  await Token.create({
    tokenNumber: 'QF-004',
    sequenceNumber: 4,
    businessId: repairBusiness._id,
    serviceId: repairServices[2]._id,
    customerId: customer2._id,
    customerName: customer2.name,
    customerPhone: customer2.phone,
    status: 'WAITING',
    notes: 'Charging port lint removal and speaker cleaning',
    createdAt: new Date(now.getTime() - 6 * 60 * 1000),
    updatedAt: new Date()
  });

  console.log('--- Creating Isolated Personal Notifications for EACH User ---');

  // ==========================================
  // NOTIFICATIONS FOR CUSTOMER 1 (Jordan Reed)
  // ==========================================
  await Notification.insertMany([
    {
      userId: customer1._id,
      businessId: barberBusiness._id,
      tokenId: customerTokenUG._id,
      type: 'TOKEN_GENERATED',
      title: 'Token UG-006 Issued',
      message: 'You joined the queue at Urban Groom Barbershop. 1 person ahead. ~20 mins wait.',
      isRead: false,
      createdAt: new Date(now.getTime() - 15 * 60 * 1000)
    },
    {
      userId: customer1._id,
      businessId: clinicBusiness._id,
      tokenId: customerTokenAPX._id,
      type: 'TOKEN_CALLED',
      title: '🔔 Token APX-003 is Serving!',
      message: 'Dr. Sarah Chen is ready for your consultation at Apex Dental Care Room 2.',
      isRead: false,
      createdAt: new Date(now.getTime() - 8 * 60 * 1000)
    },
    {
      userId: customer1._id,
      businessId: repairBusiness._id,
      tokenId: qf1._id,
      type: 'TOKEN_COMPLETED',
      title: 'Service Completed at QuickFix Lab',
      message: 'Your Smartphone Screen Replacement (QF-001) is complete. Thank you for your review!',
      isRead: true,
      createdAt: twoHoursAgo
    },
    {
      userId: customer1._id,
      businessId: barberBusiness._id,
      type: 'TOKEN_CANCELLED',
      title: 'Token UG-008 Cancelled',
      message: 'Your token was cancelled as requested: Customer rescheduled for tomorrow morning.',
      isRead: true,
      createdAt: new Date(now.getTime() - 5 * 60 * 1000)
    }
  ]);

  // ==========================================
  // NOTIFICATIONS FOR CUSTOMER 2 (Samira Khan)
  // ==========================================
  await Notification.insertMany([
    {
      userId: customer2._id,
      businessId: barberBusiness._id,
      type: 'TOKEN_GENERATED',
      title: 'Token UG-007 Confirmed',
      message: 'Your token UG-007 is active at Urban Groom Barbershop. Estimated wait: ~25 mins.',
      isRead: false,
      createdAt: new Date(now.getTime() - 8 * 60 * 1000)
    },
    {
      userId: customer2._id,
      businessId: repairBusiness._id,
      type: 'TOKEN_GENERATED',
      title: 'Token QF-004 Issued',
      message: 'You joined the diagnostic queue at QuickFix Electronics Lab. 1 customer ahead.',
      isRead: false,
      createdAt: new Date(now.getTime() - 6 * 60 * 1000)
    },
    {
      userId: customer2._id,
      businessId: clinicBusiness._id,
      type: 'TOKEN_COMPLETED',
      title: 'Dental Checkup Completed',
      message: 'Your consultation (APX-002) at Apex Dental Care has concluded. Thank you for visiting!',
      isRead: true,
      createdAt: twoHoursAgo
    }
  ]);

  // ==========================================
  // NOTIFICATIONS FOR CUSTOMER 3 (Liam O'Connor)
  // ==========================================
  await Notification.insertMany([
    {
      userId: customer3._id,
      businessId: repairBusiness._id,
      type: 'TOKEN_CALLED',
      title: '🔔 Token QF-002 is Now Serving!',
      message: 'Ravi Patel is ready for your Battery Diagnostic at QuickFix Electronics Lab.',
      isRead: false,
      createdAt: new Date(now.getTime() - 10 * 60 * 1000)
    },
    {
      userId: customer3._id,
      businessId: clinicBusiness._id,
      type: 'TOKEN_APPROACHING',
      title: 'Your Turn is Approaching (APX-004)',
      message: 'You are next in line for Emergency Dental Diagnostic at Apex Dental Care.',
      isRead: false,
      createdAt: new Date(now.getTime() - 4 * 60 * 1000)
    },
    {
      userId: customer3._id,
      businessId: barberBusiness._id,
      type: 'TOKEN_SKIPPED',
      title: 'Token UG-003 Marked Skipped',
      message: 'Your token was skipped because you were absent at counter call. Contact desk to re-queue.',
      isRead: true,
      createdAt: oneHourAgo
    }
  ]);

  // ==========================================
  // NOTIFICATIONS FOR BARBER OWNER (Marcus Sterling)
  // ==========================================
  await Notification.insertMany([
    {
      userId: barberOwner._id,
      businessId: barberBusiness._id,
      type: 'BUSINESS_ALERT',
      title: 'Queue Peak Alert',
      message: 'Urban Groom Barbershop currently has 2 customers waiting in line with 1 at counter.',
      isRead: false,
      createdAt: new Date(now.getTime() - 10 * 60 * 1000)
    },
    {
      userId: barberOwner._id,
      businessId: barberBusiness._id,
      type: 'BUSINESS_ALERT',
      title: '⭐ New 5-Star Review Received',
      message: 'Jordan Reed left a 5-star review for Signature Haircut: "Elena did an exceptional job..."',
      isRead: false,
      createdAt: twoHoursAgo
    },
    {
      userId: barberOwner._id,
      businessId: barberBusiness._id,
      type: 'BUSINESS_ALERT',
      title: 'Staff Desk Active',
      message: 'Elena Rossi logged into Station 1 and started service for token UG-005.',
      isRead: true,
      createdAt: threeHoursAgo
    }
  ]);

  // ==========================================
  // NOTIFICATIONS FOR BARBER STAFF (Elena Rossi)
  // ==========================================
  await Notification.insertMany([
    {
      userId: barberStaff._id,
      businessId: barberBusiness._id,
      type: 'BUSINESS_ALERT',
      title: 'Now Serving: UG-005',
      message: 'Full VIP Grooming Session underway with customer Robert Vance.',
      isRead: false,
      createdAt: new Date(now.getTime() - 12 * 60 * 1000)
    },
    {
      userId: barberStaff._id,
      businessId: barberBusiness._id,
      type: 'BUSINESS_ALERT',
      title: 'Next Waiting in Line: UG-006',
      message: 'Jordan Reed is next in line for Signature Haircut & Styling.',
      isRead: false,
      createdAt: new Date(now.getTime() - 5 * 60 * 1000)
    }
  ]);

  // ==========================================
  // NOTIFICATIONS FOR CLINIC OWNER (Dr. Sarah Chen)
  // ==========================================
  await Notification.insertMany([
    {
      userId: clinicOwner._id,
      businessId: clinicBusiness._id,
      type: 'BUSINESS_ALERT',
      title: 'Triage Patient at Counter',
      message: 'Token APX-003 (Jordan Reed) is currently active in Consultation Room 2.',
      isRead: false,
      createdAt: new Date(now.getTime() - 8 * 60 * 1000)
    },
    {
      userId: clinicOwner._id,
      businessId: clinicBusiness._id,
      type: 'BUSINESS_ALERT',
      title: '⭐ 5-Star Hygiene Review',
      message: 'Samira Khan reviewed Annual Oral Checkup with high satisfaction rating.',
      isRead: true,
      createdAt: twoHoursAgo
    }
  ]);

  // ==========================================
  // NOTIFICATIONS FOR CLINIC STAFF (David Miller)
  // ==========================================
  await Notification.insertMany([
    {
      userId: clinicStaff._id,
      businessId: clinicBusiness._id,
      type: 'BUSINESS_ALERT',
      title: 'Emergency Triage Waiting',
      message: 'Token APX-004 (Liam O\'Connor) is waiting for acute dental assessment.',
      isRead: false,
      createdAt: new Date(now.getTime() - 10 * 60 * 1000)
    }
  ]);

  // ==========================================
  // NOTIFICATIONS FOR REPAIR OWNER (James Kowalski)
  // ==========================================
  await Notification.insertMany([
    {
      userId: repairOwner._id,
      businessId: repairBusiness._id,
      type: 'BUSINESS_ALERT',
      title: 'Repair Completed',
      message: 'Token QF-001 (iPhone 14 screen replacement) completed and picked up by Jordan Reed.',
      isRead: false,
      createdAt: twoHoursAgo
    },
    {
      userId: repairOwner._id,
      businessId: repairBusiness._id,
      type: 'BUSINESS_ALERT',
      title: 'Lab Diagnostics Underway',
      message: 'Ravi Patel is serving Token QF-002 at Tech Station 1.',
      isRead: true,
      createdAt: oneHourAgo
    }
  ]);

  // ==========================================
  // NOTIFICATIONS FOR REPAIR STAFF (Ravi Patel)
  // ==========================================
  await Notification.insertMany([
    {
      userId: repairStaff._id,
      businessId: repairBusiness._id,
      type: 'BUSINESS_ALERT',
      title: 'Active Desk Service: QF-002',
      message: 'Rapid battery swap for Liam O\'Connor in progress.',
      isRead: false,
      createdAt: new Date(now.getTime() - 10 * 60 * 1000)
    }
  ]);

  // ==========================================
  // NOTIFICATIONS FOR PLATFORM ADMIN (Alex Vance)
  // ==========================================
  await Notification.insertMany([
    {
      userId: admin._id,
      type: 'BUSINESS_ALERT',
      title: 'Platform System Status: Normal',
      message: 'All 3 business tenants are active with real-time Socket.IO streams operational.',
      isRead: false,
      createdAt: new Date(now.getTime() - 30 * 60 * 1000)
    },
    {
      userId: admin._id,
      type: 'BUSINESS_ALERT',
      title: 'Platform Throughput Milestone',
      message: 'Total tokens processed platform-wide has reached 20+ operations today.',
      isRead: false,
      createdAt: oneHourAgo
    }
  ]);

  console.log('--- Realistic Demo Data Successfully Populated for All Users & Businesses! ---');
};

export const seedDatabaseIfEmpty = async () => {
  const businessCount = await Business.countDocuments();
  if (businessCount === 0) {
    console.log('Database is empty. Populating with realistic seed data...');
    await seedData();
  } else {
    console.log(`Database already initialized (${businessCount} businesses found). Skipping initial seed.`);
  }
};

// If run directly: node src/seed.js
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  (async () => {
    try {
      await connectDB();
      await seedData();
      console.log('Seed command completed successfully.');
      process.exit(0);
    } catch (err) {
      console.error('Seed command failed:', err);
      process.exit(1);
    }
  })();
}
