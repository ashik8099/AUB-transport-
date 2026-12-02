let lang = 'en'
try { lang = localStorage.getItem('aub_tms_lang') || 'en' } catch (e) {}

export const getLang = () => lang
export const toggleLang = () => {
  lang = lang === 'en' ? 'bn' : 'en'
  try { localStorage.setItem('aub_tms_lang', lang) } catch (e) {}
  return lang
}

const BN = {
  'Ride smarter. Reserve your seat in seconds.': 'স্মার্টভাবে চলুন। কয়েক সেকেন্ডে সিট রিজার্ভ করুন।',
  'Live schedules, seat selection, easy payments and instant notices — all in one portal.': 'লাইভ সময়সূচি, সিট নির্বাচন, সহজ পেমেন্ট ও তাৎক্ষণিক নোটিশ — সবকিছু এক পোর্টালে।',
  'What our riders say': 'আমাদের যাত্রীরা কী বলেন', 'Share your feedback': 'আপনার মতামত জানান', 'Rating': 'রেটিং', 'Your feedback': 'আপনার মতামত', 'Submit feedback': 'মতামত জমা দিন', 'Thank you for your feedback!': 'আপনার মতামতের জন্য ধন্যবাদ!', 'Customer feedback': 'গ্রাহকের মতামত', 'No feedback yet.': 'এখনও কোনো মতামত নেই।', 'Delete this feedback?': 'এই মতামত মুছবেন?', 'Back to top ↑': 'উপরে যান ↑', '5 – Excellent': '৫ – চমৎকার', '4 – Good': '৪ – ভালো', '3 – Average': '৩ – মাঝারি', '2 – Poor': '২ – খারাপ', '1 – Very poor': '১ – খুব খারাপ',
  'Booking my seat takes seconds, and I always know when the bus leaves.': 'সিট বুক করতে কয়েক সেকেন্ড লাগে, আর বাস কখন ছাড়বে তা সবসময় জানা থাকে।', 'The route map and fares are clear. No more waiting in long queues.': 'রুট ম্যাপ ও ভাড়া পরিষ্কার। আর লম্বা লাইনে দাঁড়াতে হয় না।', 'Notices about schedule changes are quick and helpful.': 'সময়সূচি পরিবর্তনের নোটিশ দ্রুত পাওয়া যায় এবং খুব কাজে লাগে।',
  'Home': 'হোম', 'About': 'আমাদের সম্পর্কে', 'Contact': 'যোগাযোগ', 'Login': 'লগইন', 'Overview': 'ওভারভিউ', 'Buses': 'বাস', 'Routes': 'রুট', 'Schedules': 'সময়সূচি', 'Bookings': 'বুকিং', 'Users': 'ব্যবহারকারী', 'Notices': 'নোটিশ', 'Messages': 'বার্তা', 'Bus schedules': 'বাসের সময়সূচি', 'My bookings': 'আমার বুকিং', 'My profile': 'আমার প্রোফাইল', 'Logout': 'লগআউট', 'My portal': 'আমার পোর্টাল',
  'Manage your transport operations.': 'পরিবহন কার্যক্রম পরিচালনা করুন।', 'Add and maintain the fleet.': 'বাস যোগ ও রক্ষণাবেক্ষণ করুন।', 'Create and manage intercity routes.': 'আন্তঃনগর রুট তৈরি ও পরিচালনা করুন।', 'Create trips and manage availability.': 'ট্রিপ তৈরি করুন ও সিটের সংখ্যা নিয়ন্ত্রণ করুন।', 'Review requests and manage seat reservations.': 'অনুরোধ যাচাই করুন ও সিট রিজার্ভেশন পরিচালনা করুন।', 'Registered user accounts.': 'নিবন্ধিত যাত্রীদের তালিকা।', 'Publish announcements for users.': 'যাত্রীদের জন্য ঘোষণা প্রকাশ করুন।', 'Messages from the contact form.': 'যোগাযোগ ফর্ম থেকে আসা বার্তা।', 'Find a trip and request a seat.': 'ট্রিপ বেছে নিয়ে সিটের অনুরোধ করুন।', 'Stops and fares for every route.': 'প্রতিটি রুটের স্টপ ও ভাড়া।', 'Your seat requests and history.': 'আপনার সিটের অনুরোধ ও ইতিহাস।', 'Latest transport announcements.': 'সর্বশেষ পরিবহন ঘোষণা।', 'Update your contact details.': 'যোগাযোগের তথ্য হালনাগাদ করুন।', 'Upcoming trips. Log in as a user to book a seat.': 'আসন্ন ট্রিপ। সিট বুক করতে যাত্রী হিসেবে লগইন করুন।', 'Bangla Enterprise Transport Management System': 'বাংলা এন্টারপ্রাইজ পরিবহন ব্যবস্থাপনা ব্যবস্থা',
  'User': 'ব্যবহারকারী', 'Admin': 'অ্যাডমিন', 'Sign in as user': 'ব্যবহারকারী হিসেবে লগইন', 'Sign in as admin': 'অ্যাডমিন হিসেবে লগইন', 'Create account': 'অ্যাকাউন্ট তৈরি করুন', 'Full name': 'পূর্ণ নাম', 'Passenger ID': 'ইউজার আইডি', 'Phone (optional)': 'ফোন (ঐচ্ছিক)', 'Phone': 'ফোন', 'Email': 'ইমেইল', 'Password': 'পাসওয়ার্ড', 'New passenger?': 'নতুন ব্যবহারকারী?', 'Already registered?': 'আগেই নিবন্ধিত?', 'Create an account': 'অ্যাকাউন্ট খুলুন', 'Sign in': 'লগইন করুন', 'Transport Management Portal': 'পরিবহন ব্যবস্থাপনা পোর্টাল', 'Demo build: data is saved only in this browser.': 'ডেমো সংস্করণ: তথ্য শুধু এই ব্রাউজারে সংরক্ষিত থাকে।', '← Back to website': '← ওয়েবসাইটে ফিরুন',
  'Email or password is incorrect.': 'ইমেইল বা পাসওয়ার্ড ভুল।', 'This account is not authorized for the user portal.': 'এই অ্যাকাউন্টের ব্যবহারকারী পোর্টালে প্রবেশের অনুমতি নেই।', 'This account is not authorized for the admin portal.': 'এই অ্যাকাউন্টের অ্যাডমিন পোর্টালে প্রবেশের অনুমতি নেই।', 'Too many attempts. Reload the page to retry.': 'অনেকবার চেষ্টা হয়েছে। পেজ রিলোড করে আবার চেষ্টা করুন।', 'Registration successful. Please sign in.': 'নিবন্ধন সফল হয়েছে। অনুগ্রহ করে লগইন করুন।', 'Please enter your name.': 'অনুগ্রহ করে আপনার নাম লিখুন।', 'Please enter a valid phone number.': 'সঠিক ফোন নম্বর দিন।', 'This email or user ID is already registered.': 'এই ইমেইল বা ইউজার আইডি আগেই নিবন্ধিত।',
  'Add a bus': 'বাস যোগ করুন', 'Name': 'নাম', 'Registration no.': 'নিবন্ধন নম্বর', 'Capacity': 'ধারণক্ষমতা', 'Add': 'যোগ করুন', 'Bus': 'বাস', 'Registration': 'নিবন্ধন', 'Seats': 'সিট', 'Status': 'অবস্থা', 'Actions': 'কাজ', 'Action': 'কাজ', 'Deactivate': 'নিষ্ক্রিয় করুন', 'Activate': 'সক্রিয় করুন', 'Delete': 'মুছুন', 'Cancel': 'বাতিল', 'Create route': 'রুট তৈরি করুন', 'From': 'শুরু', 'To': 'গন্তব্য', 'Fare (৳)': 'ভাড়া (৳)', 'Stops': 'স্টপ', 'Journey': 'যাত্রা', 'Fare': 'ভাড়া', 'Route map': 'রুট ম্যাপ', 'Route': 'রুট', 'Create schedule': 'সময়সূচি তৈরি করুন', 'Date': 'তারিখ', 'Time': 'সময়', 'Add an active bus and a route first.': 'আগে একটি সক্রিয় বাস ও একটি রুট যোগ করুন।', 'When': 'কখন', 'Seats left': 'খালি সিট', 'Publish notice': 'নোটিশ প্রকাশ করুন', 'Title': 'শিরোনাম', 'Publish': 'প্রকাশ করুন', 'Notice details': 'নোটিশের বিবরণ', 'Live trips': 'চালু ট্রিপ', 'Revenue': 'আয়', 'Recent booking activity': 'সাম্প্রতিক বুকিং', 'Trip': 'ট্রিপ', 'ID': 'আইডি', 'Seat': 'সিট', 'Payment': 'পেমেন্ট', 'Change': 'পরিবর্তন', 'Mark paid': 'পরিশোধিত করুন', 'No bookings yet.': 'এখনও কোনো বুকিং নেই।', 'Nothing here yet.': 'এখনও কিছু নেই।', 'No messages yet.': 'এখনও কোনো বার্তা নেই।', 'No notices.': 'কোনো নোটিশ নেই।', 'No routes.': 'কোনো রুট নেই।',
  'Pending': 'অপেক্ষমাণ', 'Approved': 'অনুমোদিত', 'Cancelled': 'বাতিল', 'Active': 'সক্রিয়', 'Inactive': 'নিষ্ক্রিয়', 'Scheduled': 'নির্ধারিত',
  'Request seat': 'সিট নিন', 'No upcoming trips right now.': 'এই মুহূর্তে কোনো আসন্ন ট্রিপ নেই।', 'No upcoming trips.': 'কোনো আসন্ন ট্রিপ নেই।', 'You have not made any bookings yet.': 'আপনি এখনও কোনো বুকিং করেননি।', 'Save changes': 'পরিবর্তন সংরক্ষণ করুন', 'Choose a seat': 'একটি সিট বেছে নিন', 'Payment method': 'পেমেন্ট পদ্ধতি', 'Transaction ID (bKash/Nagad)': 'ট্রানজেকশন আইডি (বিকাশ/নগদ)', 'Cash on board': 'বাসে নগদ', 'Close': 'বন্ধ করুন',
  'Bus added.': 'বাস যোগ হয়েছে।', 'Bus deleted.': 'বাস মুছে ফেলা হয়েছে।', 'Route added.': 'রুট যোগ হয়েছে।', 'Route deleted.': 'রুট মুছে ফেলা হয়েছে।', 'Schedule created.': 'সময়সূচি তৈরি হয়েছে।', 'Schedule cancelled with its bookings.': 'সময়সূচি ও এর বুকিং বাতিল হয়েছে।', 'Notice published.': 'নোটিশ প্রকাশিত হয়েছে।', 'Profile updated.': 'প্রোফাইল হালনাগাদ হয়েছে।', 'Booking cancelled.': 'বুকিং বাতিল হয়েছে।', 'Booking updated.': 'বুকিং হালনাগাদ হয়েছে।', 'Marked as paid.': 'পরিশোধিত হিসেবে চিহ্নিত।', 'Cannot cancel this booking.': 'এই বুকিং বাতিল করা যাবে না।', 'This trip is no longer available.': 'এই ট্রিপ আর পাওয়া যাচ্ছে না।', 'You already have an active booking for this trip.': 'এই ট্রিপে আপনার আগে থেকেই সক্রিয় বুকিং আছে।', 'That seat or trip is no longer available.': 'সেই সিট বা ট্রিপ আর পাওয়া যাচ্ছে না।', 'Invalid bus details or duplicate registration number.': 'বাসের তথ্য ভুল অথবা নিবন্ধন নম্বর আগেই আছে।', 'Please provide valid route details.': 'সঠিক রুটের তথ্য দিন।', 'Seats must be between 1 and the bus capacity.': 'সিট ১ থেকে বাসের ধারণক্ষমতার মধ্যে হতে হবে।', 'Pick a date and time in the future.': 'ভবিষ্যতের তারিখ ও সময় বেছে নিন।', 'Title needs 3+ and details 5+ characters.': 'শিরোনামে ৩+ এবং বিবরণে ৫+ অক্ষর লাগবে।', 'Please enter a valid name and phone.': 'সঠিক নাম ও ফোন নম্বর দিন।', 'Schedule is unavailable or full.': 'সময়সূচি পাওয়া যাচ্ছে না বা পূর্ণ।', 'This user already has an active booking on that trip.': 'এই ব্যবহারকারীর ওই ট্রিপে আগে থেকেই সক্রিয় বুকিং আছে।', 'That seat has since been taken.': 'সেই সিট ইতিমধ্যে নেওয়া হয়ে গেছে।', 'Cancel this bus’s active schedules first.': 'আগে এই বাসের সক্রিয় সময়সূচি বাতিল করুন।', 'Cancel this route’s active schedules first.': 'আগে এই রুটের সক্রিয় সময়সূচি বাতিল করুন।', 'Pay on board.': 'বাসে পরিশোধ করুন।', 'Payment recorded.': 'পেমেন্ট রেকর্ড হয়েছে।', 'Wait for admin approval.': 'অ্যাডমিনের অনুমোদনের জন্য অপেক্ষা করুন।', 'Message sent. We will get back to you soon.': 'বার্তা পাঠানো হয়েছে। শীঘ্রই আমরা উত্তর দেব।', 'Enter the transaction ID (6+ characters).': 'ট্রানজেকশন আইডি দিন (কমপক্ষে ৬ অক্ষর)।', 'Delete this bus?': 'এই বাস মুছবেন?', 'Delete this route?': 'এই রুট মুছবেন?', 'Cancel this schedule and its active bookings?': 'এই সময়সূচি ও এর সক্রিয় বুকিং বাতিল করবেন?', 'Delete this notice?': 'এই নোটিশ মুছবেন?',
  'Your next journey, made simpler.': 'আপনার ক্যাম্পাস যাত্রা, আরও সহজ।', 'Check bus schedules, explore routes and reserve your seat online.': 'বাসের সময়সূচি দেখুন, রুট জানুন এবং অনলাইনে সিট বুক করুন।', 'Get started': 'শুরু করুন', 'View schedules': 'সময়সূচি দেখুন', 'Upcoming trips': 'আসন্ন ট্রিপ', 'Why Bangla Enterprise': 'কেন Bangla Enterprise Transport', 'Online seat booking': 'অনলাইন সিট বুকিং', 'Pick your own seat from a live seat map.': 'সিট ম্যাপ থেকে নিজের পছন্দের সিট বেছে নিন।', 'bKash & Nagad payments': 'বিকাশ ও নগদ পেমেন্ট', 'Pay online or on board.': 'অনলাইনে বা বাসে পরিশোধ করুন।', 'Route maps': 'রুট ম্যাপ', 'See every stop and fare in advance.': 'আগেই সব স্টপ ও ভাড়া দেখুন।', 'Instant notices': 'তাৎক্ষণিক নোটিশ', 'Never miss a schedule change.': 'সময়সূচির পরিবর্তন মিস করবেন না।', 'Role-based portals': 'আলাদা পোর্টাল', 'Separate admin and user access.': 'অ্যাডমিন ও ব্যবহারকারীর জন্য আলাদা অ্যাক্সেস।', 'Bangla & English': 'বাংলা ও ইংরেজি', 'Switch language anytime.': 'যেকোনো সময় ভাষা বদলান।',
  'Search trips': 'ট্রিপ খুঁজুন', 'All routes': 'সব রুট', 'Popular routes': 'জনপ্রিয় রুট', 'Book now': 'এখনই বুক করুন', 'How it works': 'কীভাবে কাজ করে', 'Choose a trip and seat': 'ট্রিপ ও সিট বেছে নিন', 'Pay online or on board': 'অনলাইনে বা বাসে পরিশোধ করুন', 'Get approved and travel': 'অনুমোদন নিয়ে যাত্রা করুন', 'Latest notices': 'সর্বশেষ নোটিশ', 'Frequently asked questions': 'সাধারণ জিজ্ঞাসা', 'Contact us': 'যোগাযোগ করুন', 'Your name': 'আপনার নাম', 'Your email': 'আপনার ইমেইল', 'Message': 'বার্তা', 'Send message': 'বার্তা পাঠান', 'Transport Office': 'ট্রান্সপোর্ট অফিস', 'Dhaka coach terminal': 'ঢাকার কোচ কাউন্টার', 'Office hours: Saturday to Thursday, 8:00 AM – 5:00 PM': 'অফিস সময়: শনিবার থেকে বৃহস্পতিবার, সকাল ৮:০০ – বিকাল ৫:০০', 'Smart campus transport management.': 'সহজ আন্তঃনগর পরিবহন ব্যবস্থাপনা।', 'Quick links': 'দ্রুত লিংক', 'Portals': 'পোর্টাল', 'User login': 'যাত্রী লগইন', 'Admin login': 'অ্যাডমিন লগইন', 'Register': 'নিবন্ধন', '© 2026 Bangla Enterprise Transport. All rights reserved.': '© ২০২৬ Bangla Enterprise Transport। সর্বস্বত্ব সংরক্ষিত।',
  'About the project': 'প্রকল্প সম্পর্কে', 'Bangla Enterprise Transport is a web-based portal for passenger transport. Admins manage buses, routes, schedules and notices, while users book seats and track their requests.': 'Bangla Enterprise Transport বিশ্ববিদ্যালয়ের পরিবহনের জন্য একটি ওয়েব পোর্টাল। অ্যাডমিন বাস, রুট, সময়সূচি ও নোটিশ পরিচালনা করেন, আর ব্যবহারকারীরা সিট বুক করে নিজেদের অনুরোধ ট্র্যাক করেন।',
  'How do I book a seat?': 'কীভাবে সিট বুক করব?', 'Create a user account, choose a trip, pick a seat and pay.': 'ইউজার অ্যাকাউন্ট খুলুন, ট্রিপ বেছে নিন, সিট নির্বাচন করে পেমেন্ট করুন।', 'Can I cancel a booking?': 'বুকিং বাতিল করা যাবে?', 'Yes, while the request is still Pending.': 'হ্যাঁ, অনুরোধ অপেক্ষমাণ থাকা অবস্থায়।', 'Which payment methods are supported?': 'কোন পেমেন্ট পদ্ধতি চলে?', 'bKash, Nagad or cash on board.': 'বিকাশ, নগদ অথবা বাসে নগদ টাকা।', 'Is the payment real?': 'পেমেন্ট কি আসল?', 'This is a demo build: payments are recorded, not processed.': 'এটি ডেমো সংস্করণ: পেমেন্ট শুধু রেকর্ড হয়, প্রক্রিয়া হয় না।',
  'Please enter your name and a short comment.': 'অনুগ্রহ করে আপনার নাম ও সংক্ষিপ্ত মতামত দিন।', 'Please enter your name, a valid email and a short message.': 'অনুগ্রহ করে আপনার নাম, সঠিক ইমেইল ও সংক্ষিপ্ত বার্তা দিন।',
  'Bangla Enterprise Transport': 'বিশ্ববিদ্যালয় পরিবহন পোর্টাল', 'Book, Ride, & Manage': 'বুক করুন, চড়ুন, ও পরিচালনা করুন', 'Your': 'আপনার', 'Campus Travel': 'ক্যাম্পাস যাত্রা',
  'Find your next destination, compare departure times, and reserve your coach seat in a few simple steps.': 'গন্তব্য বেছে নিন, ছাড়ার সময় দেখুন এবং কয়েকটি সহজ ধাপে কোচের সিট বুক করুন।',
  'Reserve a Seat': 'সিট রিজার্ভ করুন', 'View Schedules': 'সময়সূচি দেখুন', 'Find a Trip': 'ট্রিপ খুঁজুন', 'Select location': 'স্থান বেছে নিন', 'Search Trips': 'ট্রিপ খুঁজুন',
  'Upcoming Trips': 'আসন্ন ট্রিপ', 'Registered Passengers': 'নিবন্ধিত শিক্ষার্থী', 'Active Routes': 'সক্রিয় রুট', 'Coaches in Fleet': 'বিশ্ববিদ্যালয়ের বাস', 'How It Works': 'কীভাবে কাজ করে',
  'Check Schedule': 'সময়সূচি দেখুন', 'View available routes and departure times.': 'উপলব্ধ রুট ও ছাড়ার সময় দেখুন।', 'Reserve Seat': 'সিট রিজার্ভ করুন', 'Choose your trip and book a seat.': 'ট্রিপ বেছে নিয়ে সিট বুক করুন।',
  'Payment Record': 'পেমেন্ট রেকর্ড', 'Get a payment record (academic demo).': 'পেমেন্ট রেকর্ড দেখুন (শিক্ষামূলক ডেমো)।', 'Ride': 'যাত্রা', 'Board the bus with your confirmed booking.': 'নিশ্চিত বুকিং নিয়ে বাসে উঠুন।',
  'Latest Notices': 'সর্বশেষ নোটিশ', 'View All →': 'সব দেখুন →', 'ANNOUNCEMENTS': 'ঘোষণা', 'Latest notices': 'সর্বশেষ নোটিশ', 'TESTIMONIALS': 'মতামত', 'FAQ': 'সাধারণ জিজ্ঞাসা', 'GET IN TOUCH': 'যোগাযোগ করুন',
  'No trips run in that direction. Try another route or travel date.': 'সেই দিকে ট্রিপ নেই। অন্য রুট বা তারিখ বেছে নিন।',
  'Passenger Login': 'শিক্ষার্থী লগইন', 'Admin Login': 'অ্যাডমিন লগইন', 'Quick Links': 'দ্রুত লিংক', 'Help': 'সহায়তা', 'How to Book': 'কীভাবে বুক করবেন', 'FAQs': 'সাধারণ জিজ্ঞাসা',
  'Reliable journeys, every day': 'এশিয়ান ইউনিভার্সিটি অব বাংলাদেশ',
  'Track schedules, reserve a seat and travel with confidence — all from one place.': 'সময়সূচি দেখুন, সিট রিজার্ভ করুন এবং নিশ্চিন্তে যাত্রা করুন — সব এক জায়গা থেকে।',
  'Pick your seat from a live seat map.': 'লাইভ সিট ম্যাপ থেকে নিজের সিট বেছে নিন।', 'Separate portals for admin and riders.': 'অ্যাডমিন ও যাত্রীদের জন্য আলাদা পোর্টাল।', 'Switch language at any time.': 'যেকোনো সময় ভাষা বদলান।', 'Secure role-based access': 'নিরাপদ রোল-ভিত্তিক অ্যাক্সেস',
  'Secure sign-in powered by Supabase.': 'Supabase দ্বারা সুরক্ষিত লগইন।', 'Sign in as User': 'ব্যবহারকারী হিসেবে লগইন', 'Sign in as Admin': 'অ্যাডমিন হিসেবে লগইন', 'Please enable JavaScript.': 'অনুগ্রহ করে জাভাস্ক্রিপ্ট চালু করুন।',
  'Bus activated.': 'বাস সক্রিয় হয়েছে।', 'Bus deactivated.': 'বাস নিষ্ক্রিয় হয়েছে।', 'Notice deleted.': 'নোটিশ মুছে ফেলা হয়েছে।', 'Feedback deleted.': 'মতামত মুছে ফেলা হয়েছে।',
  'This email is already registered.': 'এই ইমেইল আগেই নিবন্ধিত।', 'Please confirm your email before signing in.': 'লগইন করার আগে অনুগ্রহ করে আপনার ইমেইল নিশ্চিত করুন।',
  'Account created. Please check your email to confirm it, then sign in.': 'অ্যাকাউন্ট তৈরি হয়েছে। অনুগ্রহ করে ইমেইল নিশ্চিত করে লগইন করুন।',
  'Delete this bus? Its schedules and booking history will also be deleted.': 'এই বাসটি মুছবেন? এর সময়সূচি ও বুকিং ইতিহাসও মুছে যাবে।',
  'Delete this route? Its schedules and booking history will also be deleted.': 'এই রুটটি মুছবেন? এর সময়সূচি ও বুকিং ইতিহাসও মুছে যাবে।'
}

Object.assign(BN, {
  'Bangla Enterprise Transport': 'বাংলা এন্টারপ্রাইজ ট্রান্সপোর্ট',
  'Bangla Enterprise Transport Management System': 'বাংলা এন্টারপ্রাইজ পরিবহন ব্যবস্থা',
  'Reliable journeys, every day': 'প্রতিদিন নির্ভরযোগ্য যাত্রা',
  'Passenger Login': 'যাত্রী লগইন',
  'Passenger ID': 'যাত্রী আইডি',
  'User': 'যাত্রী',
  'Sign in as User': 'যাত্রী হিসেবে লগইন',
  'Manage your transport operations.': 'পরিবহন কার্যক্রম পরিচালনা করুন।',
  'Create and manage intercity routes.': 'আন্তঃনগর রুট তৈরি ও পরিচালনা করুন।',
  'Your next journey, made simpler.': 'আপনার পরবর্তী যাত্রা আরও সহজ।',
  'Find your next destination, compare departure times, and reserve your coach seat in a few simple steps.': 'গন্তব্য বেছে নিন, ছাড়ার সময় দেখুন এবং সহজেই কোচের সিট বুক করুন।',
  'No trips run in that direction. Try another route or travel date.': 'সেই দিকে ট্রিপ নেই। অন্য গন্তব্য বা তারিখ বেছে নিন।',
  'This user already has an active booking on that trip.': 'এই যাত্রায় আপনার আগে থেকেই সক্রিয় বুকিং আছে।'
})
const PAT = [
  [/^from (\d+) reviews$/, '$1 টি রিভিউ থেকে'],
  [/^Seat (\d+) requested\.$/, 'সিট $1 রিকোয়েস্ট হয়েছে।'],
  [/^Seat (\d+) selected$/, 'সিট $1 নির্বাচিত'],
  [/^Confirm & pay ৳(\d+)$/, 'নিশ্চিত করুন ও ৳$1 দিন'],
  [/^(.*) · fare ৳(\d+)$/, '$1 · ভাড়া ৳$2'],
  [/^Fare ৳(\d+)$/, 'ভাড়া ৳$1'],
  [/^(.*) · (admin|user)$/, (m, a, b) => a + ' · ' + (b === 'admin' ? 'অ্যাডমিন' : 'ব্যবহারকারী')],
  [/^Demo: (.*) \/ password$/, 'ডেমো: $1 / password'],
  [/^(\S+) ৳(\d+) ✔ paid$/, '$1 ৳$2 ✔ পরিশোধিত'],
  [/^(\S+) ৳(\d+) · due$/, '$1 ৳$2 · বাকি']
]

const one = k => {
  if (Object.hasOwn(BN, k)) return BN[k]
  for (const [r, v] of PAT) if (r.test(k)) return k.replace(r, v)
  return null
}

export const T = s => {
  if (lang !== 'bn') return s
  const k = s.trim()
  const o = one(k)
  if (o) return s.replace(k, o)
  const p = k.split(/(?<=[.!?])\s+/)
  const t = p.map(one)
  return p.length > 1 && t.every(Boolean) ? s.replace(k, t.join(' ')) : s
}

export function applyLang() {
  document.documentElement.lang = lang
  if (lang !== 'bn') return
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const nodes = []
  let n
  while ((n = w.nextNode())) nodes.push(n)
  nodes.forEach(n => {
    if (/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)) return
    const v = T(n.nodeValue)
    if (v !== n.nodeValue) n.nodeValue = v
  })
  document.querySelectorAll('[placeholder]').forEach(e => { e.placeholder = T(e.placeholder) })
}
