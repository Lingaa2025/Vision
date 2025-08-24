const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Sample data (in a real app, this would come from a database)
const products = [
  {
    id: 1,
    name: "Classic Round Glasses",
    category: "glasses",
    price: 199.99,
    image: "/images/round-glasses.jpg",
    description: "Timeless round frames with premium materials",
    inStock: true,
    brand: "OptiStyle"
  },
  {
    id: 2,
    name: "Aviator Sunglasses",
    category: "sunglasses",
    price: 299.99,
    image: "/images/aviator-sunglasses.jpg",
    description: "Classic aviator style with UV400 protection",
    inStock: true,
    brand: "SunShield"
  },
  {
    id: 3,
    name: "Daily Contact Lenses",
    category: "contacts",
    price: 89.99,
    image: "/images/contact-lenses.jpg",
    description: "30-day supply of comfortable daily lenses",
    inStock: true,
    brand: "ClearView"
  },
  {
    id: 4,
    name: "Rectangular Frames",
    category: "glasses",
    price: 249.99,
    image: "/images/rectangular-glasses.jpg",
    description: "Modern rectangular frames for professional look",
    inStock: false,
    brand: "OptiStyle"
  }
];

const appointments = [
  {
    id: 1,
    patientName: "John Doe",
    date: "2024-01-15",
    time: "10:00 AM",
    type: "Eye Exam",
    status: "confirmed"
  },
  {
    id: 2,
    patientName: "Jane Smith",
    date: "2024-01-16",
    time: "2:00 PM",
    type: "Contact Lens Fitting",
    status: "pending"
  }
];

// API Routes
app.get('/api/products', (req, res) => {
  const { category, search } = req.query;
  let filteredProducts = products;
  
  if (category) {
    filteredProducts = filteredProducts.filter(p => p.category === category);
  }
  
  if (search) {
    filteredProducts = filteredProducts.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  res.json(filteredProducts);
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

app.get('/api/appointments', (req, res) => {
  res.json(appointments);
});

app.post('/api/appointments', (req, res) => {
  const { patientName, date, time, type } = req.body;
  
  if (!patientName || !date || !time || !type) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  
  const newAppointment = {
    id: appointments.length + 1,
    patientName,
    date,
    time,
    type,
    status: 'pending'
  };
  
  appointments.push(newAppointment);
  res.status(201).json(newAppointment);
});

app.get('/api/categories', (req, res) => {
  const categories = [
    { id: 'glasses', name: 'Eyeglasses', icon: '👓' },
    { id: 'sunglasses', name: 'Sunglasses', icon: '🕶️' },
    { id: 'contacts', name: 'Contact Lenses', icon: '🔍' },
    { id: 'accessories', name: 'Accessories', icon: '🧰' }
  ];
  res.json(categories);
});

// Serve the main application
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Optical Store App running on port ${PORT}`);
  console.log(`📱 Open http://localhost:${PORT} in your browser`);
});