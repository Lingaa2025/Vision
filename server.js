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

// Sample data for Vision 2020 shop (in a real app, this would come from a database)
const products = [
  {
    id: 1,
    name: "Classic Round Glasses",
    category: "glasses",
    price: 199.99,
    image: "/images/round-glasses.jpg",
    description: "Timeless round frames with premium materials",
    inStock: true,
    brand: "Vision 2020"
  },
  {
    id: 2,
    name: "Aviator Sunglasses",
    category: "sunglasses",
    price: 299.99,
    image: "/images/aviator-sunglasses.jpg",
    description: "Classic aviator style with UV400 protection",
    inStock: true,
    brand: "Vision 2020"
  },
  {
    id: 3,
    name: "Computer Glasses Pro",
    category: "glasses",
    price: 249.99,
    image: "/images/computer-glasses.jpg",
    description: "Blue light blocking glasses for digital eye strain",
    inStock: true,
    brand: "Vision 2020"
  },
  {
    id: 4,
    name: "Kids Adventure Frames",
    category: "kids",
    price: 149.99,
    image: "/images/kids-glasses.jpg",
    description: "Durable and fun frames designed for active children",
    inStock: true,
    brand: "Vision 2020"
  },
  {
    id: 5,
    name: "Premium Sunglasses",
    category: "sunglasses",
    price: 399.99,
    image: "/images/premium-sunglasses.jpg",
    description: "Luxury sunglasses with polarized lenses",
    inStock: false,
    brand: "Vision 2020"
  },
  {
    id: 6,
    name: "Modern Rectangular Frames",
    category: "glasses",
    price: 279.99,
    image: "/images/rectangular-glasses.jpg",
    description: "Contemporary rectangular frames for professional look",
    inStock: true,
    brand: "Vision 2020"
  },
  {
    id: 7,
    name: "Kids Sports Glasses",
    category: "kids",
    price: 179.99,
    image: "/images/kids-sports.jpg",
    description: "Impact-resistant sports glasses for active kids",
    inStock: true,
    brand: "Vision 2020"
  },
  {
    id: 8,
    name: "Computer Glasses Elite",
    category: "glasses",
    price: 329.99,
    image: "/images/computer-elite.jpg",
    description: "Advanced blue light protection with anti-reflective coating",
    inStock: true,
    brand: "Vision 2020"
  },
  {
    id: 9,
    name: "Designer Sunglasses",
    category: "sunglasses",
    price: 499.99,
    image: "/images/designer-sunglasses.jpg",
    description: "Exclusive designer sunglasses with premium materials",
    inStock: true,
    brand: "Vision 2020"
  },
  {
    id: 10,
    name: "Kids Fashion Frames",
    category: "kids",
    price: 129.99,
    image: "/images/kids-fashion.jpg",
    description: "Trendy and colorful frames for fashion-forward kids",
    inStock: true,
    brand: "Vision 2020"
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
    // Handle computer-glasses category specially
    if (category === 'computer-glasses') {
      filteredProducts = products.filter(p => 
        p.category === 'glasses' && 
        p.name.toLowerCase().includes('computer')
      );
    } else {
      filteredProducts = products.filter(p => p.category === category);
    }
  }
  
  if (search) {
    filteredProducts = filteredProducts.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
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
    { id: 'glasses', name: 'Prescription Glasses', icon: '👓' },
    { id: 'sunglasses', name: 'Sunglasses', icon: '🕶️' },
    { id: 'computer-glasses', name: 'Computer Glasses', icon: '💻' },
    { id: 'kids', name: 'Kids Collection', icon: '👶' },
    { id: 'contacts', name: 'Contact Lenses', icon: '🔍' },
    { id: 'accessories', name: 'Accessories', icon: '🧰' }
  ];
  res.json(categories);
});

// New API endpoint for shop categories
app.get('/api/shop-categories', (req, res) => {
  const shopCategories = [
    {
      id: 'sunglasses',
      name: 'Sunglasses Collection',
      description: 'Discover our premium collection of stylish and protective sunglasses',
      icon: '🕶️',
      productCount: products.filter(p => p.category === 'sunglasses').length
    },
    {
      id: 'computer-glasses',
      name: 'Computer Glasses',
      description: 'Specialized eyewear to protect your eyes from digital strain',
      icon: '💻',
      productCount: products.filter(p => p.category === 'glasses' && p.name.toLowerCase().includes('computer')).length
    },
    {
      id: 'kids',
      name: 'Kids Collection',
      description: 'Fun, durable, and safe eyewear designed specifically for children',
      icon: '👶',
      productCount: products.filter(p => p.category === 'kids').length
    },
    {
      id: 'glasses',
      name: 'Prescription Glasses',
      description: 'Classic and modern frames for all your vision needs',
      icon: '👓',
      productCount: products.filter(p => p.category === 'glasses').length
    }
  ];
  res.json(shopCategories);
});

// API endpoint to get products by shop category
app.get('/api/shop-categories/:categoryId/products', (req, res) => {
  const { categoryId } = req.params;
  let categoryProducts = [];
  
  switch (categoryId) {
    case 'sunglasses':
      categoryProducts = products.filter(p => p.category === 'sunglasses');
      break;
    case 'computer-glasses':
      categoryProducts = products.filter(p => 
        p.category === 'glasses' && p.name.toLowerCase().includes('computer')
      );
      break;
    case 'kids':
      categoryProducts = products.filter(p => p.category === 'kids');
      break;
    case 'glasses':
      categoryProducts = products.filter(p => p.category === 'glasses');
      break;
    default:
      return res.status(404).json({ error: 'Category not found' });
  }
  
  res.json(categoryProducts);
});

// Serve the main application
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Vision 2020 Optical Store App running on port ${PORT}`);
  console.log(`📱 Open http://localhost:${PORT} in your browser`);
  console.log(`🛍️ Shop categories: Sunglasses, Computer Glasses, Kids, Prescription Glasses`);
});