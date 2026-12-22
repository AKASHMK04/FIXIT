const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const ProfessionalProfile = require('../models/ProfessionalProfile');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const SavedProfessional = require('../models/SavedProfessional');
const { recalculateProfessionalRating } = require('../controllers/reviewController');

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing FixIt collections...');
    await Promise.all([
      Review.deleteMany({}),
      SavedProfessional.deleteMany({}),
      Booking.deleteMany({}),
      Service.deleteMany({}),
      ProfessionalProfile.deleteMany({}),
      User.deleteMany({}),
    ]);

    // 1. Admin User
    const admin = await User.create({
      name: 'Arjun Mehta (Admin)',
      email: 'admin@fixit.in',
      phone: '+91 9800000001',
      password: 'Password123!',
      role: 'admin',
    });

    // 2. Customer Users (2 demo accounts)
    const customers = await User.create([
      {
        name: 'Ananya Sharma',
        email: 'ananya@fixit.in',
        phone: '+91 9845012345',
        password: 'Password123!',
        role: 'customer',
        addresses: [
          {
            label: 'Home',
            fullAddress: 'Flat 402, Greenview Residency, Indiranagar',
            city: 'Bengaluru',
            pincode: '560038',
            isDefault: true,
          },
          {
            label: 'Parents Home',
            fullAddress: '18, 4th Cross, Koramangala 3rd Block',
            city: 'Bengaluru',
            pincode: '560034',
            isDefault: false,
          },
        ],
      },
      {
        name: 'Rohan Deshmukh',
        email: 'rohan@fixit.in',
        phone: '+91 9820198765',
        password: 'Password123!',
        role: 'customer',
        addresses: [
          {
            label: 'Apartment',
            fullAddress: '704, Sea Breeze Towers, Bandra West',
            city: 'Mumbai',
            pincode: '400050',
            isDefault: true,
          },
        ],
      },
    ]);

    // 3. 8 Approved Professionals + 1 Pending Professional
    const prosSeed = [
      {
        name: 'Rajesh Kumar',
        email: 'rajesh.plumbing@fixit.in',
        phone: '+91 9845111222',
        category: 'Plumbing',
        city: 'Bengaluru',
        serviceAreas: ['Indiranagar', 'Koramangala', 'Whitefield', 'HSR Layout'],
        experience: 9,
        skills: ['Pipe Leak Repair', 'Bathroom Fitting', 'Water Tank Cleaning', 'Motor Installation'],
        bio: 'Certified master plumber with 9+ years solving residential pipe leaks, concealed plumbing, and bathroom upgrades across Bengaluru.',
        certifications: ['NSDC Certified Plumbing Technician'],
        verificationStatus: 'Approved',
        services: [
          {
            name: 'Tap & Mixer Repair / Replacement',
            category: 'Plumbing',
            description: 'Quick diagnosis and replacement of leaking taps, wall mixers, and angle valves with genuine spares.',
            price: 349,
            duration: '45 mins',
          },
          {
            name: 'Concealed Pipe Leak Detection & Fix',
            category: 'Plumbing',
            description: 'Precision leak detection and durable pipe joint sealing for kitchen and bathroom pipelines.',
            price: 699,
            duration: '90 mins',
          },
        ],
      },
      {
        name: 'Vikram Singh',
        email: 'vikram.electrical@fixit.in',
        phone: '+91 9811222333',
        category: 'Electrical Services',
        city: 'Delhi',
        serviceAreas: ['South Delhi', 'Dwarka', 'Rohini', 'Vasant Kunj'],
        experience: 11,
        skills: ['MCB & Fuse Repair', 'Inverter Setup', 'Full Home Wiring', 'Ceiling Fan & Lighting'],
        bio: 'Licensed electrician specializing in fault finding, MCB distribution boards, inverter backup setups, and modular switchboards.',
        certifications: ['ITI Electrical Wireman License'],
        verificationStatus: 'Approved',
        services: [
          {
            name: 'Switchboard & MCB Fault Repair',
            category: 'Electrical Services',
            description: 'Safe inspection and repair of tripping MCBs, burnt sockets, and short circuits.',
            price: 399,
            duration: '60 mins',
          },
          {
            name: 'Inverter & Battery Installation',
            category: 'Electrical Services',
            description: 'Complete single/double battery home inverter setup with earthing safety verification.',
            price: 899,
            duration: '120 mins',
          },
        ],
      },
      {
        name: 'Priya Nair',
        email: 'priya.cleaning@fixit.in',
        phone: '+91 9895333444',
        category: 'Home Cleaning',
        city: 'Bengaluru',
        serviceAreas: ['Indiranagar', 'Jayanagar', 'JP Nagar', 'MG Road'],
        experience: 6,
        skills: ['Deep Kitchen Cleaning', 'Bathroom Descaling', 'Sofa Shampooing', 'Move-in Sanitization'],
        bio: 'Detail-oriented home hygiene specialist using eco-friendly solutions and mechanized scrubbers for spotless apartments.',
        certifications: ['EcoClean Professional Hygiene Certified'],
        verificationStatus: 'Approved',
        services: [
          {
            name: 'Complete 2BHK Deep Home Cleaning',
            category: 'Home Cleaning',
            description: 'Thorough floor scrubbing, bathroom descaling, kitchen degreasing, and balcony dusting.',
            price: 1799,
            duration: '240 mins',
          },
          {
            name: 'Bathroom Deep Descaling & Sanitization',
            category: 'Home Cleaning',
            description: 'Hard-water stain removal, tile grout scrubbing, and exhaust/fixture sanitization.',
            price: 599,
            duration: '75 mins',
          },
        ],
      },
      {
        name: 'Suresh Verma',
        email: 'suresh.appliance@fixit.in',
        phone: '+91 9820444555',
        category: 'Appliance Repair',
        city: 'Mumbai',
        serviceAreas: ['Bandra', 'Andheri', 'Juhu', 'Powai'],
        experience: 8,
        skills: ['Washing Machine Repair', 'Refrigerator Cooling Fix', 'Microwave PCB', 'RO Purifier Service'],
        bio: 'Multi-brand home appliance technician experienced with front-load washers, inverter fridges, and RO water purifiers.',
        certifications: ['Authorized Multi-Brand Appliance Specialist'],
        verificationStatus: 'Approved',
        services: [
          {
            name: 'Washing Machine Checkup & Drain Fix',
            category: 'Appliance Repair',
            description: 'Drum noise diagnosis, inlet valve cleaning, drain pump repair, and spin troubleshooting.',
            price: 449,
            duration: '60 mins',
          },
          {
            name: 'Refrigerator Gas Refill & Cooling Repair',
            category: 'Appliance Repair',
            description: 'Thermostat inspection, compressor relay check, and refrigerant top-up.',
            price: 1299,
            duration: '90 mins',
          },
        ],
      },
      {
        name: 'Imran Khan',
        email: 'imran.painting@fixit.in',
        phone: '+91 9849555666',
        category: 'Painting',
        city: 'Hyderabad',
        serviceAreas: ['Gachibowli', 'Madhapur', 'Banjara Hills', 'Jubilee Hills'],
        experience: 10,
        skills: ['Interior Emulsion', 'Waterproofing Putty', 'Texture Accent Walls', 'Wood Polish'],
        bio: 'Master residential painter delivering smooth putty finish, damp-proof priming, and zero-mess interior makeovers.',
        certifications: ['Asian Paints Trained Applicator'],
        verificationStatus: 'Approved',
        services: [
          {
            name: 'Single Room Repainting (Labor)',
            category: 'Painting',
            description: 'Wall sanding, 1 coat primer, and 2 coats emulsion paint for a standard bedroom.',
            price: 1599,
            duration: '300 mins',
          },
          {
            name: 'Damp Wall Waterproofing & Putty Patch',
            category: 'Painting',
            description: 'Scraping peeling paint, applying waterproof sealant, and double-coat smooth wall putty.',
            price: 1199,
            duration: '180 mins',
          },
        ],
      },
      {
        name: 'Karthik Reddy',
        email: 'karthik.carpentry@fixit.in',
        phone: '+91 9840666777',
        category: 'Carpentry',
        city: 'Chennai',
        serviceAreas: ['Adyar', 'Velachery', 'Anna Nagar', 'T. Nagar'],
        experience: 12,
        skills: ['Door Hinge & Lock Fix', 'Modular Wardrobe Repair', 'Custom Shelving', 'Furniture Assembly'],
        bio: 'Experienced carpenter for modular kitchen hinges, sliding wardrobe tracks, door alignment, and bespoke wood repairs.',
        certifications: ['Master Woodwork Guild Member'],
        verificationStatus: 'Approved',
        services: [
          {
            name: 'Door Lock & Hinge Alignment',
            category: 'Carpentry',
            description: 'Fix sagging wooden doors, replace mortise locks, and install hydraulic door closers.',
            price: 399,
            duration: '60 mins',
          },
          {
            name: 'Wardrobe Sliding Channel & Drawer Repair',
            category: 'Carpentry',
            description: 'Replacement of faulty telescopic drawer channels and soft-close cabinet hinges.',
            price: 649,
            duration: '90 mins',
          },
        ],
      },
      {
        name: 'Manoj Tiwari',
        email: 'manoj.ac@fixit.in',
        phone: '+91 9823777888',
        category: 'AC Repair',
        city: 'Pune',
        serviceAreas: ['Kothrud', 'Baner', 'Viman Nagar', 'Wakad'],
        experience: 7,
        skills: ['Split AC Jet Service', 'Gas Charging', 'PCB Repair', 'AC Uninstallation & Install'],
        bio: 'HVAC technician specializing in split and window AC foam-jet servicing, refrigerant leak testing, and cooling optimization.',
        certifications: ['HVAC & Refrigeration Trade Certificate'],
        verificationStatus: 'Approved',
        services: [
          {
            name: 'Split AC Foam-Jet Deep Service',
            category: 'AC Repair',
            description: 'High-pressure jet cleaning of indoor coils, drain pipe flushing, and outdoor condenser wash.',
            price: 499,
            duration: '60 mins',
          },
          {
            name: 'AC Cooling Check & Gas Top-Up',
            category: 'AC Repair',
            description: 'Pressure testing, flare nut leak repair, and R32/R410A refrigerant refill.',
            price: 1899,
            duration: '90 mins',
          },
        ],
      },
      {
        name: 'Deepak Patel',
        email: 'deepak.pest@fixit.in',
        phone: '+91 9825888999',
        category: 'Pest Control',
        city: 'Ahmedabad',
        serviceAreas: ['Navrangpura', 'Satellite', 'Bodakdev', 'SG Highway'],
        experience: 8,
        skills: ['Cockroach Gel Treatment', 'Termite Drilling', 'Bed Bug Spray', 'Mosquito Fogging'],
        bio: 'Government-licensed pest management specialist offering odorless, child-safe gel and barrier treatments for homes.',
        certifications: ['Central Insecticides Board Certified'],
        verificationStatus: 'Approved',
        services: [
          {
            name: 'Odorless Cockroach & Ant Gel Treatment',
            category: 'Pest Control',
            description: 'Kitchen cabinet gel baiting and crack-crevice spray with zero strong fumes.',
            price: 799,
            duration: '60 mins',
          },
          {
            name: 'Complete 2BHK Termite Control Inspection & Barrier',
            category: 'Pest Control',
            description: 'Wall-floor junction drilling and termiticide injection with woodwork protection.',
            price: 2499,
            duration: '150 mins',
          },
        ],
      },
      // Pending verification demo professional
      {
        name: 'Neha Kulkarni',
        email: 'neha.pending@fixit.in',
        phone: '+91 9890123456',
        category: 'Home Cleaning',
        city: 'Pune',
        serviceAreas: ['Aundh', 'Hinjewadi'],
        experience: 4,
        skills: ['Kitchen Degreasing', 'Sofa Vacuuming'],
        bio: 'Home organization and eco-cleaning specialist awaiting profile approval.',
        certifications: [],
        verificationStatus: 'Pending',
        services: [],
      },
    ];

    const createdPros = [];
    const createdServices = [];

    for (const p of prosSeed) {
      const user = await User.create({
        name: p.name,
        email: p.email,
        phone: p.phone,
        password: 'Password123!',
        role: 'professional',
      });

      const profile = await ProfessionalProfile.create({
        userId: user._id,
        category: p.category,
        skills: p.skills,
        experience: p.experience,
        bio: p.bio,
        city: p.city,
        serviceAreas: p.serviceAreas,
        certifications: p.certifications,
        verificationStatus: p.verificationStatus,
        availability: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          startTime: '09:00',
          endTime: '19:00',
        },
        isAvailable: true,
      });

      createdPros.push({ user, profile });

      for (const svc of p.services) {
        const createdSvc = await Service.create({
          professionalId: profile._id,
          name: svc.name,
          category: svc.category,
          description: svc.description,
          price: svc.price,
          duration: svc.duration,
          isActive: true,
        });
        createdServices.push(createdSvc);
      }
    }

    // 4. Create sample bookings across statuses
    const today = new Date();
    const dayOffset = (days) => {
      const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + days));
      return d;
    };

    const plumbingPro = createdPros[0].profile;
    const plumbingSvc1 = createdServices[0];
    const cleaningPro = createdPros[2].profile;
    const cleaningSvc1 = createdServices[4];
    const acPro = createdPros[6].profile;
    const acSvc1 = createdServices[12];
    const electricalPro = createdPros[1].profile;
    const electricalSvc1 = createdServices[2];
    const appliancePro = createdPros[3].profile;
    const applianceSvc1 = createdServices[6];

    const completedBooking1 = await Booking.create({
      customerId: customers[0]._id,
      professionalId: plumbingPro._id,
      serviceId: plumbingSvc1._id,
      bookingDate: dayOffset(-7),
      timeSlot: '10:00 - 11:00',
      address: 'Flat 402, Greenview Residency, Indiranagar, Bengaluru 560038',
      problemDescription: 'Kitchen sink mixer tap is dripping continuously.',
      estimatedPrice: plumbingSvc1.price,
      status: 'Completed',
      completedAt: dayOffset(-7),
    });

    const completedBooking2 = await Booking.create({
      customerId: customers[1]._id,
      professionalId: plumbingPro._id,
      serviceId: createdServices[1]._id,
      bookingDate: dayOffset(-12),
      timeSlot: '14:00 - 15:00',
      address: '704, Sea Breeze Towers, Bandra West, Mumbai 400050',
      problemDescription: 'Dampness behind master bathroom shower wall.',
      estimatedPrice: createdServices[1].price,
      status: 'Completed',
      completedAt: dayOffset(-12),
    });

    const completedBooking3 = await Booking.create({
      customerId: customers[0]._id,
      professionalId: cleaningPro._id,
      serviceId: cleaningSvc1._id,
      bookingDate: dayOffset(-4),
      timeSlot: '09:00 - 10:00',
      address: 'Flat 402, Greenview Residency, Indiranagar, Bengaluru 560038',
      problemDescription: 'Full 2BHK deep clean before family visit.',
      estimatedPrice: cleaningSvc1.price,
      status: 'Completed',
      completedAt: dayOffset(-4),
    });

    const completedBooking4 = await Booking.create({
      customerId: customers[1]._id,
      professionalId: appliancePro._id,
      serviceId: applianceSvc1._id,
      bookingDate: dayOffset(-3),
      timeSlot: '11:00 - 12:00',
      address: '704, Sea Breeze Towers, Bandra West, Mumbai 400050',
      problemDescription: 'Front-load washing machine stops before spin cycle.',
      estimatedPrice: applianceSvc1.price,
      status: 'Completed',
      completedAt: dayOffset(-3),
    });

    // Active / Pending / Accepted bookings
    await Booking.create([
      {
        customerId: customers[0]._id,
        professionalId: plumbingPro._id,
        serviceId: createdServices[1]._id,
        bookingDate: dayOffset(2),
        timeSlot: '11:00 - 12:00',
        address: '18, 4th Cross, Koramangala 3rd Block, Bengaluru 560034',
        problemDescription: 'Check low water pressure in utility area pipeline.',
        estimatedPrice: createdServices[1].price,
        status: 'Pending',
      },
      {
        customerId: customers[0]._id,
        professionalId: acPro._id,
        serviceId: acSvc1._id,
        bookingDate: dayOffset(1),
        timeSlot: '15:00 - 16:00',
        address: 'Flat 402, Greenview Residency, Indiranagar, Bengaluru 560038',
        problemDescription: 'Bedroom split AC needs seasonal foam jet service.',
        estimatedPrice: acSvc1.price,
        status: 'Accepted',
      },
      {
        customerId: customers[1]._id,
        professionalId: electricalPro._id,
        serviceId: electricalSvc1._id,
        bookingDate: dayOffset(0),
        timeSlot: '16:00 - 17:00',
        address: '704, Sea Breeze Towers, Bandra West, Mumbai 400050',
        problemDescription: 'Living room MCB trips whenever geyser is switched on.',
        estimatedPrice: electricalSvc1.price,
        status: 'In Progress',
      },
    ]);

    // 5. Create sample reviews & recalculate ratings
    await Review.create([
      {
        customerId: customers[0]._id,
        professionalId: plumbingPro._id,
        bookingId: completedBooking1._id,
        rating: 5,
        comment: 'Rajesh arrived right on time, replaced the cartridge cleanly, and tested for leaks. Very polite and transparent.',
      },
      {
        customerId: customers[1]._id,
        professionalId: plumbingPro._id,
        bookingId: completedBooking2._id,
        rating: 4,
        comment: 'Identified the concealed joint leak quickly without breaking unnecessary tiles. Recommended!',
      },
      {
        customerId: customers[0]._id,
        professionalId: cleaningPro._id,
        bookingId: completedBooking3._id,
        rating: 5,
        comment: 'Priya did a fantastic job with the kitchen chimney area and bathrooms. Everything looks brand new.',
      },
      {
        customerId: customers[1]._id,
        professionalId: appliancePro._id,
        bookingId: completedBooking4._id,
        rating: 5,
        comment: 'Cleared a coin stuck in the drain pump and checked the motor brushes. Honest diagnosis.',
      },
    ]);

    for (const { profile } of createdPros) {
      await recalculateProfessionalRating(profile._id);
    }

    // 6. Save a favourite professional for Ananya
    await SavedProfessional.create({
      customerId: customers[0]._id,
      professionalId: plumbingPro._id,
    });

    console.log('Seed completed successfully!');
    console.log(`Admin: ${admin.email} / Password123!`);
    console.log(`Customer 1: ${customers[0].email} / Password123!`);
    console.log(`Customer 2: ${customers[1].email} / Password123!`);
    console.log(`Professional (Approved): ${createdPros[0].user.email} / Password123!`);
    console.log(`Professional (Pending): ${createdPros[8].user.email} / Password123!`);
    console.log(`Total services created: ${createdServices.length}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
