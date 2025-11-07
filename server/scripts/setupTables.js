const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/restaurant')
  .then(async () => {
    console.log('✅ Connected');
    
    const db = mongoose.connection.db;
    
    // Drop tables
    await db.collection('tables').drop().catch(() => {});
    
    const tables = [];
    
    // 1-10: 2-seater
    for (let i = 1; i <= 10; i++) {
      tables.push({ tableNumber: i, capacity: 2, isAvailable: true });
    }
    
    // 11-20: 4-seater
    for (let i = 11; i <= 20; i++) {
      tables.push({ tableNumber: i, capacity: 4, isAvailable: true });
    }
    
    // 21-30: 6-seater
    for (let i = 21; i <= 30; i++) {
      tables.push({ tableNumber: i, capacity: 6, isAvailable: true });
    }
    
    await db.collection('tables').insertMany(tables);
    console.log('✅ Created 30 tables');
    
    process.exit(0);
  });
